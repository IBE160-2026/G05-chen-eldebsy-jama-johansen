// FR-28, FR-29, NFR-13, NFR-18, OKR-3 og AD-14 (story 4-2): analyze() i Claude-modus med stubber.
// Ingen nøkkel og ikke nett (NFR-17). Tidsavbruddet testes med falske tidtakere.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyze, KiFeil, KiTidsavbrudd, KiUgyldigSvar, KI_TIDSGRENSE_MS,
} from '../../lib/analyze.js';
import { PROMPT } from '../../lib/ai/prompt.js';
import { createStubClient, klientsvar, svarFraMock } from '../helpers/stub-klient.js';
import { lesSett } from '../helpers/testdata.js';

const { cv, annonse } = lesSett(1);
const input = { cvText: cv, adText: annonse, tone: 'noytral' };
const GYLDIG = klientsvar(svarFraMock('sett-1'), { tokensInn: 1000, tokensUt: 400 });
const FEIL_STRUKTUR = klientsvar({ krav: 'ikke en liste' }, { tokensInn: 900, tokensUt: 50 });

test('et gyldig svar gir analysen med sitatsjekk, score, nr og telemetri (OKR-3, NFR-18)', async () => {
  const client = createStubClient([GYLDIG]);
  const svar = await analyze(input, { client });

  assert.equal(client.kall.length, 1);
  assert.equal(svar.eksempelsvar, false);
  assert.equal(svar.matchScore, 69);
  assert.equal(svar.stillingstittel, 'Sommerutvikler – web');
  assert.equal(svar.tone, 'noytral');
  assert.deepEqual(svar.krav.map((k) => k.nr), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(svar.krav.every((k) => k.sitatIkkeBekreftet === false));
  assert.deepEqual(svar.brevforslag.map((b) => b.nr), [1, 2, 3, 4, 5, 6]);
  assert.equal(svar.modell, 'claude-haiku-5-5');
  assert.equal(svar.promptVersjon, PROMPT.versjon);
  assert.equal(svar.tokensInn, 1000);
  assert.equal(svar.tokensUt, 400);
  assert.ok(Number.isInteger(svar.svartidMs) && svar.svartidMs >= 0);

  // Prompten er systemprompten fra fila, og CV-en står i taggen (NFR-10).
  const { system, messages, signal } = client.kall[0];
  assert.equal(system, PROMPT.system);
  assert.ok(messages[0].content.includes('<cv>'));
  assert.ok(signal instanceof AbortSignal);
});

test('tonen fra skjemaet står i prompten og på analysen', async () => {
  const client = createStubClient([GYLDIG]);
  const svar = await analyze({ ...input, tone: 'formell' }, { client });
  assert.equal(svar.tone, 'formell');
  assert.match(client.kall[0].messages[0].content, /Tone for brevforslagene: formell/);
});

test('FR-25 gjelder også Claude-svar: et oppdiktet sitat blir fjernet og statusen går ned', async () => {
  const data = svarFraMock('sett-1');
  data.krav[0].sitat = 'Master i informatikk fra NTNU';
  const svar = await analyze(input, { client: createStubClient([klientsvar(data)]) });
  assert.equal(svar.krav[0].status, 'delvis');
  assert.equal(svar.krav[0].sitat, null);
  assert.equal(svar.krav[0].sitatIkkeBekreftet, true);
  assert.equal(svar.matchScore, 63);
});

test('FR-28: feil struktur to ganger gir 2 kall og KiUgyldigSvar (M8)', async () => {
  const client = createStubClient([FEIL_STRUKTUR, FEIL_STRUKTUR, GYLDIG]);
  await assert.rejects(analyze(input, { client }), KiUgyldigSvar);
  assert.equal(client.kall.length, 2);
});

test('R2 og R3 (code review E04): M8 sier hvorfor svaret ble avvist og hvor mange tokens som ble brukt', async () => {
  const tilfeller = [
    [[FEIL_STRUKTUR, FEIL_STRUKTUR], 'skjema', 1800, 100],
    [[FEIL_STRUKTUR, klientsvar('Her er analysen din: …', { tokensInn: 800, tokensUt: 20 })], 'json', 1700, 70],
    [[FEIL_STRUKTUR, klientsvar(svarFraMock('sett-1'), { stopReason: 'max_tokens', tokensInn: 1000, tokensUt: 8000 })],
      'max_tokens', 1900, 8050],
  ];
  for (const [svar, arsak, inn, ut] of tilfeller) {
    await assert.rejects(analyze(input, { client: createStubClient(svar) }), (err) => {
      assert.ok(err instanceof KiUgyldigSvar);
      assert.deepEqual({ arsak: err.arsak, tokensInn: err.tokensInn, tokensUt: err.tokensUt }, { arsak, tokensInn: inn, tokensUt: ut });
      return true;
    });
  }
});

test('R3 (code review E04): en KI-feil i det nye forsøket tar med tokens fra det første kallet', async () => {
  const feil = Object.assign(new Error('overloaded'), { status: 529, type: 'overloaded_error' });
  await assert.rejects(analyze(input, { client: createStubClient([FEIL_STRUKTUR, feil]) }), (err) => {
    assert.ok(err instanceof KiFeil);
    assert.deepEqual({ tokensInn: err.tokensInn, tokensUt: err.tokensUt }, { tokensInn: 900, tokensUt: 50 });
    return true;
  });
});

test('FR-28: feil struktur først og gyldig svar etterpå gir analysen etter 2 kall, med tokens fra begge', async () => {
  const client = createStubClient([FEIL_STRUKTUR, GYLDIG]);
  const svar = await analyze(input, { client });
  assert.equal(client.kall.length, 2);
  assert.equal(svar.matchScore, 69);
  assert.equal(svar.tokensInn, 1900);
  assert.equal(svar.tokensUt, 450);
});

test('FR-28: tekst som ikke er JSON regnes som feil struktur', async () => {
  const client = createStubClient([klientsvar('Her er analysen din: …'), klientsvar('{"krav": [')]);
  await assert.rejects(analyze(input, { client }), KiUgyldigSvar);
  assert.equal(client.kall.length, 2);
});

test('FR-28: stop_reason max_tokens går til det nye forsøket', async () => {
  const avkortet = klientsvar(svarFraMock('sett-1'), { stopReason: 'max_tokens' });
  const client = createStubClient([avkortet, GYLDIG]);
  const svar = await analyze(input, { client });
  assert.equal(client.kall.length, 2);
  assert.equal(svar.matchScore, 69);
});

test('FR-29: autentiseringsfeil gir 1 kall og KiFeil (M6), med type og HTTP-status men uten meldingen', async () => {
  const feil = Object.assign(new Error(`invalid x-api-key ${cv.slice(0, 40)}`), { status: 401, type: 'authentication_error' });
  const client = createStubClient([feil, GYLDIG]);
  await assert.rejects(analyze(input, { client }), (err) => {
    assert.ok(err instanceof KiFeil);
    assert.equal(err.kode, 'ki_feil');
    assert.equal(err.type, 'authentication_error');
    assert.equal(err.httpStatus, 401);
    assert.ok(!err.message.includes(cv.slice(0, 40)), 'meldingen fra Anthropic følger ikke med (NFR-3)');
    return true;
  });
  assert.equal(client.kall.length, 1);
});

test('FR-29: beløpsgrense og manglende nett gir 1 kall og KiFeil', async () => {
  for (const feil of [
    Object.assign(new Error('credit balance'), { status: 400, type: 'invalid_request_error' }),
    Object.assign(new Error('rate'), { status: 429, type: 'rate_limit_error' }),
    Object.assign(new Error('fetch failed'), { name: 'APIConnectionError' }),
  ]) {
    const client = createStubClient([feil, GYLDIG]);
    await assert.rejects(analyze(input, { client }), KiFeil);
    assert.equal(client.kall.length, 1);
  }
});

test('stop_reason refusal gir KiFeil (M6) uten nytt forsøk', async () => {
  const client = createStubClient([klientsvar('', { stopReason: 'refusal' }), GYLDIG]);
  await assert.rejects(analyze(input, { client }), KiFeil);
  assert.equal(client.kall.length, 1);
});

test('FR-29 og AD-14: et kall som tar over 60 s, blir avbrutt og gir KiTidsavbrudd (M7) uten nytt forsøk', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  assert.equal(KI_TIDSGRENSE_MS, 60_000);
  let kalt;
  const startet = new Promise((resolve) => { kalt = resolve; });
  let signalet;
  // Stubben svarer aldri av seg selv og overser signalet, så bare tidsgrensen i analyze() stopper den.
  const client = createStubClient([({ signal }) => { signalet = signal; kalt(); return new Promise(() => {}); }, GYLDIG]);

  const resultat = analyze(input, { client });
  await startet;
  t.mock.timers.tick(59_999);
  assert.equal(signalet.aborted, false);
  t.mock.timers.tick(1);
  await assert.rejects(resultat, (err) => err instanceof KiTidsavbrudd && err.kode === 'ki_tidsavbrudd');
  assert.equal(signalet.aborted, true, 'signalet går videre til SDK-en, som avbryter forespørselen');
  assert.equal(client.kall.length, 1);
});

