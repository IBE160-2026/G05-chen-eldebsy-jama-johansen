// Starter appen med createApp(), database i minnet og en logg som samles i en liste.
// Brukes av API-testene. Trenger verken nøkkel eller nett (NFR-17).
// En tilfeldig krypteringsnøkkel lages for hver app, med mindre testen gir sin egen (AD-6).
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadConfig } from '../../lib/config.js';
import { openDb } from '../../lib/db.js';
import { createLogger } from '../../lib/log.js';
import { createApp } from '../../lib/app.js';
import { seed } from '../../lib/seed.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export async function startApp({ env = {}, aiClient = null, nokkel = randomBytes(32), dbPath = ':memory:' } = {}) {
  const config = loadConfig(env);
  const db = openDb(dbPath);
  const logLines = [];
  const log = createLogger({ write: (line) => logLines.push(line) });
  const app = createApp({ config, db, aiClient, log, nokkel });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}`;

  /** POST med JSON og riktig Origin (AD-7), som nettleseren sender. */
  function post(sti, body, { cookie, origin = url } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (origin) headers.Origin = origin;
    if (cookie) headers.Cookie = cookie;
    return fetch(`${url}${sti}`, { method: 'POST', headers, body: body === undefined ? undefined : JSON.stringify(body) });
  }

  /** GET med cookien, hvis testen har en. */
  function get(sti, { cookie } = {}) {
    return fetch(`${url}${sti}`, { headers: cookie ? { Cookie: cookie } : {} });
  }

  /** Registrerer en ny bruker og gir cookien («sid=…») til bruk i senere kall. */
  async function registrer(epost = `bruker-${Math.random().toString(36).slice(2)}@eksempel.no`, passord = 'passord123') {
    const res = await post('/api/registrer', { epost, passord });
    if (res.status !== 201) throw new Error(`registreringen feilet med ${res.status}`);
    return cookieFra(res);
  }

  /** Logger inn og gir cookien. */
  async function loggInn(epost, passord) {
    const res = await post('/api/logg-inn', { epost, passord });
    if (res.status !== 200) throw new Error(`innloggingen feilet med ${res.status}`);
    return cookieFra(res);
  }

  return {
    config,
    db,
    logLines,
    url,
    post,
    get,
    registrer,
    loggInn,
    /** Kjører seedingen slik server.js gjør ved oppstart (FR-5). */
    seed: () => seed({ db, nokkel, root: ROOT }),
    async close() {
      await new Promise((resolve) => server.close(resolve));
      db.close();
    },
  };
}

/** Henter «sid=…» fra Set-Cookie, uten flaggene. */
export function cookieFra(res) {
  const satt = res.headers.get('set-cookie') ?? '';
  return satt.split(';')[0];
}
