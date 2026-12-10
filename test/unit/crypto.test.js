// Feltkryptering og nøkkel (story 2-2, AD-6, NFR-1, NFR-2).
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, existsSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { krypter, dekrypter, lastNokkel, DekrypteringsFeil, NokkelFeil } from '../../lib/crypto.js';

const NOKKEL = randomBytes(32);
const ID = 'AAAAAAAAAAAAAAAAAAAAAA';
const ANNEN_ID = 'BBBBBBBBBBBBBBBBBBBBBB';

function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'cv-nokkel-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('AD-6: rundtur gir samme tekst, og lagret format starter med v1', () => {
  const blob = krypter(NOKKEL, ID, 'cv_tekst', 'Sara Nguyen Lie – æøå');
  assert.ok(Buffer.isBuffer(blob));
  assert.equal(blob.subarray(0, 2).toString('ascii'), 'v1');
  assert.equal(blob.length, 2 + 12 + 16 + Buffer.byteLength('Sara Nguyen Lie – æøå'));
  assert.equal(dekrypter(NOKKEL, ID, 'cv_tekst', blob), 'Sara Nguyen Lie – æøå');
});

test('AD-6: ny tilfeldig IV for hver kryptering', () => {
  const a = krypter(NOKKEL, ID, 'cv_tekst', 'samme tekst');
  const b = krypter(NOKKEL, ID, 'cv_tekst', 'samme tekst');
  assert.notDeepEqual(a, b);
});

test('NFR-1: feltet flyttet til en annen analyse-id eller et annet felt gir feil ved dekryptering', () => {
  const blob = krypter(NOKKEL, ID, 'cv_tekst', 'hemmelig');
  assert.throws(() => dekrypter(NOKKEL, ANNEN_ID, 'cv_tekst', blob), DekrypteringsFeil);
  assert.throws(() => dekrypter(NOKKEL, ID, 'annonse_tekst', blob), DekrypteringsFeil);
});

test('NFR-1: annen nøkkel, endret byte eller ukjent format gir DekrypteringsFeil med id og felt', () => {
  const blob = krypter(NOKKEL, ID, 'resultat', '{"krav":[]}');
  assert.throws(() => dekrypter(randomBytes(32), ID, 'resultat', blob), DekrypteringsFeil);

  const endret = Buffer.from(blob);
  endret[endret.length - 1] ^= 1;
  assert.throws(() => dekrypter(NOKKEL, ID, 'resultat', endret), DekrypteringsFeil);

  assert.throws(() => dekrypter(NOKKEL, ID, 'resultat', Buffer.from('v2kort')), DekrypteringsFeil);
  try {
    dekrypter(randomBytes(32), ID, 'resultat', blob);
  } catch (err) {
    assert.equal(err.analyseId, ID);
    assert.equal(err.felt, 'resultat');
  }
});

test('NFR-2: gyldig ENCRYPTION_KEY gir nøkkelen på 32 byte, og ingen fil lages', (t) => {
  const dir = tempDir(t);
  const nokkel = lastNokkel({ encryptionKey: NOKKEL.toString('base64'), dataDir: dir });
  assert.deepEqual(nokkel, NOKKEL);
  assert.equal(existsSync(join(dir, 'encryption.key')), false);
});

test('NFR-2: uten ENCRYPTION_KEY lages data/encryption.key med tilgang 0600, og neste oppstart bruker samme nøkkel', (t) => {
  const dir = tempDir(t);
  const forste = lastNokkel({ encryptionKey: '', dataDir: dir });
  const fil = join(dir, 'encryption.key');
  assert.ok(existsSync(fil));
  assert.equal(forste.length, 32);
  assert.equal(Buffer.from(readFileSync(fil, 'utf8').trim(), 'base64').length, 32);
  // Windows har ikke Unix-tilganger. CI og Docker kjører Linux, der sjekken gjelder.
  if (process.platform !== 'win32') assert.equal(statSync(fil).mode & 0o777, 0o600);

  const andre = lastNokkel({ encryptionKey: '', dataDir: dir });
  assert.deepEqual(andre, forste);
});

for (const [navn, ugyldig] of [
  ['ikke base64 («abc»)', 'abc'],
  ['16 byte', randomBytes(16).toString('base64')],
  ['33 byte', randomBytes(33).toString('base64')],
]) {
  test(`NFR-2: ENCRYPTION_KEY med ${navn} gir NokkelFeil med én norsk linje uten nøkkelen`, (t) => {
    const dir = tempDir(t);
    assert.throws(
      () => lastNokkel({ encryptionKey: ugyldig, dataDir: dir }),
      (err) => {
        assert.ok(err instanceof NokkelFeil);
        assert.match(err.message, /ENCRYPTION_KEY/);
        assert.match(err.message, /32 byte/);
        assert.match(err.message, /randomBytes\(32\)/);
        assert.equal(err.message.includes('\n'), false);
        assert.equal(err.message.includes(ugyldig), false);
        return true;
      },
    );
    assert.equal(existsSync(join(dir, 'encryption.key')), false);
  });
}

test('NFR-2: ugyldig data/encryption.key gir NokkelFeil, og fila blir ikke overskrevet', (t) => {
  const dir = tempDir(t);
  const fil = join(dir, 'encryption.key');
  writeFileSync(fil, 'ikke-en-nokkel\n');
  assert.throws(
    () => lastNokkel({ encryptionKey: '', dataDir: dir }),
    (err) => err instanceof NokkelFeil && /encryption\.key/.test(err.message) && !err.message.includes('ikke-en-nokkel'),
  );
  assert.equal(readFileSync(fil, 'utf8'), 'ikke-en-nokkel\n');
});