test('FR-29 (A1, code review E04): 60 s gjelder hele analysen, så det nye forsøket får bare tiden som er igjen', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  let andreStartet;
  const andre = new Promise((resolve) => { andreStartet = resolve; });
  let andreSignal;
  const client = createStubClient([
    // Første kall bruker 40 s og har feil struktur.
    () => new Promise((resolve) => { setTimeout(() => resolve(FEIL_STRUKTUR), 40_000); }),
    // Det nye forsøket svarer aldri av seg selv.
    ({ signal }) => { andreSignal = signal; andreStartet(); return new Promise(() => {}); },
  ]);

  const resultat = analyze(input, { client });
  t.mock.timers.tick(40_000);
  await andre;
  t.mock.timers.tick(19_999);
  assert.equal(andreSignal.aborted, false);
  t.mock.timers.tick(1);
  // setImmediate er ikke falsk, så testen venter ikke for alltid hvis grensen gjelder per kall.
  const utfall = await Promise.race([
    resultat.then(() => 'svar', (err) => err),
    new Promise((resolve) => { setImmediate(() => resolve('venter fortsatt')); }),
  ]);
  assert.ok(utfall instanceof KiTidsavbrudd, `ventet KiTidsavbrudd, fikk ${utfall}`);
  assert.equal(andreSignal.aborted, true, 'det nye forsøket avbrytes 60 s etter at analysen startet');
  assert.equal(client.kall.length, 2);
});

