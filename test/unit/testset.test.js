// FR-3, AD-5: streng gjenkjenning av testsett med tegnavtrykk.
import test from 'node:test';
import assert from 'node:assert/strict';
import { avtrykk, lastTestsett, finnTestsett } from '../../lib/testset.js';
import { TESTDATA_DIR, lesSett, lesFixture } from '../helpers/testdata.js';

const sett = lastTestsett(TESTDATA_DIR);
const SETT = [1, 2, 3, 4, 5];

test('AD-5: lastTestsett finner alle fem settene i testdata/', () => {
  assert.deepEqual(sett.map((s) => s.nr), SETT);
});

test('AD-5: avtrykket er en SHA-256 i hex', () => {
  assert.match(avtrykk('Hei'), /^[0-9a-f]{64}$/);
});

for (const nr of SETT) {
  test(`FR-3: cv.txt og annonse.txt fra sett ${nr} gir treff på sett ${nr}`, () => {
    const { cv, annonse } = lesSett(nr);
    assert.equal(finnTestsett(sett, cv, annonse), nr);
  });

  test(`FR-3: sett ${nr} med \\r\\n, doble mellomrom, nye linjeskift og byttet rekkefølge gir samme avtrykk`, () => {
    const { cv, annonse } = lesSett(nr);
    const crlf = cv.replace(/\n/g, '\r\n');
    const dobleMellomrom = cv.replace(/ /g, '  ').replace(/\n/g, ' \t\n');
    const brettet = cv.replace(/\s+/g, ' ').replace(/(.{37})/g, '$1\n');
    const byttet = cv.split('\n').reverse().join('\n');
    for (const variant of [crlf, dobleMellomrom, brettet, byttet]) {
      assert.equal(avtrykk(variant), avtrykk(cv));
      assert.equal(finnTestsett(sett, variant, annonse.replace(/\n/g, '\r\n')), nr);
    }
  });
}

test('FR-3: avtrykket normaliserer Unicode (NFKC) og store bokstaver', () => {
  assert.equal(avtrykk('ﬁ ÅR'), avtrykk('fi år'));
});

test('FR-3: sett 1 med små endringer gir ingen treff (streng gjenkjenning)', () => {
  const { cv, annonse } = lesSett(1);
  const varianter = {
    'annet navn': cv.replace('SARA NGUYEN LIE', 'SARA NGUYEN LID'),
    'én linje fjernet': cv.replace(/2023–2024 {2}Servitør \(deltid\), Kaikanten kafé\r?\n/, ''),
    'én linje lagt til': cv.replace('REFERANSER', 'Førerkort klasse B\n\nREFERANSER'),
    'ett ord lagt til': cv.replace('Hjelper studenter', 'Hjelper mange studenter'),
    'ett årstall endret': cv.replace('2021–2024', '2021–2023'),
    'ett tegn endret': cv.replace('Værapp i Python', 'Værapp i Pythen'),
  };
  for (const [navn, variant] of Object.entries(varianter)) {
    assert.notEqual(variant, cv, `varianten «${navn}» endret ikke teksten`);
    assert.equal(finnTestsett(sett, variant, annonse), null, `«${navn}» ga treff`);
  }
});

test('FR-3: CV fra sett 2 og annonse fra sett 1 gir ingen treff', () => {
  assert.equal(finnTestsett(sett, lesSett(2).cv, lesSett(1).annonse), null);
  assert.equal(finnTestsett(sett, lesSett(1).cv, lesSett(2).annonse), null);
});

test('FR-4: en CV som ikke er fra testdata gir ingen treff', () => {
  assert.equal(finnTestsett(sett, lesFixture('ikke-testsett-cv.txt'), lesSett(1).annonse), null);
});

test('FR-3: tom tekst gir ingen treff', () => {
  assert.equal(finnTestsett(sett, '', ''), null);
});
