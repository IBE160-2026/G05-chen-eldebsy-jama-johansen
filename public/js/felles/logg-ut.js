// Knappen «Logg ut» i toppmenyen (FR-9). Serveren sletter sesjonsraden og cookien.
const knapp = document.getElementById('logg-ut');

knapp?.addEventListener('click', async () => {
  knapp.disabled = true;
  try {
    await fetch('/api/logg-ut', { method: 'POST' });
  } finally {
    // Også ved 401 er brukeren logget ut, så vi går til «Logg inn» uansett.
    window.location.assign('/logg-inn');
  }
});
