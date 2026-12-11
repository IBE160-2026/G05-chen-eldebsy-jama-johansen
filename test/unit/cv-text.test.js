// FR-12–FR-16 (story 3-1): tekst fra PDF og TXT i minnet, og avvisning av filer som ikke kan brukes.
// Filtypen avgjøres av innholdet, ikke av filnavnet eller MIME-typen (AD-11).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hentCvTekst, MAKS_FILSTORRELSE, MAKS_PDF_SIDER } from '../../lib/cv-text.js';
import { MELDINGER } from '../../lib/messages.js';
import { avtrykk } from '../../lib/testset.js';
import { pdfMedSider } from '../helpers/pdf.js';
import { analyze } from '../../lib/analyze.js';
import { createMockClient } from '../../lib/ai/mock-client.js';
import {
  TESTDATA_DIR, MOCK_DIR, FIXTURES_DIR, settMappe, lesSett, lesMockSvar,
} from '../helpers/testdata.js';

const SETT = [1, 2, 3, 4, 5];
const FR13 = 'Bare PDF og TXT støttes i denne versjonen.';
const FR16 = 'Fant ingen tekst i PDF-en. Prøv en PDF med tekst eller en TXT-fil.';

const lesFil = (nr, navn) => readFileSync(join(settMappe(nr), navn));
const fixture = (navn) => readFileSync(join(FIXTURES_DIR, navn));

function assertAvvist(svar, kode, melding) {
  assert.equal(svar.ok, false);
  assert.equal(svar.kode, kode);
  assert.equal(svar.melding, melding);
  assert.equal(svar.tekst, undefined, 'en avvist fil skal ikke gi tekst');
}

test('UX: meldingstekstene er ordrett som i EXPERIENCE.md', () => {
  assert.equal(MELDINGER.feilFiltype, FR13);
  assert.equal(MELDINGER.pdfUtenTekst, FR16);
  assert.equal(MELDINGER.M1, 'Filen er tom. Velg en CV-fil med innhold.');
  assert.equal(MELDINGER.M2, 'Filen er for stor. Grensen er 5 MB.');
});

for (const nr of SETT) {
  test(`FR-12: cv.txt og cv.pdf i sett ${nr} gir tekst med alle linjene i cv.txt`, async () => {
    const linjer = lesSett(nr).cv.split('\n').map((l) => l.trim()).filter(Boolean);
    const txt = await hentCvTekst(lesFil(nr, 'cv.txt'));
    assert.equal(txt.ok, true);
    for (const linje of linjer) assert.ok(txt.tekst.includes(linje), `cv.txt mangler: ${linje}`);

    // PDF-uttrekket kan dele ord og bytte rekkefølge (AD-5), så hver linje sjekkes uten mellomrom.
    const pdf = await hentCvTekst(lesFil(nr, 'cv.pdf'));
    assert.equal(pdf.ok, true);
    const pdfUtenMellomrom = pdf.tekst.replace(/\s/g, '');
    for (const linje of linjer) {
      const ord = linje.split(/\s+/);
      for (const o of ord) assert.ok(pdfUtenMellomrom.includes(o), `cv.pdf mangler «${o}» fra: ${linje}`);
    }
  });

  test(`FR-12: cv.pdf i sett ${nr} gir samme tegnavtrykk som cv.txt (AD-5)`, async () => {
    const pdf = await hentCvTekst(lesFil(nr, 'cv.pdf'));
    assert.equal(pdf.ok, true);
    assert.equal(avtrykk(pdf.tekst), avtrykk(lesSett(nr).cv));
  });

  test(`FR-12: tekst fra cv.pdf i sett ${nr} + annonsen gir mock-svaret for sett ${nr}`, async () => {
    const client = createMockClient({ testdataDir: TESTDATA_DIR, mockDir: MOCK_DIR });
    const pdf = await hentCvTekst(lesFil(nr, 'cv.pdf'));
    const svar = await analyze({ cvText: pdf.tekst, adText: lesSett(nr).annonse, tone: 'noytral' }, { client });
    const fasit = lesMockSvar(`sett-${nr}`);
    assert.equal(svar.eksempelsvar, false);
    assert.equal(svar.stillingstittel, fasit.stillingstittel);
    // Alle sitatene i mock-svaret står i PDF-teksten, så ingen blir fjernet av sitatsjekken (FR-25, 4-1).
    assert.deepEqual(svar.krav, fasit.krav.map((k) => ({ ...k, sitatIkkeBekreftet: false })));
  });
}

// En DOCX er en ZIP-fil. Byte 0x8F–0x9F etter en ASCII-byte er ikke gyldig UTF-8, som i ekte komprimert innhold.
const DOCX = Buffer.concat([
  Buffer.from('504b0304140006000800000021009f8e', 'hex'),
  Buffer.from('[Content_Types].xml'),
  Buffer.from('ad92cb4ec3301045f748fc43e42dc4ba', 'hex'),
]);
const PNG = Buffer.concat([
  Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'),
  Buffer.from('0000000100000001080600000001f15c', 'hex'),
]);

for (const [navn, innhold] of [['docx', DOCX], ['png', PNG]]) {
  // hentCvTekst får bare innholdet, ikke filnavnet. Endelsen .pdf og .txt testes gjennom ruten
  // (test/api/ny-analyse.test.js, code review E03 R6).
  test(`FR-13: en ${navn}-fil gir FR-13-teksten`, async () => {
    assertAvvist(await hentCvTekst(innhold), 'feil_filtype', FR13);
  });
}

