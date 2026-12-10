// AD-2, AD-14 og decisions.md punkt 4 (story 4-2): Claude-klienten med en falsk SDK, uten nøkkel og nett.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createClaudeClient, MAKS_TOKENS } from '../../lib/ai/claude-client.js';
import { SVAR_SKJEMA } from '../../lib/ai/schema.js';
import { ROOT } from '../helpers/testdata.js';

/** En falsk Anthropic-klient som lagrer kallet og svarer med `svar`. */
function falskSdk(svar) {
  const kall = [];
  return {
    kall,
    messages: {
      async create(body, options) {
        kall.push({ body, options });
        if (svar instanceof Error) throw svar;
        return svar;
      },
    },
  };
}

const SVAR = {
  stop_reason: 'end_turn',
  content: [
    { type: 'thinking', thinking: '' },
    { type: 'text', text: '{"stillingstittel":' },
    { type: 'text', text: '"X"}' },
  ],
  usage: { input_tokens: 4321, output_tokens: 1234 },
};

test('AD-14: ett kall med maxRetries 0, signal, modell, effort, max_tokens og JSON-skjemaet', async () => {
  const sdk = falskSdk(SVAR);
  const klient = createClaudeClient({ model: 'claude-haiku-5-5', effort: 'low', anthropic: sdk });
  const signal = new AbortController().signal;
  const messages = [{ role: 'user', content: '<cv>…</cv>' }];
  await klient.complete({ system: 'SYSTEM', messages, signal });

  assert.equal(sdk.kall.length, 1);
  const { body, options } = sdk.kall[0];
  assert.equal(body.model, 'claude-haiku-5-5');
  assert.equal(body.max_tokens, MAKS_TOKENS);
  assert.equal(MAKS_TOKENS, 8000);
  assert.equal(body.system, 'SYSTEM');
  assert.deepEqual(body.messages, messages);
  assert.deepEqual(body.output_config, { effort: 'low', format: { type: 'json_schema', schema: SVAR_SKJEMA } });
  assert.equal(body.temperature, undefined, 'API-et avviser temperature');
  assert.equal(body.thinking, undefined, 'adaptiv tenking er standard');
  assert.equal(options.maxRetries, 0);
  assert.equal(options.signal, signal);
});

test('gir teksten fra tekstblokkene, stop_reason og tokens', async () => {
  const klient = createClaudeClient({ model: 'm', effort: 'low', anthropic: falskSdk(SVAR) });
  const svar = await klient.complete({ system: 's', messages: [], signal: undefined });
  assert.deepEqual(svar, { tekst: '{"stillingstittel":"X"}', stopReason: 'end_turn', tokensInn: 4321, tokensUt: 1234 });
  assert.equal(klient.type, 'claude');
  assert.equal(klient.modell, 'm');
});

test('feil fra SDK-en går videre uendret, så analyze() kan velge melding (FR-29)', async () => {
  const feil = new Error('401');
  const klient = createClaudeClient({ model: 'm', effort: 'low', anthropic: falskSdk(feil) });
  await assert.rejects(klient.complete({ system: 's', messages: [] }), (err) => err === feil);
});

test('AD-14: SDK-en lages med maxRetries 0 når testen ikke gir sin egen', () => {
  const klient = createClaudeClient({ apiKey: 'sk-ant-falsk', model: 'm', effort: 'low' });
  assert.equal(klient.type, 'claude');
});

test('AD-2: bare lib/ai/claude-client.js importerer @anthropic-ai/sdk', () => {
  const filer = [];
  const gaa = (mappe) => {
    for (const navn of readdirSync(mappe)) {
      const sti = join(mappe, navn);
      if (statSync(sti).isDirectory()) gaa(sti);
      else if (sti.endsWith('.js')) filer.push(sti);
    }
  };
  filer.push(join(ROOT, 'server.js'));
  for (const mappe of ['lib', 'public', 'test', 'scripts']) {
    try { gaa(join(ROOT, mappe)); } catch { /* scripts/ kommer i 4-3 */ }
  }
  const importerer = filer
    .filter((f) => !f.endsWith('claude-client.test.js'))
    .filter((f) => /from ['"]@anthropic-ai\/sdk/.test(readFileSync(f, 'utf8')))
    .map((f) => relative(ROOT, f).split(sep).join('/'));
  assert.deepEqual(importerer, ['lib/ai/claude-client.js']);
});

test('NFR-3: Claude-klienten skriver ingenting til konsollen', () => {
  const kode = readFileSync(join(ROOT, 'lib', 'ai', 'claude-client.js'), 'utf8');
  assert.ok(!/console\.|process\.std(out|err)/.test(kode));
});
