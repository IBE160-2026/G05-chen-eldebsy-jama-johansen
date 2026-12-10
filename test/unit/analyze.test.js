// FR-3, FR-4, NFR-12, NFR-18, NFR-19: analyze() i demomodus med mock-klienten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { analyze } from '../../lib/analyze.js';
import { createMockClient } from '../../lib/ai/mock-client.js';
import {
  ROOT, TESTDATA_DIR, MOCK_DIR, lesSett, lesMockSvar, lesFixture,
} from '../helpers/testdata.js';

const client = createMockClient({ testdataDir: TESTDATA_DIR, mockDir: MOCK_DIR });

for (const nr of [1, 2, 3, 4, 5]) {
  test(`FR-3: sett ${nr} gir mock-svaret for sett ${nr}`, async () => {
    const { cv, annonse } = lesSett(nr);
    const svar = await analyze({ cvText: cv, adText: annonse, tone: 'noytral' }, { client });
    const fil = lesMockSvar(`sett-${nr}`);
    assert.equal(svar.eksempelsvar, false);
    assert.equal(svar.stillingstittel, fil.stillingstittel);
    assert.deepEqual(svar.krav, fil.krav);
    assert.deepEqual(svar.brevforslag, fil.brevforslag.noytral);
    assert.equal(svar.modell, 'mock');
  });
}

test('FR-3: sett 1 gir brevforslag i valgt tone', async () => {
  const { cv, annonse } = lesSett(1);
  const fil = lesMockSvar('sett-1');
  for (const tone of ['formell', 'noytral', 'personlig']) {
    const svar = await analyze({ cvText: cv, adText: annonse, tone }, { client });
    assert.equal(svar.tone, tone);
    assert.deepEqual(svar.brevforslag, fil.brevforslag[tone]);
  }
  const formell = fil.brevforslag.formell.map((f) => f.tekst);
  const personlig = fil.brevforslag.personlig.map((f) => f.tekst);
  assert.notDeepEqual(formell, personlig, 'tonene skal ha ulik tekst');
});

test('FR-3: sett 3 med tone formell gir nøytrale brevforslag og tone noytral', async () => {
  const { cv, annonse } = lesSett(3);
  const svar = await analyze({ cvText: cv, adText: annonse, tone: 'formell' }, { client });
  assert.equal(svar.tone, 'noytral');
  assert.deepEqual(svar.brevforslag, lesMockSvar('sett-3').brevforslag.noytral);
});

test('FR-3: sett 1 med ett tegn endret gir eksempelsvaret', async () => {
  const { cv, annonse } = lesSett(1);
  const svar = await analyze(
    { cvText: cv.replace('SARA NGUYEN LIE', 'SARA NGUYEN LID'), adText: annonse, tone: 'noytral' },
    { client },
  );
  assert.equal(svar.eksempelsvar, true);
});

test('FR-3: CV fra sett 2 og annonse fra sett 1 gir eksempelsvaret', async () => {
  const svar = await analyze(
    { cvText: lesSett(2).cv, adText: lesSett(1).annonse, tone: 'noytral' },
    { client },
  );
  assert.equal(svar.eksempelsvar, true);
});

test('FR-4, NFR-12: annen CV gir eksempelsvaret med sitatene urørt', async () => {
  const svar = await analyze(
    { cvText: lesFixture('ikke-testsett-cv.txt'), adText: lesSett(1).annonse, tone: 'noytral' },
    { client },
  );
  const fil = lesMockSvar('eksempel');
  assert.equal(svar.eksempelsvar, true);
  assert.deepEqual(svar.krav, fil.krav, 'ingen sitater fjernet og ingen status nedjustert');
  assert.deepEqual(svar.brevforslag, fil.brevforslag.noytral);
});

test('FR-4: annen CV med tone personlig gir tone noytral', async () => {
  const svar = await analyze(
    { cvText: lesFixture('ikke-testsett-cv.txt'), adText: lesSett(1).annonse, tone: 'personlig' },
    { client },
  );
  assert.equal(svar.tone, 'noytral');
});

test('analyze() gir en kopi, så endringer i svaret ikke endrer mock-svaret', async () => {
  const { cv, annonse } = lesSett(1);
  const første = await analyze({ cvText: cv, adText: annonse, tone: 'noytral' }, { client });
  første.krav[0].status = 'mangler';
  const andre = await analyze({ cvText: cv, adText: annonse, tone: 'noytral' }, { client });
  assert.equal(andre.krav[0].status, 'dekket');
});

test('NFR-19: sett 1 i demomodus svarer på under 2 sekunder', async () => {
  const { cv, annonse } = lesSett(1);
  const start = performance.now();
  await analyze({ cvText: cv, adText: annonse, tone: 'noytral' }, { client });
  assert.ok(performance.now() - start < 2000);
});

test('AD-2: analyze() uten klient kaster en feil', async () => {
  await assert.rejects(analyze({ cvText: 'a', adText: 'b', tone: 'noytral' }, {}));
});

function jsFiler(mappe) {
  return readdirSync(mappe).flatMap((navn) => {
    const sti = join(mappe, navn);
    if (statSync(sti).isDirectory()) return jsFiler(sti);
    return sti.endsWith('.js') ? [sti] : [];
  });
}

test('NFR-18, AD-2: ingen fil utenom lib/ai/claude-client.js importerer @anthropic-ai/sdk', () => {
  const filer = [...jsFiler(join(ROOT, 'lib')), ...jsFiler(join(ROOT, 'public')), join(ROOT, 'server.js')];
  const brudd = filer
    .filter((f) => relative(ROOT, f).split(sep).join('/') !== 'lib/ai/claude-client.js')
    .filter((f) => readFileSync(f, 'utf8').includes('@anthropic-ai/sdk'));
  assert.deepEqual(brudd, []);
});
