// ETT inngangspunkt for KI (AD-2, NFR-18). Klienten sendes inn utenfra.
//   analyze({ cvText, adText, tone }, { client }) → Analyse
// Demomodus (story 1-3): mock-svar for testsett 1–5 og eksempelsvaret ellers (FR-3, FR-4).
// Claude-modus (story 4-2): prompten fra prompts/, ett kall og høyst ett nytt forsøk innen 60 s (AD-14), svaret valideres
// mot lib/ai/schema.js, og ugyldig struktur gir ett nytt forsøk (FR-28). Feil gir KiFeil (M6),
// KiTidsavbrudd (M7) eller KiUgyldigSvar (M8), aldri et mock-svar (NFR-13).
// Etter KI-svaret har koden siste ord (AD-3, story 4-1): sitatsjekk (FR-25), match-score (FR-26) og
// «Uten tittel» (FR-27). Story 5-1 og code review E05 (A3): brevforslag som bygger på minst ett krav som mangler, fjernes (FR-33).
// Eksempelsvaret skal aldri gjennom sitatsjekken (NFR-12, AD-3).
import { sjekkSitater } from './quotes.js';
import { matchScore } from './score.js';
import { MELDINGER } from './messages.js';
import { PROMPT, byggMeldinger } from './ai/prompt.js';
import { validerSvar } from './ai/schema.js';

export const TONER = ['formell', 'noytral', 'personlig'];
const STANDARD_TONE = 'noytral';

// Analysen avbrytes etter 60 s, også om det nye forsøket pågår (FR-29, AD-14). Høyst to kall per analyse (FR-28).
export const KI_TIDSGRENSE_MS = 60_000;
const MAKS_KALL = 2;

// Feilene fra KI-kallet. Meldingen er alltid fast, så tekst fra Anthropic aldri følger med (NFR-3).
// `type`, `httpStatus`, årsaken til M8 og tokens er det eneste som logges om feilen (AD-12).
// `analyzeClaude()` setter `tokensInn` og `tokensUt` for kallene som ble gjort, så kostnaden også
// telles når analysen feiler (OKR-4, R3 i code review E04).
export class KiFeil extends Error {
  constructor({ type = null, httpStatus = null } = {}) {
    super('KI-kallet feilet');
    this.name = 'KiFeil';
    this.kode = 'ki_feil';
    this.type = type;
    this.httpStatus = httpStatus;
  }
}

export class KiTidsavbrudd extends Error {
  constructor() {
    super('KI-kallet tok over 60 sekunder');
    this.name = 'KiTidsavbrudd';
    this.kode = 'ki_tidsavbrudd';
  }
}

export class KiUgyldigSvar extends Error {
  /** `arsak` gjelder det siste svaret: `json`, `max_tokens` eller `skjema` (R2 i code review E04). */
  constructor({ arsak = null } = {}) {
    super('KI-svaret passet ikke til skjemaet to ganger');
    this.name = 'KiUgyldigSvar';
    this.kode = 'ki_ugyldig_svar';
    this.arsak = arsak;
  }
}

/** Velger brevforslagene i valgt tone. Har svaret ikke tonen, brukes nøytral (OQ-6). */
function velgTone(brevforslag, tone) {
  const valgt = TONER.includes(tone) && brevforslag[tone] ? tone : STANDARD_TONE;
  return { tone: valgt, brevforslag: brevforslag[valgt] };
}

/**
 * Brevforslagene der alle kravene er dekket eller delvis, nummerert 1, 2, 3 … (FR-33, AD-3, PRD 1.11.0).
 * Et forslag som bygger på minst ett krav som mangler, fjernes, fordi teksten da kan påstå noe som ikke står
 * i CV-en (NFR-11). Kjøres etter sitatsjekken, så et krav som er satt ned til mangler, tar med seg forslagene sine.
 * Et kravnummer som ikke finnes, regnes som mangler. Kravnumrene blir unike og sortert, så siden aldri viser
 * «Bygger på krav 2, 2» eller «5, 2». Lista som kommer inn, endres ikke.
 */
export function ryddBrevforslag(brevforslag, krav) {
  const harDekning = new Set(krav.filter((k) => k.status !== 'mangler').map((k) => k.nr));
  return (brevforslag ?? [])
    .filter((b) => b.kravNr.every((nr) => harDekning.has(nr)))
    .map((b, i) => ({ ...b, nr: i + 1, kravNr: [...new Set(b.kravNr)].sort((x, y) => x - y) }));
}

/**
 * Det koden gjør med KI-svaret før det lagres, i rekkefølgen i AD-3: sitatsjekk, rydding i brevforslagene,
 * score og tittel. Brukes av analyze() i begge modusene og av seedingen (FR-5), så ingen kode kopieres.
 * Eksempelsvaret får ingen sitatsjekk, men alle krav får `sitatIkkeBekreftet: false`, så formen er lik.
 * En score i KI-svaret brukes aldri (FR-26).
 */
export function vurder({ krav, stillingstittel, brevforslag }, { cvText, eksempelsvar = false }) {
  const sjekket = eksempelsvar
    ? krav.map((k) => ({ ...k, sitatIkkeBekreftet: false }))
    : sjekkSitater(krav, cvText);
  const tittel = typeof stillingstittel === 'string' ? stillingstittel.trim() : '';
  return {
    krav: sjekket,
    brevforslag: ryddBrevforslag(brevforslag, sjekket),
    matchScore: matchScore(sjekket),
    stillingstittel: tittel || MELDINGER.utenTittel,
  };
}