test('FR-13: TXT i UTF-8 med æøå kommer ut uendret', async () => {
  const tekst = 'Ærlig, økonomi, Åse';
  const svar = await hentCvTekst(Buffer.from(tekst, 'utf8'));
  assert.equal(svar.ok, true);
  assert.equal(svar.tekst, tekst);
});

test('FR-13: BOM i starten av en UTF-8-fil fjernes', async () => {
  const svar = await hentCvTekst(Buffer.from('﻿Ærlig, økonomi, Åse', 'utf8'));
  assert.equal(svar.tekst, 'Ærlig, økonomi, Åse');
});

test('FR-13: samme TXT lagret som Latin-1 gir FR-13-teksten', async () => {
  assertAvvist(await hentCvTekst(Buffer.from('Ærlig, økonomi, Åse', 'latin1')), 'feil_filtype', FR13);
});

test('FR-14: en fil på 0 byte gir M1', async () => {
  assertAvvist(await hentCvTekst(Buffer.alloc(0)), 'tom_fil', MELDINGER.M1);
});

test('FR-14: en TXT med bare mellomrom og linjeskift gir M1', async () => {
  assertAvvist(await hentCvTekst(Buffer.from('  \n\t\r\n ')), 'tom_fil', MELDINGER.M1);
});

test('FR-15: grensen er 5 MB, og 5 MB + 1 byte gir M2', async () => {
  assert.equal(MAKS_FILSTORRELSE, 5 * 1024 * 1024);
  assertAvvist(await hentCvTekst(Buffer.alloc(MAKS_FILSTORRELSE + 1, 'a')), 'fil_for_stor', MELDINGER.M2);
});

test('FR-15: en TXT på nøyaktig 5 MB godtas', async () => {
  const svar = await hentCvTekst(Buffer.alloc(MAKS_FILSTORRELSE, 'a'));
  assert.equal(svar.ok, true);
  assert.equal(svar.tekst.length, MAKS_FILSTORRELSE);
});

test('FR-16: en PDF uten tekst (bilde.pdf) gir FR-16-teksten', async () => {
  assertAvvist(await hentCvTekst(fixture('bilde.pdf')), 'pdf_uten_tekst', FR16);
});

test('FR-16: en skadet PDF (skadet.pdf) gir FR-16-teksten og krasjer ikke', async () => {
  const innhold = fixture('skadet.pdf');
  assert.equal(innhold.subarray(0, 5).toString('latin1'), '%PDF-');
  assertAvvist(await hentCvTekst(innhold), 'pdf_uten_tekst', FR16);
});

test('FR-16: bare «%PDF-» gir FR-16-teksten', async () => {
  assertAvvist(await hentCvTekst(Buffer.from('%PDF-')), 'pdf_uten_tekst', FR16);
});

test('FR-12: hentCvTekst endrer ikke bufferen den får', async () => {
  const innhold = lesFil(1, 'cv.pdf');
  const kopi = Buffer.from(innhold);
  await hentCvTekst(innhold);
  assert.deepEqual(innhold, kopi);
});

test('AD-11: filnavn som multer leser som latin1, gjøres om til UTF-8 (story 3-2)', async () => {
  const { filnavnUtf8 } = await import('../../lib/cv-text.js');
  const sendt = 'CV Åse Ødegård.pdf';
  assert.equal(filnavnUtf8(Buffer.from(sendt, 'utf8').toString('latin1')), sendt);
  assert.equal(filnavnUtf8('cv.txt'), 'cv.txt');
  assert.equal(filnavnUtf8(undefined), '');
});

// S1 i docs/sikkerhet.md: en PDF med mange sider skal ikke låse serveren. Bare de første 15 000 tegnene brukes (FR-18),
// så lesingen stopper der, og høyst MAKS_PDF_SIDER sider leses.

test('S1: en PDF med 22 000 sider leses på under 3 s, og teksten er merket som avkortet', async () => {
  const pdf = pdfMedSider(22_000);
  assert.ok(pdf.length < MAKS_FILSTORRELSE);
  const start = performance.now();
  const svar = await hentCvTekst(pdf);
  const ms = performance.now() - start;
  assert.ok(ms < 3000, `tok ${Math.round(ms)} ms`);
  assert.equal(svar.ok, true);
  assert.equal(svar.avkortet, true);
  assert.ok(svar.tekst.split('\n').filter((l) => l.includes('Python')).length <= MAKS_PDF_SIDER);
});

test('S1: lesingen stopper når teksten er lengre enn 15 000 tegn (FR-18)', async () => {
  const svar = await hentCvTekst(pdfMedSider(MAKS_PDF_SIDER, 'A'.repeat(50), 10));
  assert.equal(svar.ok, true);
  assert.equal(svar.avkortet, true);
  const tegn = [...svar.tekst].length;
  assert.ok(tegn > 15_000 && tegn < 15_000 + 600, `${tegn} tegn`);
});

test('S1: en vanlig PDF (testsett 1) er ikke avkortet', async () => {
  const svar = await hentCvTekst(lesFil(1, 'cv.pdf'));
  assert.equal(svar.ok, true);
  assert.equal(svar.avkortet, false);
});
