// Tekst fra CV-filen, i minnet (FR-12–FR-16, AD-11).
//   hentCvTekst(buffer) → { ok: true, tekst, avkortet } eller { ok: false, kode, melding }
// Filtypen avgjøres av innholdet: PDF begynner med «%PDF-», og TXT må være gyldig UTF-8. Filnavnet og
// MIME-typen avgjør ikke. Filen skrives aldri til disk, og verken filen eller teksten logges (NFR-3).
// Ruten POST /api/analyser (3-2) tar imot filen med multer memoryStorage og bruker MAKS_FILSTORRELSE.
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { MELDINGER } from './messages.js';
import { MAKS_CV_TEGN } from './validate.js';

export const MAKS_FILSTORRELSE = 5 * 1024 * 1024;

// En PDF med tusenvis av sider låste serveren i mange sekunder (S1 i docs/sikkerhet.md). Bare de første
// 15 000 tegnene brukes (FR-18), så lesingen stopper når teksten er lengre enn det, og etter høyst 50 sider.
export const MAKS_PDF_SIDER = 50;

const PDF_START = Buffer.from('%PDF-', 'latin1');

const avvis = (kode, melding) => ({ ok: false, kode, melding });
const TOM_FIL = () => avvis('tom_fil', MELDINGER.M1);
const FOR_STOR = () => avvis('fil_for_stor', MELDINGER.M2);
const FEIL_FILTYPE = () => avvis('feil_filtype', MELDINGER.feilFiltype);
const PDF_UTEN_TEKST = () => avvis('pdf_uten_tekst', MELDINGER.pdfUtenTekst);

/**
 * Teksten fra sidene, til den er lengre enn 15 000 tegn eller MAKS_PDF_SIDER sider er lest. `avkortet` er true
 * når noe ble stående ulest. Kaster når PDF-en ikke kan leses.
 */
async function lesPdf(buffer) {
  // pdfjs kan overta bufferen den får, så den får en kopi. Ingen eval, ingen nettverk, ingen logging.
  const oppgave = getDocument({
    data: new Uint8Array(buffer),
    isEvalSupported: false,
    useSystemFonts: false,
    disableFontFace: true,
    verbosity: 0,
  });
  try {
    const dokument = await oppgave.promise;
    const sider = [];
    let tegn = 0;
    const antall = Math.min(dokument.numPages, MAKS_PDF_SIDER);
    for (let nr = 1; nr <= antall && tegn <= MAKS_CV_TEGN; nr += 1) {
      const side = await dokument.getPage(nr);
      const { items } = await side.getTextContent();
      const tekst = items.map((del) => (del.str ?? '') + (del.hasEOL ? '\n' : '')).join('');
      sider.push(tekst);
      tegn += [...tekst].length + 1;
    }
    const ulest = sider.length < dokument.numPages;
    return { tekst: sider.join('\n'), avkortet: ulest };
  } finally {
    await oppgave.destroy();
  }
}

/** UTF-8 uten BOM, eller null når innholdet ikke er gyldig UTF-8. */
function lesUtf8(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(buffer);
  } catch {
    return null;
  }
}

export async function hentCvTekst(buffer) {
  if (!buffer || buffer.length === 0) return TOM_FIL();
  if (buffer.length > MAKS_FILSTORRELSE) return FOR_STOR();

  if (buffer.subarray(0, PDF_START.length).equals(PDF_START)) {
    let pdf;
    try {
      pdf = await lesPdf(buffer);
    } catch {
      // Skadet PDF: samme svar som en PDF uten tekst (FR-16). Feilen kan inneholde filinnhold, så den logges ikke.
      return PDF_UTEN_TEKST();
    }
    return pdf.tekst.trim() ? { ok: true, tekst: pdf.tekst, avkortet: pdf.avkortet } : PDF_UTEN_TEKST();
  }

  const tekst = lesUtf8(buffer);
  if (tekst === null) return FEIL_FILTYPE();
  return tekst.trim() ? { ok: true, tekst, avkortet: false } : TOM_FIL();
}

/**
 * Filnavnet som UTF-8. multer (busboy) leser navnet i multipart som latin1, så «Åse» blir «Ã\x85se».
 * Navnet vises, lagres og logges ikke, fordi det kan inneholde brukerens navn (AD-11, NFR-3).
 */
export function filnavnUtf8(navn) {
  if (typeof navn !== 'string') return '';
  const utf8 = Buffer.from(navn, 'latin1').toString('utf8');
  // Var navnet ikke gyldig UTF-8 tolket som latin1, beholdes det som det er.
  return utf8.includes('\uFFFD') ? navn : utf8;
}
