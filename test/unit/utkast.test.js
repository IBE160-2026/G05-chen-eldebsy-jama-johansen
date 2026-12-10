// Story 5-2: utkastet settes sammen av de avhukede brevforslagene, i rekkefølgen de står, uten ny tekst (FR-34).
// public/js/felles/utkast.js kjøres i nettleseren, men er en ren funksjon uten DOM, så den testes her.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lagUtkast } from '../../public/js/felles/utkast.js';
import { lesMockSvar } from '../helpers/testdata.js';

const FORSLAG = lesMockSvar('sett-1').brevforslag.noytral;
const tekst = (nr) => FORSLAG.find((b) => b.nr === nr).tekst;

test('FR-34: forslag 3 og 1 huket av gir forslag 1 + forslag 3, i rekkefølgen i lista', () => {
  assert.equal(lagUtkast(FORSLAG, [3, 1]), `${tekst(1)} ${tekst(3)}`);
  assert.equal(lagUtkast(FORSLAG, new Set([3, 1])), `${tekst(1)} ${tekst(3)}`);
});

test('FR-34: alle huket av gir alle forslagene i rekkefølge, skilt med ett mellomrom', () => {
  assert.equal(lagUtkast(FORSLAG, [6, 5, 4, 3, 2, 1]), FORSLAG.map((b) => b.tekst).join(' '));
});

test('FR-34: ingen huket av gir tomt utkast', () => {
  assert.equal(lagUtkast(FORSLAG, []), '');
  assert.equal(lagUtkast([], [1]), '');
});

test('FR-34: utkastet er bare teksten i forslagene, uten ny tekst', () => {
  const utkast = lagUtkast(FORSLAG, [2, 5]);
  assert.equal(utkast.replace(tekst(2), '').replace(tekst(5), '').trim(), '');
  assert.ok(!utkast.includes('\n'));
});

test('FR-34: nr som ikke finnes, ignoreres, og lista som kommer inn, endres ikke', () => {
  const kopi = structuredClone(FORSLAG);
  assert.equal(lagUtkast(FORSLAG, [99, 1]), tekst(1));
  assert.deepEqual(FORSLAG, kopi);
});

test('FR-34: mellomrom i endene av et forslag gir ikke doble mellomrom', () => {
  const forslag = [{ nr: 1, tekst: ' A. ', kravNr: [1] }, { nr: 2, tekst: 'B.', kravNr: [2] }];
  assert.equal(lagUtkast(forslag, [1, 2]), 'A. B.');
});
