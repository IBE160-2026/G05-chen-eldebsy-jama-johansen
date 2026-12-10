// Systemprompten og meldingene til Claude (AD-10, NFR-10, NFR-18).
// Prompten ligger i prompts/gap-analyse.md med `versjon:` i frontmatter, og versjonen lagres på analysen.
// CV og annonse sendes bare inne i <cv> og <annonse>, og taggene fjernes fra input først,
// så teksten ikke kan lukke taggen og late som den er en instruksjon.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const PROMPT_FIL = fileURLToPath(new URL('../../prompts/gap-analyse.md', import.meta.url));

// Visningsnavnet på tonen i prompten (FR-22).
const TONE_NAVN = Object.freeze({ formell: 'formell', noytral: 'nøytral', personlig: 'personlig' });

/** Deler promptfila i versjon og systemprompt. Kaster hvis versjonen mangler. */
export function lesPrompt(tekst) {
  const treff = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(tekst);
  const versjon = treff && /^versjon:\s*(\d+)\s*$/m.exec(treff[1]);
  if (!versjon) throw new Error('prompts/gap-analyse.md mangler «versjon:» i frontmatter (AD-10)');
  return Object.freeze({ versjon: versjon[1], system: treff[2].trim() });
}

/** Leses én gang ved oppstart. */
export const PROMPT = lesPrompt(readFileSync(PROMPT_FIL, 'utf8'));

// <cv>, </cv>, <annonse> og </annonse> med store eller små bokstaver, mellomrom og attributter.
const TAGG = /<\s*\/?\s*(?:cv|annonse)\b[^>]*>/gi;

/** Fjerner taggene til de er borte, så «<</cv>/cv>» ikke blir til «</cv>» (NFR-10). */
export function fjernTagger(tekst) {
  let forrige;
  let naa = String(tekst);
  do {
    forrige = naa;
    naa = naa.replace(TAGG, '');
  } while (naa !== forrige);
  return naa;
}

/** Systemprompten og brukermeldingen. Tonen står utenfor taggene, fordi den kommer fra appen. */
export function byggMeldinger({ cvText, adText, tone }) {
  const innhold = [
    `Tone for brevforslagene: ${TONE_NAVN[tone] ?? TONE_NAVN.noytral}`,
    '',
    '<annonse>',
    fjernTagger(adText).trim(),
    '</annonse>',
    '',
    '<cv>',
    fjernTagger(cvText).trim(),
    '</cv>',
  ].join('\n');
  return { system: PROMPT.system, messages: [{ role: 'user', content: innhold }] };
}
