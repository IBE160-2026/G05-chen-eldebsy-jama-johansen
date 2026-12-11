// Story 5-1 gjennom API-et: brevforslagene lagres ryddet og kommer med kravnumre i GET /api/analyser/:id
// (FR-33, AD-3). Ingen nøkkel og ikke nett (NFR-17).
import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { startApp } from '../helpers/start-app.js';
import { ROOT, lesSett, lesMockSvar } from '../helpers/testdata.js';
import { createMockClient } from '../../lib/ai/mock-client.js';
import { TESTBRUKER } from '../../lib/seed.js';

const mockKlient = () => createMockClient({ testdataDir: join(ROOT, 'testdata'), mockDir: join(ROOT, 'mock-svar') });

/** En stub som svarer som sett 1, men med svaret testen gir. */
const stub = (svar) => ({ type: 'mock', hentSvar: () => ({ sett: 1, svar }) });

function send(app, cookie, nr, tone) {
  const { cv, annonse } = lesSett(nr);
  const form = new FormData();
  form.append('cv', new Blob([cv]), 'cv.txt');
  form.append('annonse', annonse);
  form.append('tone', tone);
  return fetch(`${app.url}/api/analyser`, { method: 'POST', headers: { Cookie: cookie, Origin: app.url }, body: form });
}

async function hent(app, cookie, id) {
  const res = await app.get(`/api/analyser/${id}`, { cookie });
  assert.equal(res.status, 200);
  return res.json();
}

test('FR-33: testbrukerens eksempelanalyse har 6 brevforslag med nr og kravnumre', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  await app.seed();
  const cookie = await app.loggInn(TESTBRUKER.epost, TESTBRUKER.passord);
  const [rad] = await (await app.get('/api/analyser', { cookie })).json();

  const analyse = await hent(app, cookie, rad.id);
  assert.equal(analyse.tone, 'noytral');
  assert.deepEqual(analyse.brevforslag, lesMockSvar('sett-1').brevforslag.noytral);
});

for (const [nr, tone, lagret] of [[1, 'personlig', 'personlig'], [3, 'personlig', 'noytral']]) {
  test(`FR-33, OQ-6: sett ${nr} med tone ${tone} lagres med tone ${lagret} og brevforslagene i den tonen`, async (t) => {
    const app = await startApp({ aiClient: mockKlient() });
    t.after(() => app.close());
    const cookie = await app.registrer();
    const res = await send(app, cookie, nr, tone);
    assert.equal(res.status, 201);
    const analyse = await hent(app, cookie, (await res.json()).id);
    assert.equal(analyse.tone, lagret);
    assert.deepEqual(analyse.brevforslag, lesMockSvar(`sett-${nr}`).brevforslag[lagret]);
  });
}

test('FR-33: et brevforslag som bare bygger på krav som mangler, blir aldri lagret', async (t) => {
  const mock = structuredClone(lesMockSvar('sett-1'));
  mock.brevforslag.noytral.unshift({ nr: 0, tekst: 'Jeg er god i React.', kravNr: [5] });
  const app = await startApp({ aiClient: stub(mock) });
  t.after(() => app.close());
  const cookie = await app.registrer();
  const res = await send(app, cookie, 1, 'noytral');
  assert.equal(res.status, 201);
  const analyse = await hent(app, cookie, (await res.json()).id);
  assert.equal(analyse.brevforslag.length, 6);
  assert.deepEqual(analyse.brevforslag.map((b) => b.nr), [1, 2, 3, 4, 5, 6]);
  assert.ok(analyse.brevforslag.every((b) => !b.tekst.includes('React')));
});
