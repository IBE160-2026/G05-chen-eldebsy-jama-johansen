// Mock-klienten for demomodus og tester (AD-2, FR-3, FR-4).
// Leser avtrykkene av testsettene og alle mock-svarene én gang ved oppstart, så et svar tar
// bare et oppslag i minnet (NFR-19).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lastTestsett, finnTestsett } from '../testset.js';

const lesJson = (sti) => JSON.parse(readFileSync(sti, 'utf8'));

export function createMockClient({ testdataDir, mockDir }) {
  const sett = lastTestsett(testdataDir);
  const svar = new Map(sett.map(({ nr }) => [nr, lesJson(join(mockDir, `sett-${nr}.json`))]));
  const eksempel = lesJson(join(mockDir, 'eksempel.json'));

  return {
    type: 'mock',
    /** Svaret for testsettet, eller det faste eksempelsvaret når teksten ikke er fra et testsett. */
    hentSvar({ cvText, adText }) {
      const nr = finnTestsett(sett, cvText, adText);
      return nr === null ? { sett: null, svar: eksempel } : { sett: nr, svar: svar.get(nr) };
    },
  };
}
