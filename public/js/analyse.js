// Resultatsiden /analyse/:id (story 4-1): score, merknader og kravkort med filter.
// Henter GET /api/analyser/:id. All tekst fra analysen settes med textContent, aldri som HTML.
// Score, antall og sitatsjekk er regnet ut på serveren (FR-25, FR-26, AD-3). Siden bare viser dem.
// Brevforslag, «Hopp til brevutkast» og KI-forslag per krav kommer i E05 (5-1, 5-2).
import { MELDINGER } from './messages.js';

const NETTVERKSFEIL = 'Noe gikk galt. Prøv igjen.';
const TONE = { formell: 'formell', noytral: 'nøytral', personlig: 'personlig' };
// Statusmerkene og filterknappene: klasse, ikon (bare pynt) og ord (EXPERIENCE.md, «Accessibility Floor»).
const STATUS = {
  dekket: { klasse: 'ok', ikon: '✓', ord: 'Dekket' },
  delvis: { klasse: 'delvis', ikon: '◐', ord: 'Delvis' },
  mangler: { klasse: 'mangler', ikon: '✕', ord: 'Mangler' },
};
const FILTRE = ['alle', 'mangler', 'delvis', 'dekket'];

const $ = (id) => document.getElementById(id);

/** Et element med klasse og tekst. */
function el(tag, { klasse, tekst } = {}, ...barn) {
  const node = document.createElement(tag);
  if (klasse) node.className = klasse;
  if (tekst !== undefined) node.textContent = tekst;
  node.append(...barn);
  return node;
}

/** Et ikon som skjermlesere hopper over. */
const ikon = (tegn) => {
  const span = el('span', { tekst: `${tegn} ` });
  span.setAttribute('aria-hidden', 'true');
  return span;
};

function settTittel(tekst) {
  $('tittel').textContent = tekst;
  document.title = `${tekst} – CV-assistenten`;
}

/** «10.12.2026» i norsk tid. */
function dato(iso) {
  const [dag, maned, ar] = new Intl.DateTimeFormat('nb-NO', {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Oslo',
  }).formatToParts(new Date(iso)).filter((d) => d.type !== 'literal').map((d) => d.value);
  return `${dag}.${maned}.${ar}`;
}

function visMerknader({ eksempelsvar, cvAvkortet }) {
  const boks = $('merknader');
  // M11 og M5 står over scoren (FR-4, FR-18).
  if (eksempelsvar) boks.append(el('div', { klasse: 'note' }, el('strong', { tekst: MELDINGER.M11 })));
  if (cvAvkortet) boks.append(el('div', { klasse: 'note', tekst: MELDINGER.M5 }));
  for (const note of boks.children) note.setAttribute('role', 'note');
}

function visScore(matchScore, antall) {
  $('score-tekst').textContent = `Match-score: ${matchScore} prosent. ${antall.dekket} dekket, ${antall.delvis} delvis, ${antall.mangler} mangler.`;
  $('score-tall').textContent = `${matchScore} %`;
  const [dekket, delvis, mangler] = $('stolpe').children;
  dekket.style.flex = antall.dekket;
  delvis.style.flex = antall.delvis;
  mangler.style.flex = antall.mangler;
  $('antall').append(
    ikon('✓'), `${antall.dekket} dekket · `,
    ikon('◐'), `${antall.delvis} delvis · `,
    ikon('✕'), `${antall.mangler} mangler`,
  );
}

function statusmerke(status) {
  const { klasse, ikon: tegn, ord } = STATUS[status];
  return el('span', { klasse: `merke ${klasse}` }, ikon(tegn), el('span', { tekst: ord }));
}