test('FR-29 (A1, gjennomgang av rettelsene): er fristen brukt opp av første kall, blir det ikke noe nytt forsøk', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const client = createStubClient([
    // Første kall bruker nøyaktig 60 s og har feil struktur. Tidtakeren for kallet er ennå ikke gått.
    () => { t.mock.timers.setTime(Date.now() + KI_TIDSGRENSE_MS); return FEIL_STRUKTUR; },
    GYLDIG,
  ]);
  await assert.rejects(analyze(input, { client }), (err) => {
    assert.ok(err instanceof KiTidsavbrudd, 'tidsavbrudd, ikke feil struktur eller et svar');
    assert.deepEqual({ tokensInn: err.tokensInn, tokensUt: err.tokensUt }, { tokensInn: 900, tokensUt: 50 });
    return true;
  });
  assert.equal(client.kall.length, 1);
});

test('AD-14: tidtakeren stoppes når svaret kommer, så ingenting avbrytes etterpå', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let signalet;
  const client = createStubClient([({ signal }) => { signalet = signal; return GYLDIG; }]);
  await analyze(input, { client });
  t.mock.timers.tick(KI_TIDSGRENSE_MS * 2);
  assert.equal(signalet.aborted, false);
});

test('NFR-13: en KI-feil i Claude-modus gir aldri mock-svaret eller eksempelsvaret', async () => {
  const client = createStubClient([new Error('nede')]);
  client.hentSvar = () => assert.fail('mock-svaret skal aldri hentes i Claude-modus');
  await assert.rejects(analyze(input, { client }), KiFeil);
});

test('en klient uten complete() blir avvist', async () => {
  await assert.rejects(analyze(input, { client: { type: 'claude' } }), /complete/);
});