const svartid = (start) => Math.round(performance.now() - start);

function analyzeMock({ cvText, adText, tone }, client) {
  const start = performance.now();
  const { sett, svar } = client.hentSvar({ cvText, adText });
  // structuredClone: den som bruker svaret, kan ikke endre mock-svaret i minnet.
  const kopi = structuredClone(svar);
  const eksempelsvar = sett === null;
  const valgt = velgTone(kopi.brevforslag, tone);
  const {
    krav, brevforslag, matchScore: score, stillingstittel,
  } = vurder({ ...kopi, brevforslag: valgt.brevforslag }, { cvText, eksempelsvar });

  return {
    tone: valgt.tone,
    stillingstittel,
    eksempelsvar,
    matchScore: score,
    krav,
    brevforslag,
    modell: 'mock',
    promptVersjon: 'mock',
    svartidMs: svartid(start),
    tokensInn: null,
    tokensUt: null,
  };
}

/**
 * Ett kall til klienten med tidsgrense. Signalet går til SDK-en, som avbryter forespørselen.
 * Racet mot tidtakeren gjør at grensen gjelder selv om klienten ikke bryr seg om signalet.
 */
async function kallMedTidsgrense(client, foresporsel, tidsgrenseMs) {
  const kontroll = new AbortController();
  let tidtaker;
  const tidsavbrudd = new Promise((_, reject) => {
    tidtaker = setTimeout(() => {
      kontroll.abort();
      reject(new KiTidsavbrudd());
    }, tidsgrenseMs);
  });
  try {
    return await Promise.race([client.complete({ ...foresporsel, signal: kontroll.signal }), tidsavbrudd]);
  } catch (err) {
    if (err instanceof KiTidsavbrudd || kontroll.signal.aborted) throw new KiTidsavbrudd();
    // Feil nøkkel, beløpsgrense, nett eller annen feil fra API-et: ingen nye forsøk (FR-29, AD-14).
    throw new KiFeil({
      type: typeof err?.type === 'string' ? err.type : (err?.name ?? null),
      httpStatus: Number.isInteger(err?.status) ? err.status : null,
    });
  } finally {
    clearTimeout(tidtaker);
  }
}

/** `{ svar }` når svaret er gyldig, ellers `{ arsak }` uten innhold fra svaret (FR-28, R2 i code review E04). */
function tolk({ tekst, stopReason }) {
  // Et svar som ble kuttet av max_tokens, er ufullstendig og går til det nye forsøket.
  if (stopReason === 'max_tokens') return { arsak: 'max_tokens' };
  let data;
  try {
    data = JSON.parse(tekst);
  } catch {
    return { arsak: 'json' };
  }
  const r = validerSvar(data);
  return r.ok ? { svar: r.svar } : { arsak: 'skjema' };
}

async function analyzeClaude({ cvText, adText, tone }, client, tidsgrenseMs) {
  if (typeof client.complete !== 'function') throw new Error('Claude-klienten mangler complete() (AD-2)');
  const valgtTone = TONER.includes(tone) ? tone : STANDARD_TONE;
  const foresporsel = byggMeldinger({ cvText, adText, tone: valgtTone });
  const start = performance.now();
  let tokensInn = 0;
  let tokensUt = 0;

  /** Feilen med tokens fra kallene som er gjort (R3 i code review E04). */
  const medTokens = (err) => Object.assign(err, { tokensInn, tokensUt });

  // Fristen gjelder hele analysen, også det nye forsøket (FR-29, A1 i code review E04).
  const frist = Date.now() + tidsgrenseMs;
  let arsak = null;
  for (let forsok = 1; forsok <= MAKS_KALL; forsok += 1) {
    const igjen = frist - Date.now();
    if (igjen <= 0) throw medTokens(new KiTidsavbrudd());
    let svar;
    try {
      svar = await kallMedTidsgrense(client, foresporsel, igjen);
    } catch (err) {
      throw medTokens(err);
    }
    tokensInn += svar.tokensInn ?? 0;
    tokensUt += svar.tokensUt ?? 0;
    // Et avslag er en KI-feil, ikke feil struktur (arkitekturen, «Avslag»).
    if (svar.stopReason === 'refusal') throw medTokens(new KiFeil({ type: 'refusal' }));
    const r = tolk(svar);
    if (!r.svar) {
      arsak = r.arsak;
      continue;
    }
    const tolket = r.svar;

    const krav = tolket.krav.map((k, i) => ({ nr: i + 1, ...k }));
    const vurdert = vurder({ krav, stillingstittel: tolket.stillingstittel, brevforslag: tolket.brevforslag }, { cvText });
    return {
      tone: valgtTone,
      stillingstittel: vurdert.stillingstittel,
      eksempelsvar: false,
      matchScore: vurdert.matchScore,
      krav: vurdert.krav,
      brevforslag: vurdert.brevforslag,
      modell: client.modell,
      promptVersjon: PROMPT.versjon,
      svartidMs: svartid(start),
      tokensInn,
      tokensUt,
    };
  }
  throw medTokens(new KiUgyldigSvar({ arsak }));
}

export async function analyze(input, { client, tidsgrenseMs = KI_TIDSGRENSE_MS } = {}) {
  if (!client) throw new Error('analyze() trenger en KI-klient (AD-2)');
  const { cvText, adText, tone = STANDARD_TONE } = input;
  if (client.type === 'mock') return analyzeMock({ cvText, adText, tone }, client);
  return analyzeClaude({ cvText, adText, tone }, client, tidsgrenseMs);
}
