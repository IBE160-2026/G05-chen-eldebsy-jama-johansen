// API-testene for story 2-3: brukeren sletter kontoen for godt (FR-11, NFR-4, AD-15).
import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from '../helpers/start-app.js';
import { MELDINGER } from '../../lib/messages.js';

function slettKonto(app, { cookie, origin = app.url } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (origin) headers.Origin = origin;
  return fetch(`${app.url}/api/konto`, { method: 'DELETE', headers });
}

function brukerId(app, epost) {
  return app.db.prepare('SELECT id FROM brukere WHERE epost = ?').get(epost).id;
}

// Analyseradene legges inn med SQL, så testen ikke trenger kryptering eller seeding (storyen, Notes).
function leggInnAnalyse(app, id, bruker) {
  app.db
    .prepare("INSERT INTO analyser (id, bruker_id, opprettet, tone, kilde) VALUES (?, ?, '2026-12-10T00:00:00Z', 'noytral', 'bruker')")
    .run(id, bruker);
}

function antall(app, tabell, bruker) {
  return app.db.prepare(`SELECT COUNT(*) AS n FROM ${tabell} WHERE ${tabell === 'brukere' ? 'id' : 'bruker_id'} = ?`).get(bruker).n;
}

test('FR-11: DELETE /api/konto gir 204, fjerner cookien og sletter brukeren, sesjonene og analysene', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('ingrid@eksempel.no', 'passord123');
  const id = brukerId(app, 'ingrid@eksempel.no');
  await app.loggInn('ingrid@eksempel.no', 'passord123'); // en sesjon til
  leggInnAnalyse(app, 'a1', id);
  leggInnAnalyse(app, 'a2', id);
  assert.equal(antall(app, 'sesjoner', id), 2);

  const res = await slettKonto(app, { cookie });
  assert.equal(res.status, 204);
  assert.match(res.headers.get('set-cookie') ?? '', /^sid=;.*Expires=Thu, 01 Jan 1970/);

  assert.equal(antall(app, 'brukere', id), 0);
  assert.equal(antall(app, 'sesjoner', id), 0);
  assert.equal(antall(app, 'analyser', id), 0);
});

test('FR-11: en annen brukers konto, sesjon og analyser står igjen', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('ingrid@eksempel.no');
  const annenCookie = await app.registrer('ola@eksempel.no');
  const annen = brukerId(app, 'ola@eksempel.no');
  leggInnAnalyse(app, 'a1', brukerId(app, 'ingrid@eksempel.no'));
  leggInnAnalyse(app, 'b1', annen);

  assert.equal((await slettKonto(app, { cookie })).status, 204);

  assert.equal(antall(app, 'brukere', annen), 1);
  assert.equal(antall(app, 'sesjoner', annen), 1);
  assert.equal(antall(app, 'analyser', annen), 1);
  assert.equal((await app.get('/ny-analyse', { cookie: annenCookie })).status, 200);
});

test('FR-11: etter sletting gir samme e-post og passord «Feil e-post eller passord»', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('ingrid@eksempel.no', 'passord123');
  assert.equal((await slettKonto(app, { cookie })).status, 204);

  const res = await app.post('/api/logg-inn', { epost: 'ingrid@eksempel.no', passord: 'passord123' });
  assert.equal(res.status, 401);
  assert.deepEqual((await res.json()).feil, { kode: 'feil_innlogging', melding: MELDINGER.feilInnlogging });
});

test('FR-11: den gamle cookien gir ingen tilgang etter sletting', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer();
  assert.equal((await slettKonto(app, { cookie })).status, 204);

  assert.equal((await slettKonto(app, { cookie })).status, 401);
  const side = await fetch(`${app.url}/ny-analyse`, { headers: { Cookie: cookie }, redirect: 'manual' });
  assert.equal(side.status, 302);
  assert.equal(side.headers.get('location'), '/logg-inn');
});

test('FR-10: DELETE /api/konto uten sesjon gir 401, og ingenting slettes', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('ingrid@eksempel.no');
  const res = await slettKonto(app);
  assert.equal(res.status, 401);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM brukere').get().n, 1);
});

test('AD-7: DELETE /api/konto fra en annen origin gir 403, og ingenting slettes', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('ingrid@eksempel.no');
  for (const origin of ['http://evil.example', null]) {
    const res = await slettKonto(app, { cookie, origin });
    assert.equal(res.status, 403, String(origin));
  }
  assert.equal(antall(app, 'brukere', brukerId(app, 'ingrid@eksempel.no')), 1);
});

test('NFR-4: databasen i appen har secure_delete og foreign_keys på (AD-15)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  assert.equal(app.db.prepare('PRAGMA secure_delete').get().secure_delete, 1);
  assert.equal(app.db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
});
