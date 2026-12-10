// Feltkryptering med AES-256-GCM og krypteringsnøkkelen (AD-6, NFR-1, NFR-2).
// Lagret format: «v1» · IV (12 byte) · tag (16 byte) · chiffertekst. AAD er analyse-id og feltnavn,
// så et felt som flyttes til en annen rad eller et annet felt, ikke kan dekrypteres.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const VERSJON = Buffer.from('v1', 'ascii');
const IV_BYTES = 12;
const TAG_BYTES = 16;
const NOKKEL_BYTES = 32;
const HODE = VERSJON.length + IV_BYTES + TAG_BYTES;

const LAG_NOKKEL = `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`;

/** Ugyldig nøkkel ved oppstart. Meldingen er én norsk linje uten nøkkelen (AD-6). */
export class NokkelFeil extends Error {}

/** Et lagret felt kan ikke dekrypteres. Bærer bare analyse-id og feltnavn, aldri innholdet. */
export class DekrypteringsFeil extends Error {
  constructor(analyseId, felt) {
    super('kan_ikke_lese_data');
    this.analyseId = analyseId;
    this.felt = felt;
  }
}

function aad(analyseId, felt) {
  return Buffer.from(`${analyseId}:${felt}`, 'utf8');
}

export function krypter(nokkel, analyseId, felt, tekst) {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv('aes-256-gcm', nokkel, iv);
  cipher.setAAD(aad(analyseId, felt));
  const chiffer = Buffer.concat([cipher.update(String(tekst), 'utf8'), cipher.final()]);
  return Buffer.concat([VERSJON, iv, cipher.getAuthTag(), chiffer]);
}

export function dekrypter(nokkel, analyseId, felt, blob) {
  const data = Buffer.isBuffer(blob) ? blob : Buffer.from(blob ?? []);
  if (data.length < HODE || !data.subarray(0, VERSJON.length).equals(VERSJON)) {
    throw new DekrypteringsFeil(analyseId, felt);
  }
  try {
    const iv = data.subarray(VERSJON.length, VERSJON.length + IV_BYTES);
    const tag = data.subarray(VERSJON.length + IV_BYTES, HODE);
    const decipher = createDecipheriv('aes-256-gcm', nokkel, iv);
    decipher.setAAD(aad(analyseId, felt));
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data.subarray(HODE)), decipher.final()]).toString('utf8');
  } catch {
    throw new DekrypteringsFeil(analyseId, felt);
  }
}

/** 32 byte i streng base64, ellers null. Buffer.from godtar alt, så formatet sjekkes først. */
function lesBase64Nokkel(tekst) {
  const v = tekst.trim();
  if (v.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(v)) return null;
  const nokkel = Buffer.from(v, 'base64');
  return nokkel.length === NOKKEL_BYTES ? nokkel : null;
}

function ugyldig(kilde) {
  return new NokkelFeil(
    `Kan ikke starte: ${kilde} er ikke 32 byte i base64. Lag en ny nøkkel med ${LAG_NOKKEL} og sett den i ENCRYPTION_KEY i .env.`,
  );
}

/**
 * Nøkkelen fra ENCRYPTION_KEY, ellers fra data/encryption.key. Finnes ingen av dem, lages fila med
 * tilgang 0600 (NFR-2). En ugyldig nøkkel gir NokkelFeil. Fila overskrives aldri.
 */
export function lastNokkel({ encryptionKey, dataDir }) {
  if (encryptionKey) {
    const nokkel = lesBase64Nokkel(encryptionKey);
    if (!nokkel) throw ugyldig('ENCRYPTION_KEY');
    return nokkel;
  }

  const fil = join(dataDir, 'encryption.key');
  if (existsSync(fil)) {
    const nokkel = lesBase64Nokkel(readFileSync(fil, 'utf8'));
    if (!nokkel) throw ugyldig('nøkkelfila encryption.key i DATA_DIR');
    return nokkel;
  }

  const nokkel = randomBytes(NOKKEL_BYTES);
  writeFileSync(fil, `${nokkel.toString('base64')}\n`, { mode: 0o600, flag: 'wx' });
  chmodSync(fil, 0o600);
  return nokkel;
}
