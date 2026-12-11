// «Slett konto» under «Dine data» (FR-11, Flow 5). Dialog D3 først, så DELETE /api/konto.
// Etterpå går brukeren til «Logg inn», som viser M18. Knappene finnes bare når brukeren er logget inn.
// «Slett alle analyser» (6-1, FR-39): D2 med antallet, så DELETE /api/analyser. Kontoen blir værende, og M17 vises.
import { MELDINGER } from './messages.js';
import { bekreft } from './felles/dialog.js';
import { slettAlleAnalyser } from './felles/slett-alle.js';

const NETTVERKSFEIL = 'Noe gikk galt. Prøv igjen.';
const knapp = document.getElementById('slett-konto');
const slettAlleKnapp = document.getElementById('slett-alle');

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

slettAlleKnapp?.addEventListener('click', async () => {
  const status = document.getElementById('dine-data-status');
  status.className = '';
  status.textContent = '';
  try {
    const liste = await fetch('/api/analyser');
    if (liste.status === 401) {
      window.location.assign('/logg-inn');
      return;
    }
    const svar = await slettAlleAnalyser(slettAlleKnapp, (await liste.json()).length);
    if (svar === 'utlogget') window.location.assign('/logg-inn');
    if (svar !== 'slettet') return;
    status.className = 'note';
    status.textContent = MELDINGER.M17;
    slettAlleKnapp.focus();
  } catch (err) {
    visFeil(err instanceof TypeError ? NETTVERKSFEIL : err.message);
  }
});
