// «Logg inn» (FR-8). Ved feil står meldingen i feilboksen, passordfeltet tømmes og e-posten står igjen.
import { postJson, nullstillFeil, visFeilboks } from './felles/skjema.js';

const form = document.getElementById('logg-inn-skjema');
const epost = document.getElementById('epost');
const passord = document.getElementById('passord');
const feilboks = document.getElementById('skjemafeil');
const knapp = form.querySelector('button[type="submit"]');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  nullstillFeil(form, feilboks);
  knapp.disabled = true;
  const svar = await postJson('/api/logg-inn', { epost: epost.value, passord: passord.value });
  knapp.disabled = false;

  if (svar.ok) {
    window.location.assign('/ny-analyse');
    return;
  }
  passord.value = '';
  visFeilboks(feilboks, svar.feil.melding);
  passord.focus();
});
