// Sesjoner og sperre mot gjetting av passord (AD-7, NFR-6, FR-8, FR-9).
// Cookien har et tilfeldig token. Databasen lagrer bare SHA-256 av det.
import { createHash, randomBytes } from 'node:crypto';
import { normaliserEpost } from './validate.js';

export const SESJON_LEVETID_MS = 8 * 60 * 60 * 1000;
const OPPDATER_ETTER_MS = 60 * 1000;
const RYDD_HVER_MS = 60 * 60 * 1000;

export const SPERRE_GRENSE = 5;
export const SPERRE_VINDU_MS = 15 * 60 * 1000;

function tokenHash(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function createSessions(db) {
  const settInn = db.prepare('INSERT INTO sesjoner (token_hash, bruker_id, opprettet, sist_aktiv) VALUES (?, ?, ?, ?)');
  const finn = db.prepare('SELECT bruker_id, sist_aktiv FROM sesjoner WHERE token_hash = ?');
  const oppdater = db.prepare('UPDATE sesjoner SET sist_aktiv = ? WHERE token_hash = ?');
  const slett = db.prepare('DELETE FROM sesjoner WHERE token_hash = ?');
  const slettUtlopte = db.prepare('DELETE FROM sesjoner WHERE sist_aktiv < ?');

  const limiter = createLoginLimiter();

  const sessions = {
    limiter,

    /** Lager en sesjon og gir tokenet til cookien. */
    opprett(brukerId) {
      const token = randomBytes(32).toString('base64url');
      const naa = new Date().toISOString();
      settInn.run(tokenHash(token), brukerId, naa, naa);
      return token;
    },

    /** Gir `{ brukerId }`, `{ utlopt: true }` (raden slettes) eller null for ukjent token. */
    hent(token) {
      if (typeof token !== 'string' || token === '') return null;
      const hash = tokenHash(token);
      const rad = finn.get(hash);
      if (!rad) return null;
      const siden = Date.now() - Date.parse(rad.sist_aktiv);
      if (siden > SESJON_LEVETID_MS) {
        slett.run(hash);
        return { utlopt: true };
      }
      if (siden >= OPPDATER_ETTER_MS) oppdater.run(new Date().toISOString(), hash);
      return { brukerId: Number(rad.bruker_id) };
    },

    slett(token) {
      if (typeof token === 'string' && token !== '') slett.run(tokenHash(token));
    },

    /** Sletter sesjoner uten aktivitet på 8 timer, og gamle oppføringer i sperretelleren. */
    ryddUtlopte() {
      slettUtlopte.run(new Date(Date.now() - SESJON_LEVETID_MS).toISOString());
      limiter.rydd();
    },

    /** Rydder med en gang og så hver time. `unref()`, så prosessen og testene ikke henger. */
    startRydding() {
      sessions.ryddUtlopte();
      const tidtaker = setInterval(() => sessions.ryddUtlopte(), RYDD_HVER_MS);
      tidtaker.unref();
      return tidtaker;
    },
  };
  return sessions;
}

/**
 * Teller feilede innlogginger per e-post i minnet (AD-7). Ved 5 feil innen 15 minutter er e-posten sperret
 * til 15 minutter etter første feil i vinduet. Ukjente e-poster telles likt. Nullstilles ved omstart.
 */
export function createLoginLimiter() {
  const feil = new Map(); // e-post → tidspunktene (ms) for feilene i vinduet

  function ferske(epost, naa) {
    const liste = (feil.get(epost) ?? []).filter((tid) => naa - tid < SPERRE_VINDU_MS);
    if (liste.length === 0) feil.delete(epost);
    else feil.set(epost, liste);
    return liste;
  }

  return {
    erSperret(epost) {
      return ferske(normaliserEpost(epost), Date.now()).length >= SPERRE_GRENSE;
    },
    registrerFeil(epost) {
      const naa = Date.now();
      const nokkel = normaliserEpost(epost);
      feil.set(nokkel, [...ferske(nokkel, naa), naa]);
    },
    nullstill(epost) {
      feil.delete(normaliserEpost(epost));
    },
    rydd() {
      const naa = Date.now();
      for (const epost of [...feil.keys()]) ferske(epost, naa);
    },
    antall() {
      return feil.size;
    },
  };
}
