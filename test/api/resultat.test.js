// Story 4-1 gjennom API-et: GET /api/analyser/:id gir kravene med sitatsjekk, match-score og antall
// (FR-23–FR-27, NFR-7, arkitekturen «Analyse»). Ingen nøkkel og ikke nett (NFR-17).
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startApp } from '../helpers/start-app.js';
import { ROOT, lesMockSvar } from '../helpers/testdata.js';
import { TESTBRUKER } from '../../lib/seed.js';
import { createAnalyses } from '../../lib/analyses.js';
import { createMockClient } from '../../lib/ai/mock-client.js';
import { MELDINGER } from '../../lib/messages.js';

const SETT_1 = join(ROOT, 'testdata', 'sett-1-utvikler');
const CV_TXT = readFileSync(join(SETT_1, 'cv.txt'));
const CV_PDF = readFileSync(join(SETT_1, 'cv.pdf'));
const ANNONSE = readFileSync(join(SETT_1, 'annonse.txt'), 'utf8');
const STATUSER = ['dekket', 'delvis', 'mangler'];

const mockKlient = () => createMockClient({ testdataDir: join(ROOT, 'testdata'), mockDir: join(ROOT, 'mock-svar') });

/** En stub som svarer som sett 1, men med svaret testen gir. */
const stub = (svar) => ({ type: 'mock', hentSvar: () => ({ sett: 1, svar }) });

function send(app, cookie, { cv = CV_TXT, cvNavn = 'cv.txt' } = {}) {
  const form = new FormData();
  form.append('cv', new Blob([cv]), cvNavn);
  form.append('annonse', ANNONSE);
  return fetch(`${app.url}/api/analyser`, { method: 'POST', headers: { Cookie: cookie, Origin: app.url }, body: form });
}

async function hent(app, cookie, id) {
  const res = await app.get(`/api/analyser/${id}`, { cookie });
  assert.equal(res.status, 200);
  return res.json();
}

test('FR-23, FR-24, FR-26: testbrukerens eksempelanalyse har alle felt på alle krav, 69 % og antall 5/1/2', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  await app.seed();
  const cookie = await app.loggInn(TESTBRUKER.epost, TESTBRUKER.passord);

  const [rad] = await (await app.get('/api/analyser', { cookie })).json();
  assert.equal(rad.matchScore, 69);

  const analyse = await hent(app, cookie, rad.id);
  assert.equal(analyse.matchScore, 69);
  assert.deepEqual(analyse.antall, { dekket: 5, delvis: 1, mangler: 2 });
  assert.equal(analyse.stillingstittel, 'Sommerutvikler – web');
  assert.equal(analyse.krav.length, 8);
  for (const k of analyse.krav) {
    const hvor = `krav ${k.nr}`;
    assert.equal(typeof k.nr, 'number', hvor);
    assert.ok(k.krav.length > 0, hvor);
    assert.equal(typeof k.onskelig, 'boolean', hvor);
    assert.ok(STATUSER.includes(k.status), hvor);
    assert.ok(k.begrunnelse.length > 0, hvor);
    assert.ok(['høy', 'middels', 'lav'].includes(k.ats.niva), hvor);
    assert.ok(k.ats.forklaring.length > 0, hvor);
    assert.equal(k.sitatIkkeBekreftet, false, hvor);
    if (k.status === 'mangler') assert.equal(k.sitat, null, hvor);
    else assert.ok(k.sitat.length > 0, hvor);
  }
  assert.deepEqual(analyse.krav.filter((k) => k.status === 'mangler').map((k) => k.nr), [5, 7]);
});

