// Tekst fra CV-filen, i minnet (FR-12–FR-16, AD-11).
//   hentCvTekst(buffer) → { ok: true, tekst } eller { ok: false, kode, melding }
// Filtypen avgjøres av innholdet: PDF begynner med «%PDF-», og TXT må være gyldig UTF-8. Filnavnet og
// MIME-typen avgjør ikke. Filen skrives aldri til disk, og verken filen eller teksten logges (NFR-3).
// Ruten POST /api/analyser (3-2) tar imot filen med multer memoryStorage og bruker MAKS_FILSTORRELSE.
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { MELDINGER } from './messages.js';

export const MAKS_FILSTORRELSE = 5 * 1024 * 1024;

const PDF_START = Buffer.from('%PDF-', 'latin1');

const avvis = (kode, melding) => ({ ok: false, kode, melding });
const TOM_FIL = () => avvis('tom_fil', MELDINGER.M1);
const FOR_STOR = () => avvis('fil_for_stor', MELDINGER.M2);
const FEIL_FILTYPE = () => avvis('feil_filtype', MELDINGER.feilFiltype);
const PDF_UTEN_TEKST = () => avvis('pdf_uten_tekst', MELDINGER.pdfUtenTekst);

/** Teksten fra alle sidene. Kaster når PDF-en ikke kan leses. */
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
    for (let nr = 1; nr <= dokument.numPages; nr += 1) {
      const side = await dokument.getPage(nr);
      const { items } = await side.getTextContent();
      sider.push(items.map((del) => (del.str ?? '') + (del.hasEOL ? '\n' : '')).join(''));
    }
    return sider.join('\n');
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
    let tekst;
    try {
      tekst = await lesPdf(buffer);
    } catch {
      // Skadet PDF: samme svar som en PDF uten tekst (FR-16). Feilen kan inneholde filinnhold, så den logges ikke.
      return PDF_UTEN_TEKST();
    }
    return tekst.trim() ? { ok: true, tekst } : PDF_UTEN_TEKST();
  }

  const tekst = lesUtf8(buffer);
  if (tekst === null) return FEIL_FILTYPE();
  return tekst.trim() ? { ok: true, tekst } : TOM_FIL();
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
