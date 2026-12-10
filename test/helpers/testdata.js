// Felles hjelpere for testene som bruker testdata/ og mock-svar/ (story 1-3).
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TESTDATA_DIR = join(ROOT, 'testdata');
export const MOCK_DIR = join(ROOT, 'mock-svar');
export const FIXTURES_DIR = join(ROOT, 'test', 'fixtures');

/** Mappenavnet for sett N, f.eks. «sett-1-utvikler». */
export function settMappe(nr) {
  const navn = readdirSync(TESTDATA_DIR).find((n) => n.startsWith(`sett-${nr}-`));
  if (!navn) throw new Error(`Fant ikke testsett ${nr}`);
  return join(TESTDATA_DIR, navn);
}

export function lesSett(nr) {
  const mappe = settMappe(nr);
  return {
    cv: readFileSync(join(mappe, 'cv.txt'), 'utf8'),
    annonse: readFileSync(join(mappe, 'annonse.txt'), 'utf8'),
    fasit: readFileSync(join(mappe, 'fasit.md'), 'utf8'),
  };
}

/** Radene i fasit-tabellen: [{ nr, krav, status }]. */
export function lesFasit(nr) {
  return lesSett(nr)
    .fasit.split('\n')
    .filter((linje) => /^\|\s*\d+\s*\|/.test(linje))
    .map((linje) => {
      const celler = linje.split('|').map((c) => c.trim());
      return { nr: Number(celler[1]), krav: celler[2], status: celler[3] };
    });
}

export function lesMockSvar(navn) {
  return JSON.parse(readFileSync(join(MOCK_DIR, `${navn}.json`), 'utf8'));
}

export function lesFixture(navn) {
  return readFileSync(join(FIXTURES_DIR, navn), 'utf8');
}
