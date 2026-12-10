// «Slett konto» under «Dine data» (FR-11, Flow 5). Dialog D3 først, så DELETE /api/konto.
// Etterpå går brukeren til «Logg inn», som viser M18. Knappen finnes bare når brukeren er logget inn.
import { MELDINGER } from './messages.js';
import { bekreft } from './felles/dialog.js';

const NETTVERKSFEIL = 'Noe gikk galt. Prøv igjen.';
const knapp = document.getElementById('slett-konto');

function visFeil(tekst) {
  let boks = document.getElementById('dine-data-feil');
  if (!boks) {
    boks = document.createElement('div');
    boks.id = 'dine-data-feil';
    boks.setAttribute('role', 'alert');
    knapp.closest('.dinedata').append(boks);
  }
  boks.className = 'alert';
  boks.textContent = tekst;
}

knapp?.addEventListener('click', async () => {
  if (!(await bekreft(MELDINGER.D3, knapp))) return;

  knapp.disabled = true;
  try {
    const res = await fetch('/api/konto', { method: 'DELETE' });
    if (res.status === 204) {
      window.location.assign('/logg-inn?slettet=1');
      return;
    }
    if (res.status === 401) {
      window.location.assign('/logg-inn');
      return;
    }
    const body = await res.json().catch(() => ({}));
    visFeil(body.feil?.melding ?? NETTVERKSFEIL);
  } catch {
    visFeil(NETTVERKSFEIL);
  }
  knapp.disabled = false;
  knapp.focus();
});
