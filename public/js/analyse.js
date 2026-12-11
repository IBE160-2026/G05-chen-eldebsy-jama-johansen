// Resultatsiden /analyse/:id (story 4-1): score, merknader og kravkort med filter.
// Story 5-1: KI-forslag ved kravene (FR-32), brevforslag med kravnumre (FR-33) og «Hopp til brevutkast» (UX-3).
// Story 5-2: avhuking, utkast og «Kopier utkast» (FR-34, FR-35). Avhukingen lagres ikke noe sted.
// Henter GET /api/analyser/:id. All tekst fra analysen settes med textContent, aldri som HTML.
// Score, antall, sitatsjekk og rydding i brevforslagene er gjort på serveren (FR-25, FR-26, FR-33, AD-3).
// Siden bare viser dem.
import { MELDINGER } from './messages.js';
import { lagUtkast } from './felles/utkast.js';

const NETTVERKSFEIL = 'Noe gikk galt. Prøv igjen.';
const TONE = { formell: 'formell', noytral: 'nøytral', personlig: 'personlig' };
// Statusmerkene og filterknappene: klasse, ikon (bare pynt) og ord (EXPERIENCE.md, «Accessibility Floor»).
const STATUS = {
  dekket: { klasse: 'ok', ikon: '✓', ord: 'Dekket' },
  delvis: { klasse: 'delvis', ikon: '◐', ord: 'Delvis' },
  mangler: { klasse: 'mangler', ikon: '✕', ord: 'Mangler' },
};
const FILTRE = ['alle', 'mangler', 'delvis', 'dekket'];
const KOPIERT_MS = 3000;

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
  if (eksempelsvar) boks.append(m11Merknad());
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

/** KI-boksen: «Forslag fra KI» og teksten under (DESIGN.md, «KI-boks»). */
function aiBoks(...innhold) {
  return el('div', { klasse: 'ai-boks' }, el('span', { klasse: 'ai-etikett', tekst: MELDINGER.forslagFraKi }), ...innhold);
}

/**
 * Kravkortet: tittel, statusmerke, «Ønskelig», ATS-relevans, sitat eller «Ingen dekning», begrunnelse,
 * og KI-forslaget når kravet er delvis (formuleringsforslag) eller mangler (neste steg, FR-32).
 * Har KI-en ikke gitt noe forslag (f.eks. et krav som sitatsjekken satte ned fra dekket), står M20 fra appen
 * i stedet for KI-boksen. Appen lager aldri forslaget selv (NFR-11).
 */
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
  if (k.status !== 'dekket') {
    kort.append(k.forslag ? aiBoks(el('p', { tekst: k.forslag })) : el('p', { klasse: 'meta', tekst: MELDINGER.M20 }));
  }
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

/**
 * Ett brevforslag som avkrysningsboks. Etiketten er hele forslagsteksten, og «Bygger på krav …» står under
 * og er koblet til boksen med aria-describedby (EXPERIENCE.md, «Brevforslag»). Ingen er huket av fra før.
 */
function brevforslagKort(b) {
  const id = `brevforslag-${b.nr}`;
  const boks = el('input');
  boks.type = 'checkbox';
  boks.id = id;
  boks.value = String(b.nr);
  boks.setAttribute('aria-describedby', `${id}-krav`);
  const etikett = el('label', { tekst: b.tekst });
  etikett.htmlFor = id;
  const krav = el('p', { klasse: 'meta', tekst: MELDINGER.byggerPaKrav.replace('{krav}', b.kravNr.join(', ')) });
  krav.id = `${id}-krav`;
  return el('li', { klasse: 'brevforslag-kort' }, boks, el('div', {}, etikett, krav));
}

/** M11 som merknad, slik den står over scoren (FR-4). */
function m11Merknad() {
  const note = el('div', { klasse: 'note' }, el('strong', { tekst: MELDINGER.M11 }));
  note.setAttribute('role', 'note');
  return note;
}

/**
 * Brevforslagene under én felles KI-merking (FR-33), og utkastet av dem som er huket av (FR-34).
 * Et eksempelsvar får M11 også over brevforslagene, så ingen kopierer dem som om de gjaldt egen CV (FR-4, NFR-11).
 */
