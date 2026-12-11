// POST /api/analyser (story 3-2, FR-10, FR-13–FR-20, M12, AD-11).
// En spion på KI-klienten viser om analyze() ble kalt (FR-20). Ingen nøkkel og ikke nett (NFR-17).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { startApp } from '../helpers/start-app.js';
import { ROOT } from '../helpers/testdata.js';
import { createMockClient } from '../../lib/ai/mock-client.js';
import { MELDINGER } from '../../lib/messages.js';
import { MAKS_PDF_SIDER } from '../../lib/cv-text.js';
import { pdfMedSider } from '../helpers/pdf.js';

const SETT_1 = join(ROOT, 'testdata', 'sett-1-utvikler');
const CV_TXT = readFileSync(join(SETT_1, 'cv.txt'));
const CV_PDF = readFileSync(join(SETT_1, 'cv.pdf'));
const ANNONSE = readFileSync(join(SETT_1, 'annonse.txt'), 'utf8');
const BILDE_PDF = readFileSync(join(ROOT, 'test', 'fixtures', 'bilde.pdf'));
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

/** Mock-klienten med en teller på hvert kall og CV-teksten den fikk. */
function spionKlient() {
  const klient = createMockClient({ testdataDir: join(ROOT, 'testdata'), mockDir: join(ROOT, 'mock-svar') });
  const spion = { kall: [] };
  return {
    spion,
    aiClient: {
      ...klient,
      hentSvar(input) {
        spion.kall.push(input);
        return klient.hentSvar(input);
      },
    },
  };
}

async function oppsett(t) {
  const { spion, aiClient } = spionKlient();
  const app = await startApp({ aiClient });
  t.after(() => app.close());
  const cookie = await app.registrer();
  return { app, spion, cookie };
}

/** Sender skjemaet som multipart/form-data, slik nettleseren gjør. */
function send(app, { cv, cvNavn = 'cv.txt', annonse, tone } = {}, { cookie, origin = app.url } = {}) {
  const form = new FormData();
  if (cv !== undefined) form.append('cv', new Blob([cv]), cvNavn);
  if (annonse !== undefined) form.append('annonse', annonse);
  if (tone !== undefined) form.append('tone', tone);
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (origin) headers.Origin = origin;
  return fetch(`${app.url}/api/analyser`, { method: 'POST', headers, body: form });
}

const antallAnalyser = (app) => app.db.prepare('SELECT COUNT(*) AS n FROM analyser').get().n;

test('FR-10: POST /api/analyser uten cookie gir 401, og fra en annen origin 403', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  assert.equal((await send(app, { cv: CV_TXT, annonse: ANNONSE })).status, 401);
  assert.equal((await send(app, { cv: CV_TXT, annonse: ANNONSE }, { cookie, origin: 'http://ond.eksempel' })).status, 403);
  assert.equal(spion.kall.length, 0);
});

test('Rute: gyldig CV og annonse fra sett 1 gir 201 { id }, og analysen finnes for brukeren', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const res = await send(app, { cv: CV_TXT, annonse: ANNONSE }, { cookie });
  assert.equal(res.status, 201);
  const { id } = await res.json();
  assert.match(id, /^[A-Za-z0-9_-]{22}$/);
  assert.equal(spion.kall.length, 1);

  const analyse = await (await app.get(`/api/analyser/${id}`, { cookie })).json();
  assert.equal(analyse.stillingstittel, 'Sommerutvikler – web');
  assert.equal(analyse.tone, 'noytral');
  assert.equal(analyse.krav.length, 8);
  assert.deepEqual(analyse.merknader, { eksempelsvar: false, cvAvkortet: false });
  const rad = app.db.prepare('SELECT kilde, cv_tekst FROM analyser WHERE id = ?').get(id);
  assert.equal(rad.kilde, 'bruker');
  assert.ok(!String(rad.cv_tekst).includes('Sara'), 'CV-teksten er lagret kryptert (NFR-1)');
});

test('Rute: tonen fra skjemaet brukes og lagres', async (t) => {
  const { app, cookie } = await oppsett(t);
  const { id } = await (await send(app, { cv: CV_TXT, annonse: ANNONSE, tone: 'formell' }, { cookie })).json();
  assert.equal((await (await app.get(`/api/analyser/${id}`, { cookie })).json()).tone, 'formell');
});

