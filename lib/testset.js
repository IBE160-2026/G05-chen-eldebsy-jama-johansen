// Streng gjenkjenning av testsett med tegnavtrykk (AD-5, FR-3).
// Avtrykket: Unicode NFKC, små bokstaver, bare bokstaver og tall, tegnene sortert, og så SHA-256.
// Sorteringen gjør at linjeskift, mellomrom og rekkefølgen på linjene ikke betyr noe (slik det blir
// i PDF-uttrekket), mens ett endret, fjernet eller nytt tegn gir et annet avtrykk.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function avtrykk(tekst) {
  const tegn = tekst.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]/gu) ?? [];
  return createHash('sha256').update(tegn.sort().join('')).digest('hex');
}

/** Leser sett-N-*\/cv.txt og annonse.txt og regner ut avtrykkene. Kalles én gang ved oppstart. */
export function lastTestsett(testdataDir) {
  return readdirSync(testdataDir)
    .map((navn) => ({ navn, treff: /^sett-(\d+)-/.exec(navn) }))
    .filter(({ treff }) => treff)
    .map(({ navn, treff }) => ({
      nr: Number(treff[1]),
      cv: avtrykk(readFileSync(join(testdataDir, navn, 'cv.txt'), 'utf8')),
      annonse: avtrykk(readFileSync(join(testdataDir, navn, 'annonse.txt'), 'utf8')),
    }))
    .sort((a, b) => a.nr - b.nr);
}

/** Nummeret på settet når både CV og annonse treffer samme sett, ellers null. */
export function finnTestsett(sett, cvText, adText) {
  const cv = avtrykk(cvText);
  const annonse = avtrykk(adText);
  return sett.find((s) => s.cv === cv && s.annonse === annonse)?.nr ?? null;
}
