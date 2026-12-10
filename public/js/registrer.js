// «Opprett konto» (FR-6, FR-7). Feil i et felt står under feltet, og fokus går dit.
// Finnes e-posten fra før, står FR-6-teksten over knappen, og passordfeltet tømmes.
import { postJson, nullstillFeil, visFeilboks, visFeltfeil } from './felles/skjema.js';

const form = document.getElementById('registrer-skjema');
const felt = { epost: document.getElementById('epost'), passord: document.getElementById('passord') };
const feilboks = document.getElementById('skjemafeil');
const knapp = form.querySelector('button[type="submit"]');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  nullstillFeil(form, feilboks);
  knapp.disabled = true;
  const svar = await postJson('/api/registrer', { epost: felt.epost.value, passord: felt.passord.value });
  knapp.disabled = false;

  if (svar.ok) {
    window.location.assign('/ny-analyse');
    return;
  }
  if (svar.feil.felt && felt[svar.feil.felt]) {
    visFeltfeil(felt[svar.feil.felt], svar.feil.melding);
    return;
  }
  felt.passord.value = '';
  visFeilboks(feilboks, svar.feil.melding);
});
