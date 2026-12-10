// ETT inngangspunkt for KI (AD-2, NFR-18). Klienten sendes inn utenfra.
//   analyze({ cvText, adText, tone }, { client }) → Analyse
// Story 1-3 lager demomodus: mock-svar for testsett 1–5 og eksempelsvaret ellers (FR-3, FR-4).
// Story 4-1: etter KI-svaret har koden siste ord (AD-3), i denne rekkefølgen: sitatsjekk (FR-25),
// match-score (FR-26) og «Uten tittel» (FR-27). Opprydding i brevforslagene (FR-33) kommer i 5-1.
// Eksempelsvaret skal aldri gjennom sitatsjekken (NFR-12, AD-3).
// Claude-kallet og skjemavalideringen kommer i 4-2.
import { sjekkSitater } from './quotes.js';
import { matchScore } from './score.js';
import { MELDINGER } from './messages.js';

export const TONER = ['formell', 'noytral', 'personlig'];
const STANDARD_TONE = 'noytral';

/** Velger brevforslagene i valgt tone. Har svaret ikke tonen, brukes nøytral (OQ-6). */
function velgTone(brevforslag, tone) {
  const valgt = TONER.includes(tone) && brevforslag[tone] ? tone : STANDARD_TONE;
  return { tone: valgt, brevforslag: brevforslag[valgt] };
}

/**
 * Det koden gjør med KI-svaret før det lagres (AD-3). Brukes av analyze() og av seedingen (FR-5).
 * Eksempelsvaret får ingen sitatsjekk, men alle krav får `sitatIkkeBekreftet: false`, så formen er lik.
 * En score i KI-svaret brukes aldri (FR-26).
 */
export function vurder({ krav, stillingstittel }, { cvText, eksempelsvar = false }) {
  const sjekket = eksempelsvar
    ? krav.map((k) => ({ ...k, sitatIkkeBekreftet: false }))
    : sjekkSitater(krav, cvText);
  const tittel = typeof stillingstittel === 'string' ? stillingstittel.trim() : '';
  return {
    krav: sjekket,
    matchScore: matchScore(sjekket),
    stillingstittel: tittel || MELDINGER.utenTittel,
  };
}

export async function analyze({ cvText, adText, tone = STANDARD_TONE }, { client } = {}) {
  if (!client) throw new Error('analyze() trenger en KI-klient (AD-2)');
  if (client.type !== 'mock') throw new Error('Claude-klienten kommer i story 4-2');

  const start = performance.now();
  const { sett, svar } = client.hentSvar({ cvText, adText });
  // structuredClone: den som bruker svaret, kan ikke endre mock-svaret i minnet.
  const kopi = structuredClone(svar);
  const eksempelsvar = sett === null;
  const valgt = velgTone(kopi.brevforslag, tone);
  const { krav, matchScore: score, stillingstittel } = vurder(kopi, { cvText, eksempelsvar });

  return {
    tone: valgt.tone,
    stillingstittel,
    eksempelsvar,
    matchScore: score,
    krav,
    brevforslag: valgt.brevforslag,
    modell: 'mock',
    svartidMs: Math.round(performance.now() - start),
  };
}
