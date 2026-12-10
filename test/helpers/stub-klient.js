// Stubber for Claude-klienten (arkitekturen, «Mock i tester», NFR-17). De har samme form som
// lib/ai/claude-client.js: { type: 'claude', modell, complete({ system, messages, signal }) }.
// Ingen nøkkel og ikke nett. Brukes av node-testene og, med KI_KLIENT=stub og NODE_ENV=test, av server.js
// for Playwright (story 4-2, FR-29, FR-30).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MOCK_DIR = new URL('../../mock-svar/', import.meta.url);

/**
 * Et gyldig KI-svar i formen fra lib/ai/schema.js, laget av et mock-svar. Mock-svarene har `nr` og
 * brevforslag per tone. KI-svaret har ingen `nr` og bare brevforslagene i den valgte tonen.
 */
export function svarFraMock(navn = 'sett-1', tone = 'noytral') {
  const mock = JSON.parse(readFileSync(fileURLToPath(new URL(`${navn}.json`, MOCK_DIR)), 'utf8'));
  return {
    stillingstittel: mock.stillingstittel,
    krav: mock.krav.map(({ nr, ...krav }) => krav),
    brevforslag: (mock.brevforslag[tone] ?? mock.brevforslag.noytral).map(({ nr, ...forslag }) => forslag),
  };
}

/** Et svar fra klienten med tekst og tokens, slik claude-client.js gir det. */
export function klientsvar(data, { stopReason = 'end_turn', tokensInn = 1000, tokensUt = 500 } = {}) {
  return { tekst: typeof data === 'string' ? data : JSON.stringify(data), stopReason, tokensInn, tokensUt };
}

/**
 * Stub som svarer med elementene i `svar`, ett per kall. Et element kan være et klientsvar,
 * en feil (kastes) eller en funksjon som får forespørselen. Alle kall lagres i `kall`.
 */
export function createStubClient(svar, { modell = 'claude-haiku-5-5' } = {}) {
  const kall = [];
  return {
    type: 'claude',
    modell,
    kall,
    async complete(foresporsel) {
      kall.push(foresporsel);
      const neste = svar[Math.min(kall.length, svar.length) - 1];
      if (neste instanceof Error) throw neste;
      if (typeof neste === 'function') return neste(foresporsel);
      return neste;
    },
  };
}

/**
 * Treg stub for Playwright: svarer med sett 1 etter `forsinkelseMs`, eller kaster en KI-feil når
 * annonsen inneholder «stub-ki-feil». Respekterer signalet, slik SDK-en gjør.
 */
export function createTregStubClient({ forsinkelseMs = 1500 } = {}) {
  return createStubClient([
    ({ messages, signal }) => new Promise((resolve, reject) => {
      const tid = setTimeout(() => {
        if (messages[0].content.includes('stub-ki-feil')) reject(new Error('stub: KI-feil'));
        else resolve(klientsvar(svarFraMock('sett-1')));
      }, forsinkelseMs);
      signal?.addEventListener('abort', () => {
        clearTimeout(tid);
        reject(new Error('avbrutt'));
      });
    }),
  ], { modell: 'stub' });
}