test('FR-17: annonse på 99 tegn gir M3 og 10 001 tegn gir M4, 100 og 10 000 godtas', async (t) => {
  const { app, cookie } = await oppsett(t);
  const kort = await send(app, { cv: CV_TXT, annonse: 'a'.repeat(99) }, { cookie });
  assert.equal(kort.status, 400);
  assert.deepEqual((await kort.json()).feil, { kode: 'annonse_for_kort', melding: MELDINGER.M3, felt: 'annonse' });

  const lang = await send(app, { cv: CV_TXT, annonse: 'a'.repeat(10_001) }, { cookie });
  assert.equal(lang.status, 400);
  assert.deepEqual((await lang.json()).feil, { kode: 'annonse_for_lang', melding: MELDINGER.M4, felt: 'annonse' });

  assert.equal((await send(app, { cv: CV_TXT, annonse: 'a'.repeat(100) }, { cookie })).status, 201);
  assert.equal((await send(app, { cv: CV_TXT, annonse: 'a'.repeat(10_000) }, { cookie })).status, 201);
});

// Code review E03, R1: nettleseren sender linjeskift som CRLF. Annonsen sendes med CRLF her, så testen ikke
// er avhengig av hva fetch gjør. 10 000 tegn med LF skal godtas og analyseres med LF.
test('FR-17: annonse på 10 000 tegn med linjeskift godtas selv om den sendes med CRLF, og analyseres med LF', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const medLf = `${'a'.repeat(99)}\n`.repeat(99) + 'a'.repeat(100); // 10 000 tegn, 99 linjeskift
  const annonse = medLf.replaceAll('\n', '\r\n'); // 10 099 tegn med CRLF
  const res = await send(app, { cv: CV_TXT, annonse }, { cookie });
  assert.equal(res.status, 201);
  assert.equal(spion.kall[0].adText, medLf);
});

// Code review E03, R4: multers feltgrense er i byte. 10 000 tegn med 4 byte hver skal godtas, og et felt
// over grensen (200 kB) skal gi M4 ved annonsen uten KI-kall.
test('FR-17: annonse på 10 000 emoji (40 kB) godtas, og over 200 kB gir M4 uten KI-kall', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  assert.equal((await send(app, { cv: CV_TXT, annonse: '😀'.repeat(10_000) }, { cookie })).status, 201);
  assert.equal(spion.kall.length, 1);

  const forStor = await send(app, { cv: CV_TXT, annonse: 'a'.repeat(200 * 1024 + 1) }, { cookie });
  assert.equal(forStor.status, 400);
  assert.deepEqual((await forStor.json()).feil, { kode: 'annonse_for_lang', melding: MELDINGER.M4, felt: 'annonse' });
  assert.equal(spion.kall.length, 1, 'analyze() ble ikke kalt for den for store annonsen (FR-20)');
});

test('FR-18: CV på 15 001 tegn gir 15 000 tegn til analysen og cvAvkortet: true', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const res = await send(app, { cv: Buffer.from('a'.repeat(15_001)), annonse: ANNONSE }, { cookie });
  assert.equal(res.status, 201);
  assert.equal(spion.kall[0].cvText.length, 15_000);
  const { id } = await res.json();
  const analyse = await (await app.get(`/api/analyser/${id}`, { cookie })).json();
  assert.equal(analyse.merknader.cvAvkortet, true);
});

test('S1: en PDF med flere sider enn MAKS_PDF_SIDER gir cvAvkortet: true, selv om teksten er kort (FR-18, M5)', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const res = await send(app, { cv: pdfMedSider(MAKS_PDF_SIDER + 10), annonse: ANNONSE }, { cookie });
  assert.equal(res.status, 201);
  assert.ok(spion.kall[0].cvText.length < 15_000);
  const { id } = await res.json();
  const analyse = await (await app.get(`/api/analyser/${id}`, { cookie })).json();
  assert.equal(analyse.merknader.cvAvkortet, true);
});

