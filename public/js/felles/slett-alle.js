// «Slett alle analyser» med dialog D2 (story 6-1, FR-39, UX-4). Brukes i analysehistorikken og i «Dine data» på
// personvernsiden, så koden ikke kopieres. Kontoen blir værende. Ingenting lagres i nettleseren.
import { MELDINGER } from '../messages.js';
import { bekreft } from './dialog.js';

/**
 * Viser D2 med antallet analyser og sletter alle når brukeren bekrefter.
 * Gir 'slettet', 'avbrutt' eller 'utlogget'. Kaster en Error med meldingen fra API-et ved andre feil.
 * @param {HTMLElement} knapp knappen som åpnet dialogen. Fokus går dit igjen ved avbryt.
 * @param {number} antall antallet analyser brukeren har, til teksten i D2
 */
export async function slettAlleAnalyser(knapp, antall) {
  const d2 = { ...MELDINGER.D2, tekst: MELDINGER.D2.tekst.replace('{antall}', String(antall)) };
  if (!(await bekreft(d2, knapp))) return 'avbrutt';

  const res = await fetch('/api/analyser', { method: 'DELETE' });
  if (res.status === 204) return 'slettet';
  if (res.status === 401) return 'utlogget';
  const body = await res.json().catch(() => ({}));
  throw new Error(body.feil?.melding ?? 'Noe gikk galt. Prøv igjen.');
}
