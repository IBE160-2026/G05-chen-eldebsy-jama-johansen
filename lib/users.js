// Kontoer og passord (NFR-5, AD-7). Passordet lagres bare som scrypt-hash med tilfeldig salt.
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { normaliserEpost } from './validate.js';

const scryptAsync = promisify(scrypt);

// Arkitekturen, Security and privacy: N = 2^15, r = 8, p = 1, 16 byte salt og 64 byte nøkkel.
const N = 2 ** 15;
const R = 8;
const P = 1;
const SALT_BYTES = 16;
const NOKKEL_BYTES = 64;
// scrypt bruker 128 · N · r byte (32 MiB). Standardgrensen i Node er akkurat for lav.
const MAXMEM = 64 * 1024 * 1024;

/** Gir `scrypt$N$r$p$salt$hash` med salt og hash i base64. */
export async function hashPassord(passord) {
  const salt = randomBytes(SALT_BYTES);
  const hash = await scryptAsync(passord, salt, NOKKEL_BYTES, { N, r: R, p: P, maxmem: MAXMEM });
  return ['scrypt', N, R, P, salt.toString('base64'), hash.toString('base64')].join('$');
}

/** Sjekker passordet mot en lagret hash. Sammenligner med timingSafeEqual. */
export async function sjekkHash(passord, lagret) {
  const deler = String(lagret).split('$');
  if (deler.length !== 6 || deler[0] !== 'scrypt') return false;
  const [, n, r, p, saltB64, hashB64] = deler;
  const forventet = Buffer.from(hashB64, 'base64');
  const faktisk = await scryptAsync(passord, Buffer.from(saltB64, 'base64'), forventet.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: MAXMEM,
  });
  return faktisk.length === forventet.length && timingSafeEqual(faktisk, forventet);
}

// En ukjent e-post sjekkes mot denne hashen, så svartiden ikke avslører om e-posten finnes.
const dummyHash = hashPassord(randomBytes(16).toString('hex'));

export function createUsers(db) {
  const finn = db.prepare('SELECT id, passord_hash FROM brukere WHERE epost = ?');
  const settInn = db.prepare('INSERT INTO brukere (epost, passord_hash, opprettet) VALUES (?, ?, ?)');
  const slett = db.prepare('DELETE FROM brukere WHERE id = ?');

  return {
    /** Id-en til kontoen med denne e-posten, eller null (brukes av seedingen, FR-5). */
    finnId(epost) {
      const rad = finn.get(normaliserEpost(epost));
      return rad ? Number(rad.id) : null;
    },

    /** Lager kontoen og gir `{ id }`, eller null hvis e-posten er registrert fra før (FR-6). */
    async opprett({ epost, passord }) {
      const normalisert = normaliserEpost(epost);
      // Hashen lages før oppslaget, så en e-post som finnes, tar like lang tid som en ny.
      const hash = await hashPassord(passord);
      if (finn.get(normalisert)) return null;
      try {
        const { lastInsertRowid } = settInn.run(normalisert, hash, new Date().toISOString());
        return { id: Number(lastInsertRowid) };
      } catch (err) {
        if (String(err.message).includes('UNIQUE')) return null;
        throw err;
      }
    },

    /** Gir `{ id }` når e-post og passord stemmer, ellers null (FR-8). */
    async loggInn({ epost, passord }) {
      const rad = finn.get(normaliserEpost(epost));
      const ok = await sjekkHash(String(passord ?? ''), rad ? rad.passord_hash : await dummyHash);
      return rad && ok ? { id: Number(rad.id) } : null;
    },

    /** Sletter kontoen for godt. Sesjonene og analysene går med via ON DELETE CASCADE (FR-11, AD-15). */
    slett(id) {
      slett.run(id);
    },
  };
}