function visBrevforslag(brevforslag, eksempelsvar) {
  if (eksempelsvar) $('brevforslag-ki').closest('.ai-boks').before(m11Merknad());
  $('brev').textContent = MELDINGER.brevforslagOverskrift.replace('{antall}', String(brevforslag.length));
  if (brevforslag.length === 0) {
    // Ingenting å huke av: M21 i stedet for KI-boksen og lista, og ingen utkast (FR-34, EXPERIENCE.md).
    $('brevforslag-ki').closest('.ai-boks').hidden = true;
    $('brevforslag').hidden = true;
    $('utkast-seksjon').hidden = true;
    $('ingen-brevforslag').textContent = MELDINGER.M21;
    $('ingen-brevforslag').hidden = false;
    return;
  }
  $('brevforslag-ki').textContent = MELDINGER.brevforslagKi;
  $('brevforslag').append(...brevforslag.map(brevforslagKort));
  lagUtkastOgKopier(brevforslag);
}

/** Merker utkastteksten, så brukeren kan kopiere selv med Ctrl+C (M13b). */
function merk(node) {
  const omrade = document.createRange();
  omrade.selectNodeContents(node);
  const utvalg = window.getSelection();
  utvalg.removeAllRanges();
  utvalg.addRange(omrade);
}

/**
 * Utkastet oppdateres med en gang en boks endres. Uten avkrysning står «Huk av minst ett forslag …», og
 * «Kopier utkast» har aria-disabled, så den fortsatt kan få fokus (EXPERIENCE.md, «Utkast» og «Kopier»).
 */
function lagUtkastOgKopier(brevforslag) {
  const boksene = [...$('brevforslag').querySelectorAll('input[type="checkbox"]')];
  const utkastBoks = $('utkast');
  const knapp = $('kopier');
  const status = $('kopistatus');
  const feil = $('kopifeil');
  let utkast = '';
  let tidtaker;
  // Øker ved hvert klikk og hver endring i avkrysningen. En kopiering som blir ferdig etter det, skriver ingenting.
  let kopiering = 0;

  /** Fjerner «Kopiert!» og M13b, så knappen aldri sier noe om en kopiering som ikke gjelder lenger. */
  function nullstillKopiering() {
    kopiering += 1;
    clearTimeout(tidtaker);
    knapp.textContent = MELDINGER.kopierUtkast;
    status.textContent = '';
    feil.textContent = '';
  }

  function oppdater() {
    utkast = lagUtkast(brevforslag, boksene.filter((b) => b.checked).map((b) => Number(b.value)));
    utkastBoks.textContent = utkast || MELDINGER.ingenForslagValgt;
    utkastBoks.classList.toggle('tomt', !utkast);
    knapp.setAttribute('aria-disabled', String(!utkast));
    nullstillKopiering();
  }

  for (const boks of boksene) boks.addEventListener('change', oppdater);

  knapp.addEventListener('click', async () => {
    nullstillKopiering();
    if (!utkast) {
      status.textContent = MELDINGER.ingenForslagValgt;
      return;
    }
    const denne = kopiering;
    try {
      await navigator.clipboard.writeText(utkast);
      if (denne !== kopiering) return;
      knapp.textContent = MELDINGER.M13a;
      status.textContent = MELDINGER.M13a;
      tidtaker = setTimeout(() => { knapp.textContent = MELDINGER.kopierUtkast; }, KOPIERT_MS);
    } catch {
      if (denne !== kopiering) return;
      // Uten tilgang til utklippstavlen (eller uten navigator.clipboard): M13b, og teksten markeres (FR-35).
      feil.textContent = MELDINGER.M13b;
      merk(utkastBoks);
    }
  });
  oppdater();
}

/** «Hopp til brevutkast» flytter fokus til overskriften, ikke bare rullingen (UX-3, EXPERIENCE.md). */
function lagHopp() {
  const lenke = $('hopp-til-brev');
  lenke.textContent = MELDINGER.hoppTilBrevutkast;
  lenke.addEventListener('click', (e) => {
    e.preventDefault();
    const overskrift = $('brev');
    overskrift.scrollIntoView();
    overskrift.focus();
  });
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
  visBrevforslag(analyse.brevforslag ?? [], analyse.merknader?.eksempelsvar);
  lagHopp();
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
