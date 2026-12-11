// Inputregler som serveren sjekker (Consistency conventions, Validering).
// Filen sjekkes i lib/cv-text.js (3-1). Annonsen og lengden på CV-en sjekkes her (3-2).
import { MELDINGER } from './messages.js';

export const MIN_PASSORD = 8;

// Enkel sjekk: ett @, noe før, og et domene med punktum, uten mellomrom. Appen sender ingen e-post (FR-6).
const EPOST = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Normaliserer e-posten slik den lagres og telles: uten mellomrom rundt og med små bokstaver. */
export function normaliserEpost(epost) {
  return typeof epost === 'string' ? epost.trim().toLowerCase() : '';
}

/** Gir null når e-post og passord er gyldige, ellers feilen for det første feltet med feil (FR-6). */
export function validerKonto({ epost, passord }) {
  if (!EPOST.test(normaliserEpost(epost))) {
    return { kode: 'epost_ugyldig', melding: MELDINGER.M9, felt: 'epost' };
  }
  if (typeof passord !== 'string' || [...passord].length < MIN_PASSORD) {
    return { kode: 'passord_for_kort', melding: MELDINGER.M10, felt: 'passord' };
  }
  return null;
}

// Annonsen: 100–10 000 tegn (FR-17). CV-en kuttes etter 15 000 tegn (FR-18). Tegn telles som
// Unicode-tegn, ikke byte, og mellomrom rundt annonsen telles ikke.
export const MIN_ANNONSE = 100;
export const MAKS_ANNONSE = 10_000;
export const MAKS_CV_TEGN = 15_000;

const antallTegn = (tekst) => [...tekst].length;

/**
 * Annonsen slik den telles og lagres: LF som linjeskift og uten mellomrom rundt. Nettleseren sender
 * linjeskift i tekstfeltet som CRLF, men teller dem som ett tegn (code review E03, R1).
 */
export function normaliserAnnonse(annonse) {
  return typeof annonse === 'string' ? annonse.replace(/\r\n?/g, '\n').trim() : '';
}

/** Gir null når annonsen er gyldig, ellers feilen for feltet «annonse» (FR-17, M12). */
export function validerAnnonse(annonse) {
  const tekst = normaliserAnnonse(annonse);
  if (tekst === '') return { kode: 'annonse_mangler', melding: MELDINGER.M12annonse, felt: 'annonse' };
  const n = antallTegn(tekst);
  if (n < MIN_ANNONSE) return { kode: 'annonse_for_kort', melding: MELDINGER.M3, felt: 'annonse' };
  if (n > MAKS_ANNONSE) return { kode: 'annonse_for_lang', melding: MELDINGER.M4, felt: 'annonse' };
  return null;
}

/** De første 15 000 tegnene av CV-en, og om den ble kuttet (FR-18, M5). */
export function avkortCv(tekst) {
  const tegn = [...tekst];
  if (tegn.length <= MAKS_CV_TEGN) return { tekst, avkortet: false };
  return { tekst: tegn.slice(0, MAKS_CV_TEGN).join(''), avkortet: true };
}
