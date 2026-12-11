// Testbrukeren og eksempelanalysen av sett 1 (FR-5, decisions.md punkt 7). Kjører ved hver oppstart.
// E-post og passord er offentlige og står i README. Kontoen er bare for fiktive data.
// Kontoen er en vanlig konto: slettes den eller eksempelanalysen, legges de inn igjen ved neste oppstart.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createUsers } from './users.js';
import { createAnalyses } from './analyses.js';
import { vurder } from './analyze.js';

export const TESTBRUKER = Object.freeze({ epost: 'sensor@eksempel.no', passord: 'Testbruker123' });

const SETT_1 = join('testdata', 'sett-1-utvikler');
const TONE = 'noytral';

/** Gir { brukerOpprettet, analyseOpprettet }. */
export async function seed({ db, nokkel, root }) {
  const users = createUsers(db);
  const analyses = createAnalyses(db, nokkel);

  let brukerId = users.finnId(TESTBRUKER.epost);
  const brukerOpprettet = brukerId === null;
  if (brukerOpprettet) brukerId = (await users.opprett(TESTBRUKER)).id;

  if (analyses.harKilde(brukerId, 'seed')) return { brukerOpprettet, analyseOpprettet: false };

  const les = (...deler) => readFileSync(join(root, ...deler), 'utf8');
  const svar = JSON.parse(les('mock-svar', 'sett-1.json'));
  const cvTekst = les(SETT_1, 'cv.txt');
  // Samme sitatsjekk, rydding i brevforslagene, score og tittel som en analyse fra skjemaet (AD-3, FR-25–FR-27, FR-33).
  const {
    krav, brevforslag, matchScore, stillingstittel,
  } = vurder({ ...svar, brevforslag: svar.brevforslag[TONE] }, { cvText: cvTekst });
  analyses.lagre({
    brukerId,
    tone: TONE,
    matchScore,
    kilde: 'seed',
    modell: 'mock',
    stillingstittel,
    cvTekst,
    annonseTekst: les(SETT_1, 'annonse.txt'),
    resultat: { krav, brevforslag },
  });
  return { brukerOpprettet, analyseOpprettet: true };
}