/** Kravkortet: tittel, statusmerke, «Ønskelig», ATS-relevans, sitat eller «Ingen dekning», og begrunnelse. */
function kravkort(k) {
  const merker = el('div', { klasse: 'merker' }, statusmerke(k.status));
  if (k.onskelig) merker.append(el('span', { klasse: 'merke onskelig', tekst: 'Ønskelig' }));

  const kort = el(
    'article',
    { klasse: 'kravkort' },
    el('div', { klasse: 'kravkort-topp' }, el('h3', { tekst: `${k.nr}. ${k.krav}` }), merker),
    el('p', { klasse: 'meta', tekst: `ATS-relevans: ${k.ats.niva} – ${k.ats.forklaring}` }),
  );
  kort.dataset.status = k.status;

  if (k.status === 'mangler') kort.append(el('p', { klasse: 'ingen-dekning', tekst: MELDINGER.ingenDekning }));
  if (k.sitatIkkeBekreftet) {
    // FR-25: sitatet er fjernet, og statusen er allerede satt ned på serveren.
    kort.append(el('p', { klasse: 'meta' }, ikon('ⓘ'), el('span', { tekst: MELDINGER.sitatIkkeBekreftet })));
  } else if (k.sitat) {
    kort.append(el('blockquote', {}, el('span', { klasse: 'ledetekst', tekst: 'Sitat fra CV-en:' }), `«${k.sitat}»`));
  }
  kort.append(el('p', { klasse: 'begrunnelse', tekst: k.begrunnelse }));
  return kort;
}

/** Filteret Alle/Mangler/Delvis/Dekket (UX-2). Skjuler kort, men endrer aldri rekkefølgen. */
function lagFilter(kort, antall) {
  const knapper = FILTRE.map((filter) => {
    const knapp = el('button', { klasse: 'filterknapp' });
    knapp.type = 'button';
    if (filter === 'alle') {
      knapp.textContent = `Alle (${kort.length})`;
    } else {
      knapp.append(ikon(STATUS[filter].ikon), `${STATUS[filter].ord} (${antall[filter]})`);
    }
    knapp.setAttribute('aria-pressed', String(filter === 'alle'));
    knapp.addEventListener('click', () => velg(filter));
    return knapp;
  });
  $('filtre').append(...knapper);

  function velg(filter) {
    knapper.forEach((knapp, i) => knapp.setAttribute('aria-pressed', String(FILTRE[i] === filter)));
    let synlige = 0;
    for (const k of kort) {
      k.hidden = filter !== 'alle' && k.dataset.status !== filter;
      if (!k.hidden) synlige += 1;
    }
    const ingen = $('ingen-treff');
    ingen.hidden = synlige > 0;
    ingen.textContent = synlige > 0 ? '' : MELDINGER.M19.replace('{status}', filter);
    $('filterstatus').textContent = `Viser ${synlige} av ${kort.length} krav`;
  }
}

function visAnalyse(analyse) {
  settTittel(analyse.stillingstittel || MELDINGER.utenTittel);
  $('analysert').textContent = `Analysert ${dato(analyse.opprettet)} · Tone: ${TONE[analyse.tone] ?? analyse.tone}`;
  visMerknader(analyse.merknader);
  visScore(analyse.matchScore, analyse.antall);

  $('krav-antall').textContent = String(analyse.krav.length);
  const kort = analyse.krav.map(kravkort);
  $('kravkort').append(...kort);
  lagFilter(kort, analyse.antall);
  $('resultat').hidden = false;
}

function visFeil(tekst) {
  const boks = $('lastefeil');
  boks.className = 'alert';
  boks.textContent = tekst;
}

async function last() {
  const id = window.location.pathname.split('/').pop();
  try {
    const res = await fetch(`/api/analyser/${encodeURIComponent(decodeURIComponent(id))}`);
    if (res.status === 401) {
      window.location.assign('/logg-inn');
      return;
    }
    if (res.status === 404) {
      // NFR-7: samme svar for ukjent id og en annen brukers analyse.
      settTittel(MELDINGER.fantIkkeAnalysen);
      $('ikke-funnet').hidden = false;
      return;
    }
    const body = await res.json();
    if (!res.ok) {
      visFeil(body.feil?.melding ?? NETTVERKSFEIL);
      return;
    }
    visAnalyse(body);
  } catch {
    visFeil(NETTVERKSFEIL);
  }
}

last();
