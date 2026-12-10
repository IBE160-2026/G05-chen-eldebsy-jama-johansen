// «Ny analyse», del 1 «CV-en din» (story 3-1, FR-14, FR-15).
// Nettleseren sjekker bare tom fil og størrelse, med de samme tekstene som serveren (lib/messages.js).
// Filtypen avgjøres av innholdet på serveren (AD-11). Innsendingen kommer i story 3-2.
import { MELDINGER } from './messages.js';
import { nullstillFeil, visFeltfeil } from './felles/skjema.js';

// Samme grense som MAKS_FILSTORRELSE i lib/cv-text.js og multer i ruten (AD-11).
const MAKS_FILSTORRELSE = 5 * 1024 * 1024;

const form = document.getElementById('analyse-skjema');
const cv = document.getElementById('cv');

/** Meldingen for filen, eller null når nettleseren ikke ser noe galt. */
function sjekkFil(fil) {
  if (!fil) return null;
  if (fil.size === 0) return MELDINGER.M1;
  if (fil.size > MAKS_FILSTORRELSE) return MELDINGER.M2;
  return null;
}

cv.addEventListener('change', () => {
  nullstillFeil(form);
  const melding = sjekkFil(cv.files[0]);
  if (melding) visFeltfeil(cv, melding);
});
