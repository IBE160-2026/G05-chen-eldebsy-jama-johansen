// Claude-klienten (AD-2, AD-14, decisions.md punkt 4). Eneste fil som importerer @anthropic-ai/sdk.
// Lages bare i Claude-modus (AD-4). Ett kall per complete(): maxRetries 0, så bare analyze() prøver på nytt,
// og signalet fra analyze() avbryter kallet etter 60 s. Klienten logger aldri prompt, svar eller feil (NFR-3).
import Anthropic from '@anthropic-ai/sdk';
import { SVAR_SKJEMA } from './schema.js';

// Sperre mot kostnad (arkitekturen, «Sperrer mot kostnad og løkker»).
export const MAKS_TOKENS = 8000;

/**
 * `anthropic` kan gis av testene (en falsk SDK). Ellers lages SDK-klienten med nøkkelen fra konfig.
 * Haiku 5.5 bruker adaptiv tenking som standard, og effort styrer hvor mye (arkitekturen). Vi sender
 * ikke `thinking` eller `temperature`.
 */
export function createClaudeClient({ apiKey, model, effort, anthropic = new Anthropic({ apiKey, maxRetries: 0 }) }) {
  return {
    type: 'claude',
    modell: model,
    /** Gir `{ tekst, stopReason, tokensInn, tokensUt }`. Feil fra SDK-en går videre uendret. */
    async complete({ system, messages, signal }) {
      const svar = await anthropic.messages.create(
        {
          model,
          max_tokens: MAKS_TOKENS,
          system,
          messages,
          output_config: { effort, format: { type: 'json_schema', schema: SVAR_SKJEMA } },
        },
        { signal, maxRetries: 0 },
      );
      const tekst = svar.content.filter((blokk) => blokk.type === 'text').map((blokk) => blokk.text).join('');
      return {
        tekst,
        stopReason: svar.stop_reason,
        tokensInn: svar.usage?.input_tokens ?? null,
        tokensUt: svar.usage?.output_tokens ?? null,
      };
    },
  };
}
