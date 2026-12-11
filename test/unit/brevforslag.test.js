// Story 5-1: forslag per krav (FR-32) og brevforslag i valgt tone med kravnumre og rydding (FR-33, AD-3).
// Testet med to testsett, sett 1 (utvikler) og sett 3 (butikk), slik guidens steg 17 krever.
// Demomodus med mock-klienten og Claude-modus med stub-klienten. Ingen nøkkel og ikke nett (NFR-17).
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, ryddBrevforslag } from '../../lib/analyze.js';
import { MELDINGER } from '../../lib/messages.js';
import { createMockClient } from '../../lib/ai/mock-client.js';
import { createStubClient, klientsvar, svarFraMock } from '../helpers/stub-klient.js';
import {
  TESTDATA_DIR, MOCK_DIR, lesSett, lesMockSvar, lesFixture,
} from '../helpers/testdata.js';

const client = createMockClient({ testdataDir: TESTDATA_DIR, mockDir: MOCK_DIR });

/** En stub med samme form som mock-klienten, som svarer med det testen gir. */
const stub = (svar, sett = 1) => ({ type: 'mock', hentSvar: () => ({ sett, svar }) });

const analyser = (nr, tone = 'noytral', klient = client) => {
  const { cv, annonse } = lesSett(nr);
  return analyze({ cvText: cv, adText: annonse, tone }, { client: klient });
};

/** Statusen til hvert krav, slått opp på nr. */
const statusPerNr = (krav) => new Map(krav.map((k) => [k.nr, k.status]));

/** Sjekker at hvert brevforslag har tekst, kravnumre og bygger på minst ett dekket eller delvis krav. */
function sjekkBrevforslag(svar) {
  const status = statusPerNr(svar.krav);
  svar.brevforslag.forEach((b, i) => {
    const hvor = `brevforslag ${i + 1}`;
    assert.equal(b.nr, i + 1, `${hvor}: nummerert i rekkefølge`);
    assert.ok(b.tekst.trim().length > 0, `${hvor}: har tekst`);
    assert.ok(Array.isArray(b.kravNr) && b.kravNr.length > 0, `${hvor}: har kravnumre`);
    assert.ok(b.kravNr.every((n) => status.has(n)), `${hvor}: kravnumrene finnes`);
    assert.ok(b.kravNr.some((n) => status.get(n) !== 'mangler'), `${hvor}: bygger på et dekket eller delvis krav`);
  });
}

for (const tone of ['formell', 'noytral', 'personlig']) {
  test(`FR-33: sett 1 i demomodus med tone ${tone} gir 6 brevforslag med kravnumre, i tonen`, async () => {
    const svar = await analyser(1, tone);
    assert.equal(svar.tone, tone);
    assert.equal(svar.brevforslag.length, 6, '5 dekket + 1 delvis');
    sjekkBrevforslag(svar);
    assert.deepEqual(svar.brevforslag.map((b) => b.tekst), lesMockSvar('sett-1').brevforslag[tone].map((b) => b.tekst));
    // Ett forslag per dekket eller delvis krav: kravnumrene til sammen er 1, 2, 3, 4, 6 og 8.
    assert.deepEqual(svar.brevforslag.flatMap((b) => b.kravNr).sort((a, b) => a - b), [1, 2, 3, 4, 6, 8]);
  });
}

test('FR-33, OQ-6, NFR-11: sett 3 med tone formell gir nøytrale brevforslag bare på dekkede og delvise krav, uten truckførerbevis', async () => {
  const svar = await analyser(3, 'formell');
  assert.equal(svar.tone, 'noytral');
  assert.equal(svar.brevforslag.length, 6);
  sjekkBrevforslag(svar);
  const status = statusPerNr(svar.krav);
  assert.ok(svar.brevforslag.every((b) => b.kravNr.every((n) => status.get(n) !== 'mangler')), 'ingen kravnumre på krav som mangler');
  for (const b of svar.brevforslag) assert.doesNotMatch(b.tekst, /truck|T1/i, `brevforslag ${b.nr}`);
});

