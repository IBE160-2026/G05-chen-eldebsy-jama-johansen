// «Slett konto» under «Dine data» (FR-11, Flow 5). Dialog D3 først, så DELETE /api/konto.
// Etterpå går brukeren til «Logg inn», som viser M18. Knappene finnes bare når brukeren er logget inn.
// «Slett alle analyser» (6-1, FR-39): D2 med antallet, så DELETE /api/analyser. Kontoen blir værende, og M17 vises.
// Knappen vises bare når brukeren har minst én analyse, og skjules igjen etter M17 (A1, code review 6-1 og 7-1).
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
    // Uten antallet åpnes ikke D2 (R1, code review 6-1 og 7-1).
    if (!liste.ok) {
      const body = await liste.json().catch(() => ({}));
      visFeil(body.feil?.melding ?? NETTVERKSFEIL);
      return;
    }
    // Er analysene slettet i en annen fane, åpnes ikke D2 med 0, og knappen skjules (G5, gjennomgang av rettelsene).
    const antall = (await liste.json()).length;
    if (antall === 0) {
      slettAlleKnapp.hidden = true;
      knapp.focus();
      return;
    }
    const svar = await slettAlleAnalyser(slettAlleKnapp, antall);
    if (svar === 'utlogget') window.location.assign('/logg-inn');
    if (svar !== 'slettet') return;
    // En feil fra et tidligere forsøk står ikke ved M17 (G4, gjennomgang av rettelsene).
    document.getElementById('dine-data-feil')?.remove();
    status.className = 'note';
    status.textContent = MELDINGER.M17;
    // Knappen skjules, så fokus går til «Slett konto», neste knapp i boksen.
    slettAlleKnapp.hidden = true;
    knapp.focus();
  } catch (err) {
    visFeil(err instanceof TypeError ? NETTVERKSFEIL : err.message);
  }
});

/** Viser «Slett alle analyser» når brukeren har minst én analyse. Feiler hentingen, forblir knappen skjult. */
async function visSlettAlle() {
  if (!slettAlleKnapp) return;
  const liste = await fetch('/api/analyser');
  if (!liste.ok) return;
  slettAlleKnapp.hidden = (await liste.json()).length === 0;
}

visSlettAlle().catch(() => {});
