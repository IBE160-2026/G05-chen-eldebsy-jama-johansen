// Analysehistorikken /historikk (story 6-1): egne analyser nyeste først, åpne, slett én (D1) og slett alle (D2)
// (FR-36–FR-39, EXPERIENCE.md «Analysehistorikk» og Flow 5). Lista kommer fra GET /api/analyser, som bare gir
// brukerens egne (NFR-7). All tekst settes med textContent, aldri som HTML.
import { MELDINGER } from './messages.js';
import { bekreft } from './felles/dialog.js';
import { slettAlleAnalyser } from './felles/slett-alle.js';

const NETTVERKSFEIL = 'Noe gikk galt. Prøv igjen.';
const $ = (id) => document.getElementById(id);

function el(tag, { klasse, tekst } = {}, ...barn) {
  const node = document.createElement(tag);
  if (klasse) node.className = klasse;
  if (tekst !== undefined) node.textContent = tekst;
  node.append(...barn);
  return node;
}

/** Tekst bare for skjermlesere. */
const skjult = (tekst) => el('span', { klasse: 'sr-only', tekst });

/** «10.12.2026» i norsk tid. */
function dato(iso) {
  const [dag, maned, ar] = new Intl.DateTimeFormat('nb-NO', {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Oslo',
  }).formatToParts(new Date(iso)).filter((d) => d.type !== 'literal').map((d) => d.value);
  return `${dag}.${maned}.${ar}`;
}

function visFeil(tekst) {
  const boks = $('lastefeil');
  boks.className = tekst ? 'alert' : '';
  boks.textContent = tekst;
}

/** Tømmer statusregionen før en ny handling, så gammel M16 eller M17 ikke står ved en ny feil, og så samme
 * tekst blir lest opp på nytt neste gang (R4, code review 6-1 og 7-1). */
function tomStatus() {
  const status = $('slettestatus');
  status.className = '';
  status.textContent = '';
}

/**
 * M16 eller M17 i statusregionen. Fokus til selve regionen, fordi knappen som ble trykket, er borte. Fokus på
 * overskriften fikk Windows Skjermleser til å lese «Analysehistorikk» i stedet for meldingen (B4.7, 7-2).
 */
function visStatus(tekst) {
  const status = $('slettestatus');
  status.className = 'note';
  status.textContent = tekst;
  status.focus();
}

/** Svar fra API-et: 401 sender til «Logg inn», annen feil vises. Gir true når svaret var i orden. */
async function sjekk(res) {
  if (res.status === 401) {
    window.location.assign('/logg-inn');
    return false;
  }
  if (res.ok) return true;
  const body = await res.json().catch(() => ({}));
  visFeil(body.feil?.melding ?? NETTVERKSFEIL);
  return false;
}

/** M14 med lenken «Start en ny analyse». «Slett alle analyser» vises ikke (FR-36). */
function visTom() {
  const lenke = el('a', { tekst: MELDINGER.startNyAnalyse });
  lenke.href = '/ny-analyse';
  $('historikk').replaceChildren(el('p', { klasse: 'tom-historikk' }, `${MELDINGER.M14} `, lenke));
}

async function slettEn(analyse, knapp) {
  const tittel = analyse.stillingstittel || MELDINGER.utenTittel;
  const d1 = { ...MELDINGER.D1, tittel: MELDINGER.D1.tittel.replace('{tittel}', tittel) };
  if (!(await bekreft(d1, knapp))) return;
  tomStatus();
  try {
    const res = await fetch(`/api/analyser/${encodeURIComponent(analyse.id)}`, { method: 'DELETE' });
    // 404: analysen er allerede borte (slettet i en annen fane). Lista lastes på nytt uansett.
    if (res.status !== 404 && !(await sjekk(res))) return;
    await last();
    visStatus(MELDINGER.M16);
  } catch {
    visFeil(NETTVERKSFEIL);
  }
}

/** Én rad: dato, stilling som lenke til analysen, match og «Slett» (DESIGN.md, «Historikktabell»). */
function rad(analyse) {
  const tittel = analyse.stillingstittel || MELDINGER.utenTittel;
  const lenke = el('a', { tekst: tittel });
  lenke.href = `/analyse/${encodeURIComponent(analyse.id)}`;
  const knapp = el('button', { klasse: 'btn btn-secondary' }, 'Slett', skjult(` ${tittel}`));
  knapp.type = 'button';
  knapp.addEventListener('click', () => slettEn(analyse, knapp));

  const datoCelle = el('td', { tekst: dato(analyse.opprettet) });
  datoCelle.dataset.ledetekst = 'Dato';
  const matchCelle = el('td', {}, el('strong', { tekst: `${analyse.matchScore} %` }));
  matchCelle.dataset.ledetekst = 'Match';
  return el('tr', {}, datoCelle, el('td', {}, lenke), matchCelle, el('td', {}, knapp));
}

function kolonne(tekst, { skjultTekst = false } = {}) {
  const th = el('th', {}, skjultTekst ? skjult(tekst) : tekst);
  th.scope = 'col';
  return th;
}

function visListe(analyser) {
  const tabell = el(
    'table',
    { klasse: 'historikk-tabell' },
    el('caption', { klasse: 'sr-only', tekst: 'Dine analyser' }),
    el('thead', {}, el('tr', {}, kolonne('Dato'), kolonne('Stilling'), kolonne('Match'), kolonne('Handling', { skjultTekst: true }))),
    el('tbody', {}, ...analyser.map(rad)),
  );
  const slettAlle = el('button', { klasse: 'btn btn-secondary', tekst: MELDINGER.slettAlleAnalyser });
  slettAlle.type = 'button';
  slettAlle.addEventListener('click', async () => {
    try {
      const svar = await slettAlleAnalyser(slettAlle, analyser.length);
      if (svar === 'utlogget') window.location.assign('/logg-inn');
      // Ved avbryt står M16 fra forrige sletting igjen (G3, gjennomgang av rettelsene).
      if (svar !== 'slettet') return;
      visTom();
      visFeil(''); // En feil fra et tidligere forsøk står ikke ved M17 (G4, gjennomgang av rettelsene).
      visStatus(MELDINGER.M17);
    } catch (err) {
      tomStatus();
      // fetch kaster TypeError ved nettverksfeil, med nettleserens engelske tekst (R3, code review 6-1 og 7-1).
      visFeil(err instanceof TypeError ? NETTVERKSFEIL : err.message);
    }
  });
  $('historikk').replaceChildren(tabell, el('div', { klasse: 'actions' }, slettAlle));
}

async function last() {
  visFeil('');
  const res = await fetch('/api/analyser');
  if (!(await sjekk(res))) return;
  const analyser = await res.json();
  if (analyser.length === 0) visTom();
  else visListe(analyser);
}

last().catch(() => visFeil(NETTVERKSFEIL));
