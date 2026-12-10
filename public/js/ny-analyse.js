// «Ny analyse» (story 3-1 og 3-2, FR-13–FR-20, M12).
// Nettleseren sjekker først, med de samme tekstene og grensene som serveren (lib/messages.js,
// lib/validate.js). Serveren sjekker alt på nytt, og filtypen avgjøres av innholdet der (AD-11).
// Skjemaet sendes med fetch, så annonsen og tonen står igjen ved feil (FR-19).
import { MELDINGER } from './messages.js';
import { nullstillFeil, visFeltfeil, visFeilboks } from './felles/skjema.js';

// Samme grenser som lib/cv-text.js og lib/validate.js.
const MAKS_FILSTORRELSE = 5 * 1024 * 1024;
const MIN_ANNONSE = 100;
const MAKS_ANNONSE = 10_000;
const NETTVERKSFEIL = 'Noe gikk galt. Prøv igjen.';

const form = document.getElementById('analyse-skjema');
const cv = document.getElementById('cv');
const annonse = document.getElementById('annonse');
const teller = document.getElementById('annonse-teller');
const feilboks = document.getElementById('skjemafeil');
const knapp = form.querySelector('button[type="submit"]');

const antallTegn = (tekst) => [...tekst.trim()].length;

/** Meldingen for filen, eller null når nettleseren ikke ser noe galt. */
function sjekkFil(fil) {
  if (!fil) return MELDINGER.M12cv;
  if (fil.size === 0) return MELDINGER.M1;
  if (fil.size > MAKS_FILSTORRELSE) return MELDINGER.M2;
  return null;
}

function sjekkAnnonse(tekst) {
  const n = antallTegn(tekst);
  if (n === 0) return MELDINGER.M12annonse;
  if (n < MIN_ANNONSE) return MELDINGER.M3;
  if (n > MAKS_ANNONSE) return MELDINGER.M4;
  return null;
}

/** Viser feilene i skjemaets rekkefølge, og fokus går til det første feltet med feil (FR-19). */
function visFeil(feil) {
  for (const [felt, melding] of feil) visFeltfeil(felt, melding);
  feil[0][0].focus();
}

function oppdaterTeller() {
  teller.textContent = `${[...annonse.value].length.toLocaleString('nb-NO')} / 10 000 tegn`;
}

cv.addEventListener('change', () => {
  nullstillFeil(form, feilboks);
  const fil = cv.files[0];
  const melding = fil ? sjekkFil(fil) : null;
  if (melding) visFeltfeil(cv, melding);
});

annonse.addEventListener('input', oppdaterTeller);
oppdaterTeller();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  nullstillFeil(form, feilboks);

  const feil = [];
  const filFeil = sjekkFil(cv.files[0]);
  if (filFeil) feil.push([cv, filFeil]);
  const annonseFeil = sjekkAnnonse(annonse.value);
  if (annonseFeil) feil.push([annonse, annonseFeil]);
  if (feil.length > 0) return visFeil(feil);

  knapp.disabled = true;
  let svar;
  try {
    const res = await fetch('/api/analyser', { method: 'POST', body: new FormData(form) });
    svar = { status: res.status, body: await res.json().catch(() => ({})) };
  } catch {
    svar = { status: 0, body: {} };
  }
  knapp.disabled = false;

  if (svar.status === 201 && svar.body.id) {
    window.location.assign(`/analyse/${encodeURIComponent(svar.body.id)}`);
    return;
  }
  const { felt, melding } = svar.body.feil ?? {};
  const element = felt && document.getElementById(felt);
  if (!element) return visFeilboks(feilboks, melding ?? NETTVERKSFEIL);
  // Nettleseren beholder ikke en avvist fil, så CV-feltet må velges på nytt (UX).
  if (felt === 'cv') cv.value = '';
  visFeil([[element, melding]]);
});
