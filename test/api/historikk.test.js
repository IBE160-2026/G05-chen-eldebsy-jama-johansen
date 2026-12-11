// Story 6-1 gjennom API-et: egne analyser i lista, åpne uten KI-kall, slette én og slette alle
// (FR-36–FR-39, NFR-4, NFR-7, AD-7, AD-8, AD-15). Ingen nøkkel og ikke nett (NFR-17).
import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startApp } from '../helpers/start-app.js';
import { ROOT, lesSett } from '../helpers/testdata.js';
import { createMockClient } from '../../lib/ai/mock-client.js';
import { MELDINGER } from '../../lib/messages.js';

/** Mock-klienten med en teller, så testen ser om noe går til KI-en (FR-37). */
function spionKlient() {
  const klient = createMockClient({ testdataDir: join(ROOT, 'testdata'), mockDir: join(ROOT, 'mock-svar') });
  const spion = { ...klient, kall: 0 };
  spion.hentSvar = (...args) => {
    spion.kall += 1;
    return klient.hentSvar(...args);
  };
  return spion;
}

async function nyAnalyse(app, cookie, nr) {
  const { cv, annonse } = lesSett(nr);
  const form = new FormData();
  form.append('cv', new Blob([cv]), 'cv.txt');
  form.append('annonse', annonse);
  const res = await fetch(`${app.url}/api/analyser`, { method: 'POST', headers: { Cookie: cookie, Origin: app.url }, body: form });
  assert.equal(res.status, 201);
  return (await res.json()).id;
}

function slett(app, sti, { cookie, origin = app.url } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (origin) headers.Origin = origin;
  return fetch(`${app.url}/api${sti}`, { method: 'DELETE', headers });
}

const liste = async (app, cookie) => (await app.get('/api/analyser', { cookie })).json();
const antallRader = (app) => app.db.prepare('SELECT COUNT(*) AS n FROM analyser').get().n;

async function oppsett(t) {
  const klient = spionKlient();
  const app = await startApp({ aiClient: klient });
  t.after(() => app.close());
  const a = await app.registrer('a@eksempel.no');
  const b = await app.registrer('b@eksempel.no');
  return { app, klient, a, b };
}

test('FR-36, NFR-7: hver bruker ser bare egne analyser, nyeste først, med dato, stilling og match-score', async (t) => {
  const { app, a, b } = await oppsett(t);
  const a1 = await nyAnalyse(app, a, 1);
  const a3 = await nyAnalyse(app, a, 3);
  const b2 = await nyAnalyse(app, b, 2);

  const listeA = await liste(app, a);
  assert.deepEqual(listeA.map((r) => r.id), [a3, a1]);
  assert.deepEqual(listeA.map((r) => r.stillingstittel), ['Butikkmedarbeider – deltid', 'Sommerutvikler – web']);
  assert.deepEqual(listeA.map((r) => r.matchScore), [63, 69]);
  for (const rad of listeA) assert.ok(!Number.isNaN(Date.parse(rad.opprettet)));

  assert.deepEqual((await liste(app, b)).map((r) => r.id), [b2]);
  assert.deepEqual(await liste(app, await app.registrer('c@eksempel.no')), []);
});

test('FR-37: å åpne en lagret analyse gir 0 KI-kall, og gap-analysen og brevforslagene er med', async (t) => {
  const { app, klient, a } = await oppsett(t);
  const id = await nyAnalyse(app, a, 1);
  assert.equal(klient.kall, 1, 'én gang for å lage analysen');

  for (let i = 0; i < 3; i += 1) {
    const res = await app.get(`/api/analyser/${id}`, { cookie: a });
    assert.equal(res.status, 200);
    const analyse = await res.json();
    assert.equal(analyse.krav.length, 8);
    assert.equal(analyse.brevforslag.length, 6);
  }
  await liste(app, a);
  assert.equal(klient.kall, 1, 'ingen nye KI-kall når analysen åpnes');
});

