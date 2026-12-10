// GET /api/analyser og /api/analyser/:id med testbrukeren og kryptert lagring (story 2-2, FR-5, NFR-1, AD-6, AD-8).
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startApp } from '../helpers/start-app.js';
import { TESTBRUKER } from '../../lib/seed.js';
import { MELDINGER } from '../../lib/messages.js';
import { lesMockSvar } from '../helpers/testdata.js';

test('FR-5: testbrukeren logger inn i en tom database og har én analyse', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  await app.seed();

  const cookie = await app.loggInn(TESTBRUKER.epost, TESTBRUKER.passord);
  const liste = await app.get('/api/analyser', { cookie });
  assert.equal(liste.status, 200);
  const analyser = await liste.json();
  assert.equal(analyser.length, 1);
  const [forste] = analyser;
  assert.deepEqual(Object.keys(forste).sort(), ['eksempelsvar', 'id', 'matchScore', 'opprettet', 'stillingstittel']);
  assert.equal(forste.stillingstittel, lesMockSvar('sett-1').stillingstittel);
  assert.equal(forste.eksempelsvar, false);

  const en = await app.get(`/api/analyser/${forste.id}`, { cookie });
  assert.equal(en.status, 200);
  const analyse = await en.json();
  assert.equal(analyse.id, forste.id);
  assert.equal(analyse.tone, 'noytral');
  assert.equal(analyse.krav.length, 8);
  assert.deepEqual(analyse.merknader, { eksempelsvar: false, cvAvkortet: false });
  assert.equal('cvTekst' in analyse, false);
});

test('AD-8: en annen bruker får 404 «Fant ikke analysen» for testbrukerens analyse, og en tom liste', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  await app.seed();
  const { id } = app.db.prepare('SELECT id FROM analyser').get();

  const cookie = await app.registrer();
  const res = await app.get(`/api/analyser/${id}`, { cookie });
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { feil: { kode: 'ikke_funnet', melding: MELDINGER.fantIkkeAnalysen } });

  const ukjent = await app.get('/api/analyser/finnes-ikke', { cookie });
  assert.equal(ukjent.status, 404);
  assert.deepEqual(await ukjent.json(), { feil: { kode: 'ikke_funnet', melding: MELDINGER.fantIkkeAnalysen } });

  assert.deepEqual(await (await app.get('/api/analyser', { cookie })).json(), []);
});

test('NFR-1: data kryptert med én nøkkel og appen startet med en annen gir 500 kan_ikke_lese_data, og appen svarer fortsatt', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'cv-nokkel-api-'));
  const dbPath = join(dir, 'app.db');

  const forste = await startApp({ dbPath, nokkel: randomBytes(32) });
  await forste.seed();
  const { id } = forste.db.prepare('SELECT id FROM analyser').get();
  await forste.close();

  const app = await startApp({ dbPath, nokkel: randomBytes(32) });
  // Appen lukkes før mappa slettes, ellers er app.db låst på Windows.
  t.after(async () => {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  });
  // Eksempelanalysen finnes, så seedingen lager ingen ny, selv om den ikke kan leses.
  assert.deepEqual(await app.seed(), { brukerOpprettet: false, analyseOpprettet: false });

  const cookie = await app.loggInn(TESTBRUKER.epost, TESTBRUKER.passord);
  for (const sti of [`/api/analyser/${id}`, '/api/analyser']) {
    const res = await app.get(sti, { cookie });
    assert.equal(res.status, 500, sti);
    assert.deepEqual(await res.json(), { feil: { kode: 'kan_ikke_lese_data', melding: MELDINGER.kanIkkeLeseData } });
  }

  const meta = await app.get('/api/meta', { cookie });
  assert.equal(meta.status, 200);
  assert.deepEqual(await meta.json(), { modus: 'demo', innlogget: true });

  // Loggen har analyse-id og feltnavn, men ikke innholdet (AD-6, AD-12).
  const feillinjer = app.logLines.map((l) => JSON.parse(l)).filter((l) => l.analyseId);
  assert.ok(feillinjer.length >= 1);
  assert.deepEqual(Object.keys(feillinjer[0]).sort(), ['analyseId', 'feilkode', 'felt', 'tid']);
  assert.equal(feillinjer[0].analyseId, id);
  assert.equal(feillinjer[0].feilkode, 'kan_ikke_lese_data');
  const hele = app.logLines.join('\n');
  assert.equal(hele.includes('Sara'), false);
  assert.equal(hele.includes(lesMockSvar('sett-1').stillingstittel), false);
});

test('FR-10: analyse-rutene gir 401 uten innlogging', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  await app.seed();
  const { id } = app.db.prepare('SELECT id FROM analyser').get();
  for (const sti of ['/api/analyser', `/api/analyser/${id}`]) {
    const res = await app.get(sti);
    assert.equal(res.status, 401);
    assert.equal((await res.json()).feil.kode, 'ikke_innlogget');
  }
});

test('en ødelagt prosentkoding i stien gir 400, ikke 500 serverfeil (code review E01 R6)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  await app.seed();

  const cookie = await app.loggInn(TESTBRUKER.epost, TESTBRUKER.passord);
  const res = await app.get('/api/analyser/%E0', { cookie });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).feil.kode, 'ugyldig_foresporsel');
});