test('FR-25, FR-26: sett 1 som PDF lagres med 69 %, og alle sitatene er bekreftet mot PDF-teksten', async (t) => {
  const app = await startApp({ aiClient: mockKlient() });
  t.after(() => app.close());
  const cookie = await app.registrer();

  const res = await send(app, cookie, { cv: CV_PDF, cvNavn: 'cv.pdf' });
  assert.equal(res.status, 201);
  const { id } = await res.json();
  const analyse = await hent(app, cookie, id);
  assert.equal(analyse.matchScore, 69);
  assert.ok(analyse.krav.every((k) => k.sitatIkkeBekreftet === false));
  assert.deepEqual(analyse.merknader, { eksempelsvar: false, cvAvkortet: false });
});

test('FR-25, NFR-12: et oppdiktet sitat lagres som delvis uten sitat, og scoren er 63 i lista og analysen', async (t) => {
  const svar = structuredClone(lesMockSvar('sett-1'));
  svar.krav[1].sitat = 'Fem års erfaring som frontend-utvikler i React';
  const app = await startApp({ aiClient: stub(svar) });
  t.after(() => app.close());
  const cookie = await app.registrer();

  const { id } = await (await send(app, cookie)).json();
  const analyse = await hent(app, cookie, id);
  assert.equal(analyse.krav[1].status, 'delvis');
  assert.equal(analyse.krav[1].sitat, null);
  assert.equal(analyse.krav[1].sitatIkkeBekreftet, true);
  assert.equal(analyse.matchScore, 63);
  assert.deepEqual(analyse.antall, { dekket: 4, delvis: 2, mangler: 2 });

  const [rad] = await (await app.get('/api/analyser', { cookie })).json();
  assert.equal(rad.matchScore, 63);
});

test('FR-27: uten stillingstittel lagres og vises «Uten tittel»', async (t) => {
  const svar = { ...structuredClone(lesMockSvar('sett-1')), stillingstittel: '' };
  const app = await startApp({ aiClient: stub(svar) });
  t.after(() => app.close());
  const cookie = await app.registrer();

  const { id } = await (await send(app, cookie)).json();
  assert.equal((await hent(app, cookie, id)).stillingstittel, MELDINGER.utenTittel);
  const [rad] = await (await app.get('/api/analyser', { cookie })).json();
  assert.equal(rad.stillingstittel, 'Uten tittel');
});

test('NFR-7: bruker B får 404 «Fant ikke analysen» for analysen til bruker A, og A får den', async (t) => {
  const app = await startApp({ aiClient: mockKlient() });
  t.after(() => app.close());
  const a = await app.registrer();
  const b = await app.registrer();

  const { id } = await (await send(app, a)).json();
  const res = await app.get(`/api/analyser/${id}`, { cookie: b });
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { feil: { kode: 'ikke_funnet', melding: 'Fant ikke analysen' } });
  assert.equal((await app.get(`/api/analyser/${id}`, { cookie: a })).status, 200);
});

test('FR-26: en analyse lagret uten score (seedet før 4-1) får scoren regnet ut fra kravene', async (t) => {
  const nokkel = randomBytes(32);
  const app = await startApp({ nokkel });
  t.after(() => app.close());
  const cookie = await app.registrer();
  const { id: brukerId } = app.db.prepare('SELECT id FROM brukere').get();

  const svar = lesMockSvar('sett-1');
  const id = createAnalyses(app.db, nokkel).lagre({
    brukerId, tone: 'noytral', kilde: 'seed', stillingstittel: svar.stillingstittel,
    cvTekst: CV_TXT.toString('utf8'), annonseTekst: ANNONSE,
    resultat: { krav: svar.krav, brevforslag: svar.brevforslag.noytral },
  });
  const analyse = await hent(app, cookie, id);
  assert.equal(analyse.matchScore, 69);
  assert.deepEqual(analyse.antall, { dekket: 5, delvis: 1, mangler: 2 });
  assert.ok(analyse.krav.every((k) => k.sitatIkkeBekreftet === false));

  // Historikken viser samme score som resultatsiden, ikke «null %» (R1, code review E04).
  const [iLista] = await (await app.get('/api/analyser', { cookie })).json();
  assert.equal(iLista.id, id);
  assert.equal(iLista.matchScore, 69);
});