test('FR-38, NFR-4: DELETE /api/analyser/:id gir 204, og raden er borte', async (t) => {
  const { app, a } = await oppsett(t);
  const id = await nyAnalyse(app, a, 1);
  const beholdt = await nyAnalyse(app, a, 3);

  const res = await slett(app, `/analyser/${id}`, { cookie: a });
  assert.equal(res.status, 204);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM analyser WHERE id = ?').get(id).n, 0);
  assert.deepEqual((await liste(app, a)).map((r) => r.id), [beholdt]);
  assert.equal((await app.get(`/api/analyser/${id}`, { cookie: a })).status, 404);
  // Slettet to ganger: finnes ikke lenger.
  assert.equal((await slett(app, `/analyser/${id}`, { cookie: a })).status, 404);
});

test('NFR-7, AD-8: B kan ikke slette analysen til A. Svaret er 404 «Fant ikke analysen», og analysen står igjen', async (t) => {
  const { app, a, b } = await oppsett(t);
  const id = await nyAnalyse(app, a, 1);

  const res = await slett(app, `/analyser/${id}`, { cookie: b });
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.feil.kode, 'ikke_funnet');
  assert.equal(body.feil.melding, MELDINGER.fantIkkeAnalysen);
  assert.deepEqual((await liste(app, a)).map((r) => r.id), [id]);

  // Ukjent id gir samme svar.
  assert.equal((await slett(app, '/analyser/finnes-ikke', { cookie: b })).status, 404);
});

test('FR-39: DELETE /api/analyser sletter alle egne analyser, beholder kontoen og rører ikke andres', async (t) => {
  const { app, a, b } = await oppsett(t);
  await nyAnalyse(app, a, 1);
  await nyAnalyse(app, a, 3);
  const b2 = await nyAnalyse(app, b, 2);

  const res = await slett(app, '/analyser', { cookie: a });
  assert.equal(res.status, 204);
  assert.deepEqual(await liste(app, a), []);
  assert.deepEqual((await liste(app, b)).map((r) => r.id), [b2]);
  assert.equal(antallRader(app), 1);

  // Kontoen og sesjonen finnes fortsatt: A kan lage en ny analyse og logge inn på nytt.
  await nyAnalyse(app, a, 1);
  await app.loggInn('a@eksempel.no', 'passord123');

  // Ingen analyser å slette gir også 204.
  assert.equal((await slett(app, '/analyser', { cookie: b })).status, 204);
  assert.equal((await slett(app, '/analyser', { cookie: b })).status, 204);
});

test('AD-7: sletting uten innlogging gir 401, og uten riktig Origin 403, og ingenting slettes', async (t) => {
  const { app, a } = await oppsett(t);
  const id = await nyAnalyse(app, a, 1);

  assert.equal((await slett(app, `/analyser/${id}`)).status, 401);
  assert.equal((await slett(app, '/analyser')).status, 401);
  assert.equal((await slett(app, `/analyser/${id}`, { cookie: a, origin: null })).status, 403);
  assert.equal((await slett(app, '/analyser', { cookie: a, origin: 'https://ondsinnet.eksempel' })).status, 403);
  assert.equal(antallRader(app), 1);
});

test('NFR-3: slettingen logger verken stillingstittel eller CV-tekst', async (t) => {
  const { app, a } = await oppsett(t);
  const id = await nyAnalyse(app, a, 1);
  // Slettingen må ha lyktes, ellers sier testen ingenting om loggen ved sletting (R8, code review 6-1 og 7-1).
  assert.equal((await slett(app, `/analyser/${id}`, { cookie: a })).status, 204);
  assert.equal((await slett(app, '/analyser', { cookie: a })).status, 204);
  const logg = app.logLines.join('\n');
  assert.ok(!logg.includes('Sommerutvikler'));
  assert.ok(!logg.includes('SARA NGUYEN LIE'));
});