test('M12: manglende CV eller annonse gir 400 med feltet', async (t) => {
  const { app, cookie } = await oppsett(t);
  const utenCv = await send(app, { annonse: ANNONSE }, { cookie });
  assert.equal(utenCv.status, 400);
  assert.deepEqual((await utenCv.json()).feil, { kode: 'cv_mangler', melding: MELDINGER.M12cv, felt: 'cv' });

  const utenAnnonse = await send(app, { cv: CV_TXT }, { cookie });
  assert.equal(utenAnnonse.status, 400);
  assert.deepEqual((await utenAnnonse.json()).feil, { kode: 'annonse_mangler', melding: MELDINGER.M12annonse, felt: 'annonse' });
});

test('FR-15: 5 MB + 1 byte gir 413 og M2', async (t) => {
  const { app, cookie } = await oppsett(t);
  const res = await send(app, { cv: Buffer.alloc(5 * 1024 * 1024 + 1, 'a'), annonse: ANNONSE }, { cookie });
  assert.equal(res.status, 413);
  assert.deepEqual((await res.json()).feil, { kode: 'fil_for_stor', melding: MELDINGER.M2, felt: 'cv' });
});

test('FR-20: ingen avvisning kaller analyze() eller lagrer noe (FR-13–FR-17, M12)', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const tilfeller = [
    ['FR-13 feil filtype', { cv: PNG, cvNavn: 'cv.pdf', annonse: ANNONSE }, 400, 'feil_filtype'],
    ['FR-14 tom fil', { cv: Buffer.alloc(0), annonse: ANNONSE }, 400, 'tom_fil'],
    ['FR-15 for stor fil', { cv: Buffer.alloc(5 * 1024 * 1024 + 1, 'a'), annonse: ANNONSE }, 413, 'fil_for_stor'],
    ['FR-16 PDF uten tekst', { cv: BILDE_PDF, cvNavn: 'bilde.pdf', annonse: ANNONSE }, 400, 'pdf_uten_tekst'],
    ['FR-17 for kort', { cv: CV_TXT, annonse: 'a'.repeat(99) }, 400, 'annonse_for_kort'],
    ['FR-17 for lang', { cv: CV_TXT, annonse: 'a'.repeat(10_001) }, 400, 'annonse_for_lang'],
    ['M12 uten CV', { annonse: ANNONSE }, 400, 'cv_mangler'],
    ['M12 uten annonse', { cv: CV_TXT }, 400, 'annonse_mangler'],
  ];
  for (const [navn, input, status, kode] of tilfeller) {
    const res = await send(app, input, { cookie });
    assert.equal(res.status, status, navn);
    assert.equal((await res.json()).feil.kode, kode, navn);
  }
  assert.equal(spion.kall.length, 0, 'analyze() ble kalt');
  assert.equal(antallAnalyser(app), 0);
});

// Code review E03, R6: endelsen avgjør ikke filtypen (AD-11). En DOCX er en ZIP med byte som ikke er gyldig UTF-8.
test('FR-13: DOCX og PNG med endelsen .pdf eller .txt gir FR-13-teksten ved CV-feltet uten KI-kall', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const DOCX = Buffer.concat([
    Buffer.from('504b0304140006000800000021009f8e', 'hex'),
    Buffer.from('[Content_Types].xml'),
    Buffer.from('ad92cb4ec3301045f748fc43e42dc4ba', 'hex'),
  ]);
  for (const [innhold, cvNavn] of [[DOCX, 'cv.pdf'], [DOCX, 'cv.txt'], [PNG, 'cv.pdf'], [PNG, 'cv.txt']]) {
    const res = await send(app, { cv: innhold, cvNavn, annonse: ANNONSE }, { cookie });
    assert.equal(res.status, 400, cvNavn);
    assert.deepEqual((await res.json()).feil, { kode: 'feil_filtype', melding: MELDINGER.feilFiltype, felt: 'cv' }, cvNavn);
  }
  assert.equal(spion.kall.length, 0);
});

test('AD-11: cv.pdf fra sett 1 sendt som «CV Åse Ødegård.pdf» gir 201 og samme analyse som med vanlig navn', async (t) => {
  const { app, cookie } = await oppsett(t);
  const hent = async (cvNavn) => {
    const res = await send(app, { cv: CV_PDF, cvNavn, annonse: ANNONSE }, { cookie });
    assert.equal(res.status, 201, cvNavn);
    const { id } = await res.json();
    const { krav, brevforslag, stillingstittel, merknader } = await (await app.get(`/api/analyser/${id}`, { cookie })).json();
    return { krav, brevforslag, stillingstittel, merknader };
  };
  const vanlig = await hent('cv.pdf');
  assert.deepEqual(await hent('CV Åse Ødegård.pdf'), vanlig);
  assert.equal(vanlig.merknader.eksempelsvar, false, 'cv.pdf kjennes igjen som sett 1');
});

