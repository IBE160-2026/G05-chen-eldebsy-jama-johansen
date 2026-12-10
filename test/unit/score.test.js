// FR-26: match-scoren regnes i kode fra statusene, aldri av KI-en (AD-3).
import test from 'node:test';
import assert from 'node:assert/strict';
import { matchScore, antall } from '../../lib/score.js';
import { lesFasit } from '../helpers/testdata.js';

const krav = (...statuser) => statuser.map((status) => ({ status }));

const FORVENTET = { 1: 69, 2: 69, 3: 63, 4: 63, 5: 38 };

for (const [nr, score] of Object.entries(FORVENTET)) {
  test(`FR-26: fasiten for sett ${nr} gir ${score} %`, () => {
    assert.equal(matchScore(lesFasit(Number(nr))), score);
  });
}

test('FR-26: ,5 rundes opp (62,5 blir 63) og 68,75 blir 69', () => {
  // (4 + 1 × 0,5) / 8 = 56,25 → 56, og (5 + 0 × 0,5) / 8 = 62,5 → 63
  assert.equal(matchScore(krav('dekket', 'dekket', 'dekket', 'dekket', 'delvis', 'mangler', 'mangler', 'mangler')), 56);
  assert.equal(matchScore(krav('dekket', 'dekket', 'dekket', 'dekket', 'dekket', 'mangler', 'mangler', 'mangler')), 63);
  assert.equal(matchScore(krav('dekket', 'dekket', 'dekket', 'dekket', 'dekket', 'delvis', 'mangler', 'mangler')), 69);
});

test('FR-26: alle dekket gir 100, alle mangler gir 0, og ønskelige krav teller likt', () => {
  assert.equal(matchScore(krav('dekket', 'dekket')), 100);
  assert.equal(matchScore(krav('mangler', 'mangler', 'mangler')), 0);
  assert.equal(matchScore([{ status: 'dekket', onskelig: true }, { status: 'mangler', onskelig: false }]), 50);
});

test('FR-26: ingen krav gir 0, ikke NaN', () => {
  assert.equal(matchScore([]), 0);
});

test('antall teller dekket, delvis og mangler', () => {
  assert.deepEqual(antall(lesFasit(1)), { dekket: 5, delvis: 1, mangler: 2 });
  assert.deepEqual(antall([]), { dekket: 0, delvis: 0, mangler: 0 });
});