for (const nr of [2, 3, 4, 5]) {
  for (const tone of ['formell', 'personlig']) {
    test(`OQ-6 (R3): sett ${nr} med tone ${tone} gir tone nøytral og bare de nøytrale brevforslagene`, async () => {
      const svar = await analyser(nr, tone);
      assert.equal(svar.tone, 'noytral', 'resultatet viser «Tone: nøytral»');
      assert.deepEqual(svar.brevforslag.map((b) => b.tekst), lesMockSvar(`sett-${nr}`).brevforslag.noytral.map((b) => b.tekst));
      sjekkBrevforslag(svar);
    });
  }
}

test('FR-33, OQ-6: eksempelsvaret gir nøytrale brevforslag med kravnumre, uansett tone', async () => {
  const svar = await analyze(
    { cvText: lesFixture('ikke-testsett-cv.txt'), adText: lesSett(1).annonse, tone: 'personlig' },
    { client },
  );
  assert.equal(svar.eksempelsvar, true);
  assert.equal(svar.tone, 'noytral');
  assert.ok(svar.brevforslag.length > 0);
  sjekkBrevforslag(svar);
});

test('FR-32: sett 1 har formuleringsforslag ved delvis (krav 6) og neste steg ved de 2 som mangler, ingen ved dekket', async () => {
  const svar = await analyser(1);
  const medForslag = svar.krav.filter((k) => k.forslag).map((k) => k.nr);
  assert.deepEqual(medForslag, [5, 6, 7]);
  for (const k of svar.krav) {
    if (k.status === 'dekket') assert.equal(k.forslag, null, `krav ${k.nr}`);
    else assert.ok(k.forslag.trim().length > 0, `krav ${k.nr}`);
  }
});

for (const nr of [1, 2, 3, 4, 5]) {
  test(`FR-32, NFR-14: sett ${nr} har forslag ved hvert krav som er delvis eller mangler`, async () => {
    const svar = await analyser(nr);
    for (const k of svar.krav) {
      if (k.status === 'dekket') assert.equal(k.forslag, null, `krav ${k.nr}`);
      else assert.ok(typeof k.forslag === 'string' && k.forslag.trim().length > 0, `krav ${k.nr}`);
    }
  });
}