test('NFR-3: verken CV-teksten eller annonsen havner i loggen', async (t) => {
  const { app, cookie } = await oppsett(t);
  await send(app, { cv: CV_TXT, annonse: ANNONSE }, { cookie });
  await send(app, { cv: CV_TXT, annonse: 'Hemmelig kort annonse' }, { cookie });
  const logg = app.logLines.join('\n');
  for (const ord of ['Sara', 'Nguyen', 'Sommerutvikler', 'Hemmelig']) assert.ok(!logg.includes(ord), ord);
});

// Story 3-3: «Prøv med eksempel» og tone (FR-21, FR-22, UX-5).

test('FR-21: GET /api/eksempel gir annonsen og navnet på CV-en fra sett 1, og krever innlogging', async (t) => {
  const { app, cookie } = await oppsett(t);
  assert.equal((await app.get('/api/eksempel')).status, 401);
  const res = await app.get('/api/eksempel', { cookie });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { annonse: ANNONSE, cvNavn: 'Sara Nguyen Lie (testsett 1)' });
});

/** Sender skjemaet med eksempel=sett-1 i stedet for en fil. */
function sendEksempel(app, { eksempel = 'sett-1', annonse = ANNONSE, tone, cv } = {}, { cookie } = {}) {
  const form = new FormData();
  form.append('eksempel', eksempel);
  if (cv !== undefined) form.append('cv', new Blob([cv]), 'cv.txt');
  if (annonse !== undefined) form.append('annonse', annonse);
  if (tone !== undefined) form.append('tone', tone);
  return fetch(`${app.url}/api/analyser`, { method: 'POST', headers: { Cookie: cookie, Origin: app.url }, body: form });
}

test('FR-21: eksempel=sett-1 uten fil gir 201 og en ny analyse av sett 1', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const res = await sendEksempel(app, {}, { cookie });
  assert.equal(res.status, 201);
  const { id } = await res.json();
  const analyse = await (await app.get(`/api/analyser/${id}`, { cookie })).json();
  assert.equal(analyse.stillingstittel, 'Sommerutvikler – web');
  assert.equal(analyse.merknader.eksempelsvar, false, 'CV-en fra sett 1 kjennes igjen');
  assert.equal(spion.kall[0].cvText, CV_TXT.toString('utf8'));
});

test('FR-21: et annet eksempel enn sett-1, eller både eksempel og fil, avvises uten KI-kall', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  for (const input of [{ eksempel: 'sett-2' }, { eksempel: '../../etc/passwd' }, { cv: CV_TXT }]) {
    const res = await sendEksempel(app, input, { cookie });
    assert.equal(res.status, 400, JSON.stringify(input));
    assert.equal((await res.json()).feil.kode, 'ugyldig_foresporsel');
  }
  assert.equal(spion.kall.length, 0);
});

test('FR-22: tone=sint gir 400 med feltet «tone», og analyze() kalles ikke', async (t) => {
  const { app, spion, cookie } = await oppsett(t);
  const res = await send(app, { cv: CV_TXT, annonse: ANNONSE, tone: 'sint' }, { cookie });
  assert.equal(res.status, 400);
  assert.deepEqual((await res.json()).feil, { kode: 'ugyldig_tone', melding: MELDINGER.ugyldigTone, felt: 'tone' });
  assert.equal(spion.kall.length, 0);
  assert.equal(antallAnalyser(app), 0);
});

test('FR-22: uten tone brukes nøytral, og alle tre tonene godtas', async (t) => {
  const { app, cookie } = await oppsett(t);
  for (const tone of [undefined, 'formell', 'noytral', 'personlig']) {
    const res = await sendEksempel(app, { tone }, { cookie });
    assert.equal(res.status, 201, String(tone));
    const { id } = await res.json();
    assert.equal((await (await app.get(`/api/analyser/${id}`, { cookie })).json()).tone, tone ?? 'noytral');
  }
});
