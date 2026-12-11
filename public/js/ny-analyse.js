// «Ny analyse» (story 3-1, 3-2 og 3-3, FR-13–FR-22, M12).
// «Prøv med eksempel» henter annonsen fra testsett 1 og sender eksempel=sett-1 i stedet for en fil (UX-5).
// Nettleseren sjekker først, med de samme tekstene og grensene som serveren (lib/messages.js,
// lib/validate.js). Serveren sjekker alt på nytt, og filtypen avgjøres av innholdet der (AD-11).
// Skjemaet sendes med fetch, så annonsen og tonen står igjen ved feil (FR-19). Ved 401 går brukeren til «Logg inn».
// Story 4-2: mens analysen pågår, vises spinner og ventetekst, og feltene er låst (FR-30). Feiler KI-kallet,
// vises M6, M7 eller M8 øverst i skjemaet med «Prøv igjen», og alt brukeren fylte inn, står igjen (FR-29).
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
const egenFil = document.getElementById('egen-fil');
const eksempelCv = document.getElementById('eksempel-cv');
const eksempelFelt = eksempelCv.querySelector('input[name="eksempel"]');
const spinner = knapp.querySelector('.spinner');
const knappetekst = document.getElementById('analyser-tekst');
const venter = document.getElementById('venter');

// Feilkodene fra KI-kallet (arkitekturen, API). De får feilboksen med «Prøv igjen».
const KI_FEIL = new Set(['ki_feil', 'ki_tidsavbrudd', 'ki_ugyldig_svar']);

/** Er eksempelet valgt, sendes eksempel=sett-1 og ingen fil. Det deaktiverte feltet sendes ikke. */
const brukerEksempel = () => !eksempelFelt.disabled;

function visEksempel(cvNavn) {
  document.getElementById('eksempel-cv-navn').textContent = `Eksempel-CV: ${cvNavn}`;
  cv.value = '';
  cv.disabled = true;
  egenFil.hidden = true;
  eksempelFelt.disabled = false;
  eksempelCv.hidden = false;
  eksempelCv.focus();
}

function visEgenFil() {
  eksempelFelt.disabled = true;
  eksempelCv.hidden = true;
  cv.disabled = false;
  egenFil.hidden = false;
  cv.focus();
}

document.getElementById('prov-eksempel').addEventListener('click', async () => {
  nullstillFeil(form, feilboks);
  try {
    const res = await fetch('/api/eksempel');
    if (res.status === 401) {
      window.location.assign('/logg-inn'); // Sesjonen er borte (code review E03, A1).
      return;
    }
    if (!res.ok) throw new Error(String(res.status));
    const { annonse: tekst, cvNavn } = await res.json();
    annonse.value = tekst;
    oppdaterTeller();
    visEksempel(cvNavn);
  } catch {
    visFeilboks(feilboks, NETTVERKSFEIL);
  }
});

document.getElementById('bruk-egen-fil').addEventListener('click', () => {
  nullstillFeil(form, feilboks);
  visEgenFil();
});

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

/** Telleren teller som grensen, etter trim (EXPERIENCE.md, «Skjema på Ny analyse»). */
function oppdaterTeller() {
  teller.textContent = `${antallTegn(annonse.value).toLocaleString('nb-NO')} / 10 000 tegn (minst 100)`;
}

cv.addEventListener('change', () => {
  nullstillFeil(form, feilboks);
  const fil = cv.files[0];
  const melding = fil ? sjekkFil(fil) : null;
  if (melding) visFeltfeil(cv, melding);
});

annonse.addEventListener('input', oppdaterTeller);
oppdaterTeller();

/**
 * Låser skjemaet mens analysen pågår (FR-30). Annonsen blir readonly, så den kan leses. Knapper, filfelt
 * og radioknapper blir deaktivert. Bare elementene som var aktive, merkes og åpnes igjen etterpå,
 * så for eksempel filfeltet blir værende deaktivert når eksempel-CV-en er valgt.
 */
function lasSkjema(last) {
  form.setAttribute('aria-busy', String(last));
  annonse.readOnly = last;
  spinner.hidden = !last;
  knappetekst.textContent = last ? MELDINGER.analyserer : 'Analyser';
  venter.textContent = last ? MELDINGER.venting : '';
  const elementer = document.querySelectorAll('main button, #analyse-skjema input');
  for (const el of elementer) {
    if (last && !el.disabled) {
      el.disabled = true;
      el.dataset.last = '';
    } else if (!last && 'last' in el.dataset) {
      el.disabled = false;
      delete el.dataset.last;
    }
  }
}

/** Feilboksen øverst i skjemaet med meldingen og «Prøv igjen», som sender skjemaet på nytt (FR-29). */
function visKiFeil(melding) {
  // Første setning er overskriften (DESIGN.md, «Feilboks»). Ordlyden fra EXPERIENCE.md (M6–M8) er uendret.
  const [, overskrift, resten] = melding.match(/^(.+?[.!?])(?:\s+(.*))?$/s) ?? [null, melding, ''];
  const tekst = document.createElement('p');
  const fet = document.createElement('strong');
  fet.textContent = overskrift;
  tekst.append(fet);
  if (resten) tekst.append(` ${resten}`);
  const provIgjen = document.createElement('button');
  provIgjen.type = 'button';
  provIgjen.className = 'btn btn-secondary';
  provIgjen.textContent = MELDINGER.provIgjen;
  provIgjen.addEventListener('click', () => form.requestSubmit());
  feilboks.replaceChildren(tekst, provIgjen);
  feilboks.classList.add('alert');
  provIgjen.focus();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  nullstillFeil(form, feilboks);

  const feil = [];
  const filFeil = brukerEksempel() ? null : sjekkFil(cv.files[0]);
  if (filFeil) feil.push([cv, filFeil]);
  const annonseFeil = sjekkAnnonse(annonse.value);
  if (annonseFeil) feil.push([annonse, annonseFeil]);
  if (feil.length > 0) return visFeil(feil);

  // Skjemadataene hentes før feltene låses, fordi deaktiverte felt ikke sendes.
  const data = new FormData(form);
  lasSkjema(true);
  let svar;
  try {
    const res = await fetch('/api/analyser', { method: 'POST', body: data });
    svar = { status: res.status, body: await res.json().catch(() => ({})) };
  } catch {
    svar = { status: 0, body: {} };
  }

  if (svar.status === 201 && svar.body.id) {
    // Skjemaet står låst til neste side er lastet.
    window.location.assign(`/analyse/${encodeURIComponent(svar.body.id)}`);
    return;
  }
  if (svar.status === 401) {
    // Sesjonen er borte: til «Logg inn», som de andre sidene (EXPERIENCE.md, «Utløpt sesjon», code review E03 A1).
    window.location.assign('/logg-inn');
    return;
  }
  lasSkjema(false);
  const { kode, felt, melding } = svar.body.feil ?? {};
  if (KI_FEIL.has(kode)) return visKiFeil(melding);
  const element = felt && document.getElementById(felt);
  if (!element) return visFeilboks(feilboks, melding ?? NETTVERKSFEIL);
  // Nettleseren beholder ikke en avvist fil, så CV-feltet må velges på nytt (UX).
  if (felt === 'cv') cv.value = '';
  visFeil([[element, melding]]);
});
