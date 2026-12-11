// FR-28, FR-29, NFR-3, NFR-13, NFR-18 og OKR-3 (story 4-2): POST /api/analyser i Claude-modus med stubber.
// Ingen nøkkel og ikke nett (NFR-17). Tidsavbruddet (M7) testes med falske tidtakere i analyze-claude.test.js,
// og her testes at ruten gjør feilen om til riktig svar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startApp } from '../helpers/start-app.js';
import { ROOT } from '../helpers/testdata.js';
import { createStubClient, klientsvar, svarFraMock } from '../helpers/stub-klient.js';
import { MELDINGER } from '../../lib/messages.js';
import { KiFeil, KiTidsavbrudd, KiUgyldigSvar } from '../../lib/analyze.js';
import { PROMPT } from '../../lib/ai/prompt.js';
import { kiFeilSvar } from '../../lib/routes/analyser.js';

const SETT_1 = join(ROOT, 'testdata', 'sett-1-utvikler');
const CV_TXT = readFileSync(join(SETT_1, 'cv.txt'), 'utf8');
const ANNONSE = readFileSync(join(SETT_1, 'annonse.txt'), 'utf8');
const GYLDIG = klientsvar(svarFraMock('sett-1'), { tokensInn: 5100, tokensUt: 1700 });
const FEIL_STRUKTUR = klientsvar({ stillingstittel: 'X' });

/** Linjene i CV-en som er lange nok til å kjennes igjen i en logg. */
const CV_LINJER = CV_TXT.split('\n').map((l) => l.trim()).filter((l) => l.length >= 12);

const CLAUDE_ENV = { ANTHROPIC_API_KEY: 'sk-ant-falsk-nokkel-for-test' };

async function oppsett(t, svar) {
  const aiClient = createStubClient(svar);
  const app = await startApp({ env: CLAUDE_ENV, aiClient });
  t.after(() => app.close());
  const cookie = await app.registrer();
  return { app, aiClient, cookie };
}

function send(app, cookie, { annonse = ANNONSE, tone } = {}) {
  const form = new FormData();
  form.append('cv', new Blob([CV_TXT]), 'cv.txt');
  form.append('annonse', annonse);
  if (tone) form.append('tone', tone);
  return fetch(`${app.url}/api/analyser`, { method: 'POST', headers: { Cookie: cookie, Origin: app.url }, body: form });
}

const antallAnalyser = (app) => app.db.prepare('SELECT COUNT(*) AS n FROM analyser').get().n;

function ingenCvILoggen(app) {
  const logg = app.logLines.join('\n');
  for (const linje of CV_LINJER) assert.ok(!logg.includes(linje), `CV-linjen «${linje}» står i loggen`);
}

test('OKR-3 og NFR-18: et gyldig svar lagres med modell, promptversjon, svartid og tokens', async (t) => {
  const { app, aiClient, cookie } = await oppsett(t, [GYLDIG]);
  const res = await send(app, cookie, { tone: 'personlig' });
  assert.equal(res.status, 201);
  const { id } = await res.json();
  assert.equal(aiClient.kall.length, 1);

  const rad = app.db.prepare(
    'SELECT modell, prompt_versjon, svartid_ms, tokens_inn, tokens_ut, match_score, tone, eksempelsvar FROM analyser WHERE id = ?',
  ).get(id);
  assert.equal(rad.modell, 'claude-haiku-5-5');
  assert.equal(rad.prompt_versjon, PROMPT.versjon);
  assert.equal(rad.tokens_inn, 5100);
  assert.equal(rad.tokens_ut, 1700);
  assert.ok(Number.isInteger(rad.svartid_ms));
  assert.equal(rad.match_score, 69);
  assert.equal(rad.tone, 'personlig');
  assert.equal(rad.eksempelsvar, 0);

  const analyse = await (await app.get(`/api/analyser/${id}`, { cookie })).json();
  assert.equal(analyse.krav.length, 8);
  assert.equal(analyse.brevforslag.length, 6);
  ingenCvILoggen(app);
});

