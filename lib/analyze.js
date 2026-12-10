// ETT inngangspunkt for KI (AD-2, NFR-18). Klienten sendes inn utenfra.
//   analyze({ cvText, adText, tone }, { client }) → Analyse
// Story 1-3 lager demomodus: mock-svar for testsett 1–5 og eksempelsvaret ellers (FR-3, FR-4).
// Claude-kallet, skjemavalidering (4-2), sitatsjekk og score (4-1) legges til i E04.
// Eksempelsvaret skal aldri gjennom sitatsjekken (NFR-12, AD-3).

export const TONER = ['formell', 'noytral', 'personlig'];
const STANDARD_TONE = 'noytral';

/** Velger brevforslagene i valgt tone. Har svaret ikke tonen, brukes nøytral (OQ-6). */
function velgTone(brevforslag, tone) {
  const valgt = TONER.includes(tone) && brevforslag[tone] ? tone : STANDARD_TONE;
  return { tone: valgt, brevforslag: brevforslag[valgt] };
}

export async function analyze({ cvText, adText, tone = STANDARD_TONE }, { client } = {}) {
  if (!client) throw new Error('analyze() trenger en KI-klient (AD-2)');
  if (client.type !== 'mock') throw new Error('Claude-klienten kommer i story 4-2');

  const start = performance.now();
  const { sett, svar } = client.hentSvar({ cvText, adText });
  // structuredClone: den som bruker svaret, kan ikke endre mock-svaret i minnet.
  const kopi = structuredClone(svar);
  const valgt = velgTone(kopi.brevforslag, tone);

  return {
    tone: valgt.tone,
    stillingstittel: kopi.stillingstittel,
    eksempelsvar: sett === null,
    krav: kopi.krav,
    brevforslag: valgt.brevforslag,
    modell: 'mock',
    svartidMs: Math.round(performance.now() - start),
  };
}
