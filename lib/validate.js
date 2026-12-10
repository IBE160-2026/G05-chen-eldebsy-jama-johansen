// Inputregler som serveren sjekker (Consistency conventions, Validering).
// Reglene for CV og annonse (FR-12–FR-18) kommer i E03.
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