test('FR-28: feil struktur to ganger gir 502 ki_ugyldig_svar med M8, 2 kall og ingen lagret analyse', async (t) => {
  const { app, aiClient, cookie } = await oppsett(t, [FEIL_STRUKTUR, FEIL_STRUKTUR]);
  const res = await send(app, cookie);
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { feil: { kode: 'ki_ugyldig_svar', melding: MELDINGER.M8 } });
  assert.equal(aiClient.kall.length, 2);
  assert.equal(antallAnalyser(app), 0);
  ingenCvILoggen(app);
  // Loggen sier hvorfor og hvor mange tokens som ble brukt, uten innhold (R2 og R3, code review E04).
  const kiLinje = app.logLines.map((l) => JSON.parse(l)).find((l) => l.feilkode === 'ki_ugyldig_svar');
  assert.deepEqual(
    { arsak: kiLinje.arsak, tokensInn: kiLinje.tokensInn, tokensUt: kiLinje.tokensUt },
    { arsak: 'skjema', tokensInn: 2000, tokensUt: 1000 },
  );
});

test('FR-29 og NFR-13: autentiseringsfeil gir 502 ki_feil med M6, 1 kall, ingen analyse og ikke mock-svaret', async (t) => {
  // Meldingen fra «Anthropic» inneholder CV-tekst. Den skal aldri i loggen (NFR-3).
  const feil = Object.assign(new Error(`invalid x-api-key: ${CV_LINJER.join(' ')}`), { status: 401, type: 'authentication_error' });
  const { app, aiClient, cookie } = await oppsett(t, [feil]);
  const res = await send(app, cookie);
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { feil: { kode: 'ki_feil', melding: MELDINGER.M6 } });
  assert.equal(aiClient.kall.length, 1);
  assert.equal(antallAnalyser(app), 0);
  ingenCvILoggen(app);
  assert.ok(!app.logLines.join('\n').includes('invalid x-api-key'), 'feilmeldingen fra Anthropic logges ikke');

  // Loggen sier hva slags feil det var: type og HTTP-status (AD-12).
  const kiLinje = app.logLines.map((l) => JSON.parse(l)).find((l) => l.type);
  assert.deepEqual(
    { feilkode: kiLinje.feilkode, type: kiLinje.type, httpStatus: kiLinje.httpStatus },
    { feilkode: 'ki_feil', type: 'authentication_error', httpStatus: 401 },
  );
});

test('FR-29: ruten gir 504 ki_tidsavbrudd med M7, 502 ki_feil med M6 og 502 ki_ugyldig_svar med M8', () => {
  assert.deepEqual(kiFeilSvar(new KiTidsavbrudd()), { status: 504, kode: 'ki_tidsavbrudd', melding: MELDINGER.M7 });
  assert.deepEqual(kiFeilSvar(new KiFeil()), { status: 502, kode: 'ki_feil', melding: MELDINGER.M6 });
  assert.deepEqual(kiFeilSvar(new KiUgyldigSvar()), { status: 502, kode: 'ki_ugyldig_svar', melding: MELDINGER.M8 });
  assert.equal(kiFeilSvar(new Error('annen feil')), null);
});

test('M6, M7 og M8 står ordrett som i EXPERIENCE.md', () => {
  assert.equal(MELDINGER.M6, 'Analysen kunne ikke gjøres nå. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen om litt.');
  assert.equal(MELDINGER.M7, 'Analysen tok for lang tid. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen.');
  assert.equal(MELDINGER.M8, 'Svaret fra KI-en kunne ikke leses. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen.');
  assert.equal(MELDINGER.venting, 'Analyserer … dette kan ta opptil 30 sekunder');
});

test('FR-20: avvist annonse gir ingen KI-kall i Claude-modus heller', async (t) => {
  const { app, aiClient, cookie } = await oppsett(t, [GYLDIG]);
  const res = await send(app, cookie, { annonse: 'for kort' });
  assert.equal(res.status, 400);
  assert.equal(aiClient.kall.length, 0);
});
