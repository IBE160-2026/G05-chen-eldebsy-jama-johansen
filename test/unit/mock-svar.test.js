// FR-3, FR-4, OQ-6: mock-svarene stemmer med fasiten og har riktig format.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lesSett, lesFasit, lesMockSvar } from '../helpers/testdata.js';

const SETT = [1, 2, 3, 4, 5];
const TONER = ['formell', 'noytral', 'personlig'];
const STATUSER = ['dekket', 'delvis', 'mangler'];
const ATS = ['høy', 'middels', 'lav'];

const normaliser = (t) => t.replace(/\s+/g, ' ').trim();

function sjekkFormat(svar, navn) {
  assert.equal(typeof svar.stillingstittel, 'string', `${navn}: stillingstittel`);
  assert.ok(svar.krav.length >= 1 && svar.krav.length <= 20, `${navn}: 1–20 krav`);
  svar.krav.forEach((k, i) => {
    const hvor = `${navn}, krav ${i + 1}`;
    assert.equal(k.nr, i + 1, `${hvor}: nr`);
    assert.equal(typeof k.krav, 'string', `${hvor}: krav`);
    assert.equal(typeof k.onskelig, 'boolean', `${hvor}: onskelig`);
    assert.ok(STATUSER.includes(k.status), `${hvor}: status`);
    assert.ok(k.begrunnelse.length > 0, `${hvor}: begrunnelse`);
    assert.ok(ATS.includes(k.ats.niva), `${hvor}: ats.niva`);
    assert.ok(k.ats.forklaring.length > 0, `${hvor}: ats.forklaring`);
    if (k.status === 'mangler') {
      assert.equal(k.sitat, null, `${hvor}: sitat er null ved mangler`);
    } else {
      assert.ok(k.sitat.length > 0, `${hvor}: sitat ved ${k.status}`);
    }
    if (k.status === 'dekket') {
      assert.equal(k.forslag, null, `${hvor}: forslag er null ved dekket`);
    } else {
      assert.ok(k.forslag.length > 0, `${hvor}: forslag ved ${k.status} (FR-32)`);
    }
  });
}

function sjekkBrevforslag(svar, navn, toner) {
  assert.deepEqual(Object.keys(svar.brevforslag).sort(), [...toner].sort(), `${navn}: toner`);
  const ikkeMangler = svar.krav.filter((k) => k.status !== 'mangler').map((k) => k.nr);
  for (const tone of toner) {
    const forslag = svar.brevforslag[tone];
    assert.equal(forslag.length, ikkeMangler.length, `${navn} ${tone}: ett forslag per dekket/delvis krav`);
    forslag.forEach((f, i) => {
      assert.equal(f.nr, i + 1, `${navn} ${tone}: nr`);
      assert.ok(f.tekst.length > 0, `${navn} ${tone}: tekst`);
      assert.ok(f.kravNr.length > 0, `${navn} ${tone}: kravNr`);
      for (const nr of f.kravNr) {
        assert.ok(ikkeMangler.includes(nr), `${navn} ${tone}: forslag ${f.nr} bygger på krav ${nr} som mangler`);
      }
    });
  }
}

for (const nr of SETT) {
  const svar = lesMockSvar(`sett-${nr}`);

  test(`FR-3: sett-${nr}.json har samme krav og statuser som fasit.md`, () => {
    const fasit = lesFasit(nr);
    assert.equal(svar.krav.length, fasit.length);
    assert.deepEqual(
      svar.krav.map((k) => ({ nr: k.nr, krav: k.krav, status: k.status })),
      fasit,
    );
  });

  test(`FR-23, FR-24: sett-${nr}.json har alle feltene`, () => {
    sjekkFormat(svar, `sett-${nr}`);
  });

  test(`NFR-12: alle sitater i sett-${nr}.json står ordrett i cv.txt`, () => {
    const cv = normaliser(lesSett(nr).cv);
    for (const k of svar.krav.filter((k) => k.sitat !== null)) {
      assert.ok(cv.includes(normaliser(k.sitat)), `krav ${k.nr}: «${k.sitat}» står ikke i cv.txt`);
    }
  });

  test(`OQ-6: sett-${nr}.json har ${nr === 1 ? 'alle tre tonene' : 'bare nøytral'}`, () => {
    sjekkBrevforslag(svar, `sett-${nr}`, nr === 1 ? TONER : ['noytral']);
  });
}

test('FR-33: sett 1 gir 6 brevforslag (5 dekket + 1 delvis)', () => {
  assert.equal(lesMockSvar('sett-1').brevforslag.noytral.length, 6);
});

test('FR-4: eksempel.json har alle feltene og bare nøytral tone (OQ-6)', () => {
  const svar = lesMockSvar('eksempel');
  sjekkFormat(svar, 'eksempel');
  sjekkBrevforslag(svar, 'eksempel', ['noytral']);
});

test('NFR-12: sitatene i eksempel.json er fra testsett 1', () => {
  const cv = normaliser(lesSett(1).cv);
  for (const k of lesMockSvar('eksempel').krav.filter((k) => k.sitat !== null)) {
    assert.ok(cv.includes(normaliser(k.sitat)), `krav ${k.nr}: «${k.sitat}»`);
  }
});

test('Mock-svarene har ingen score som appen bruker (FR-26)', () => {
  for (const navn of ['sett-1', 'sett-2', 'sett-3', 'sett-4', 'sett-5', 'eksempel']) {
    const svar = lesMockSvar(navn);
    assert.equal(svar.matchScore, undefined, navn);
    assert.equal(svar.eksempelsvar, undefined, `${navn}: merket settes av analyze(), ikke i fila`);
  }
});

test('NFR-11: brevforslagene i sett 1 påstår ikke egenskaper eller følelser som ikke står i CV-en (code review E01 R2)', () => {
  // Funnet i H5-gjennomgangen: tre setninger i personlig tone la til ting som ikke står i cv.txt.
  const oppdiktet = ['nysgjerrig på API', 'liker å gjøre tekniske ting', 'lærte mye av å samarbeide'];
  const tekst = Object.values(lesMockSvar('sett-1').brevforslag).flat().map((f) => f.tekst).join('\n');
  for (const frase of oppdiktet) {
    assert.ok(!tekst.includes(frase), `sett 1 påstår «${frase}», som ikke står i CV-en`);
  }
});