test('FR-33: et brevforslag som bare bygger på krav som mangler, fjernes, og resten nummereres på nytt', async () => {
  const mock = structuredClone(lesMockSvar('sett-1'));
  mock.brevforslag.noytral.splice(2, 0, { nr: 99, tekst: 'Jeg har laget flere apper i React.', kravNr: [5] });
  mock.brevforslag.noytral.push({ nr: 98, tekst: 'Jeg skriver enhetstester og bruker React.', kravNr: [5, 7] });

  const svar = await analyser(1, 'noytral', stub(mock));
  assert.equal(svar.brevforslag.length, 6);
  assert.ok(svar.brevforslag.every((b) => !/React|enhetstester/.test(b.tekst)));
  assert.deepEqual(svar.brevforslag.map((b) => b.nr), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(svar.brevforslag.map((b) => b.tekst), lesMockSvar('sett-1').brevforslag.noytral.map((b) => b.tekst));
});

test('FR-33 (A3): et brevforslag som bygger på både et dekket og et manglende krav, fjernes (NFR-11)', async () => {
  const mock = structuredClone(lesMockSvar('sett-1'));
  const tekst = mock.brevforslag.noytral[1].tekst;
  mock.brevforslag.noytral[1].kravNr = [2, 5];
  const svar = await analyser(1, 'noytral', stub(mock));
  assert.equal(svar.brevforslag.length, 5);
  assert.ok(svar.brevforslag.every((b) => b.tekst !== tekst));
  assert.deepEqual(svar.brevforslag.map((b) => b.nr), [1, 2, 3, 4, 5]);
  sjekkBrevforslag(svar);
});

test('FR-33 (A3): ryddBrevforslag() fjerner et forslag med ett kravnummer som mangler eller ikke finnes', () => {
  const krav = [{ nr: 1, status: 'dekket' }, { nr: 2, status: 'mangler' }, { nr: 3, status: 'delvis' }];
  const brevforslag = [
    { nr: 1, tekst: 'A', kravNr: [1, 2] },
    { nr: 2, tekst: 'B', kravNr: [1, 3] },
    { nr: 3, tekst: 'C', kravNr: [3, 9] },
  ];
  assert.deepEqual(ryddBrevforslag(brevforslag, krav), [{ nr: 1, tekst: 'B', kravNr: [1, 3] }]);
});

test('FR-33, AD-3: ryddingen skjer etter sitatsjekken, så et krav som settes ned til mangler, tar med seg brevforslaget sitt', async () => {
  const mock = structuredClone(lesMockSvar('sett-1'));
  // Krav 6 er delvis. Et oppdiktet sitat setter det ned til mangler (FR-25).
  mock.krav[5].sitat = 'Laget et REST-API i Express for studentlaget';
  const svar = await analyser(1, 'noytral', stub(mock));

  assert.equal(svar.krav[5].status, 'mangler');
  assert.equal(svar.brevforslag.length, 5);
  assert.ok(svar.brevforslag.every((b) => !b.kravNr.includes(6)));
  assert.deepEqual(svar.brevforslag.map((b) => b.nr), [1, 2, 3, 4, 5]);
  // Kravet beholder KI-forslaget, som nå vises som neste steg (FR-32).
  assert.ok(svar.krav[5].forslag.length > 0);
});

test('FR-33, AD-3: samme rydding i Claude-modus', async () => {
  const data = svarFraMock('sett-1');
  data.brevforslag.push({ tekst: 'Jeg kjenner React godt.', kravNr: [5] });
  const svar = await analyser(1, 'noytral', createStubClient([klientsvar(data)]));
  assert.equal(svar.brevforslag.length, 6);
  sjekkBrevforslag(svar);
  assert.ok(svar.brevforslag.every((b) => !b.tekst.includes('React')));
});

test('FR-33: ryddBrevforslag() endrer ikke lista den får, og tåler kravnumre som ikke finnes', () => {
  const krav = [{ nr: 1, status: 'dekket' }, { nr: 2, status: 'mangler' }];
  const brevforslag = [
    { nr: 1, tekst: 'A', kravNr: [2] },
    { nr: 2, tekst: 'B', kravNr: [1] },
    { nr: 3, tekst: 'C', kravNr: [9] },
  ];
  const kopi = structuredClone(brevforslag);
  assert.deepEqual(ryddBrevforslag(brevforslag, krav), [{ nr: 1, tekst: 'B', kravNr: [1] }]);
  assert.deepEqual(brevforslag, kopi);
  assert.deepEqual(ryddBrevforslag(undefined, krav), []);
});

test('FR-33 (R4): kravnumre som går igjen, fjernes, og numrene sorteres, så siden viser «Bygger på krav 1, 3»', () => {
  const krav = [{ nr: 1, status: 'dekket' }, { nr: 2, status: 'dekket' }, { nr: 3, status: 'delvis' }];
  const brevforslag = [{ nr: 1, tekst: 'A', kravNr: [3, 1, 3] }, { nr: 2, tekst: 'B', kravNr: [2, 2] }];
  assert.deepEqual(ryddBrevforslag(brevforslag, krav).map((b) => b.kravNr), [[1, 3], [2]]);
});

test('code review E05: meldingstekstene står ordrett som i EXPERIENCE.md', () => {
  assert.equal(MELDINGER.M20, 'KI-en ga ikke noe forslag for dette kravet.');
  assert.equal(MELDINGER.M21, 'Ingen brevforslag. Ingen av kravene i annonsen er dekket i CV-en.');
});
