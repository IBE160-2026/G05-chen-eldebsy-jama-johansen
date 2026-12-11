// Serverer de statiske sidene og setter inn demobanneret i demomodus (AD-9, FR-2).
// I Claude-modus byttes plassholderen med ingenting, så banneret ikke finnes i HTML-en.
// Teksten om Anthropic ved skjemaet settes inn ut fra modus på samme måte (AD-9, FR-40, UX-9).
// Beskyttede sider uten gyldig sesjon gir 302 til /logg-inn, med ?utlopt=1 når sesjonen var utløpt (FR-10, M15).
// «Logg inn» viser M18 etter slettet konto (?slettet=1). Personvernsiden er åpen, men har menyen for
// innlogget bruker og boksen «Dine data» når brukeren er logget inn (FR-11, UX-4).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Router } from 'express';
import { MELDINGER } from './messages.js';

export const DEMOBANNER =
  '<p class="demobanner"><span aria-hidden="true">ⓘ</span> ' +
  'Demomodus: appen viser lagrede eksempelsvar. Ingenting sendes til Anthropic.</p>';

// Ordrett fra UX-9 og EXPERIENCE.md («Teksten om hvor CV-en sendes»).
export const ANTHROPIC_TEKST = Object.freeze({
  demo: 'I demomodus sendes ingenting ut. Svaret kommer fra lagrede eksempelsvar.',
  claude: 'CV-en og annonsen sendes til Anthropic (Claude) for analyse.',
});

const PLASSHOLDER_BANNER = '<!--DEMOBANNER-->';
const PLASSHOLDER_ANTHROPIC = '<!--ANTHROPIC-TEKST-->';
const PLASSHOLDER_STATUS = '<!--STATUS-->';
const PLASSHOLDER_MENY = '<!--MENY-->';
const PLASSHOLDER_DINE_DATA = '<!--DINEDATA-->';

const status = (tekst) => `<div class="note" role="status">${tekst}</div>`;

// Menyen på personvernsiden, som er den eneste åpne siden med to menyer (EXPERIENCE.md, Navigation).
const MENY_UTLOGGET = `<li><a href="/logg-inn">Logg inn</a></li>
          <li><a href="/personvern" aria-current="page">Personvern</a></li>`;
const MENY_INNLOGGET = `<li><a href="/ny-analyse">Ny analyse</a></li>
          <li><a href="/historikk">Analysehistorikk</a></li>
          <li><a href="/personvern" aria-current="page">Personvern</a></li>
          <li><button type="button" class="lenkeknapp" id="logg-ut">Logg ut</button></li>`;

// «Slett alle analyser» (6-1, FR-39) og «Slett konto» (2-3, FR-11), som i mockupen (UX-4). «Slett alle analyser» er
// skjult til personvern.js har sett at brukeren har analyser (EXPERIENCE.md, «Ingen analyser i «Dine data»»).
const DINE_DATA = `<section class="dinedata" aria-labelledby="dine-data">
        <h2 id="dine-data">Dine data</h2>
        <p class="meta">Sletting er endelig og kan ikke angres.</p>
        <div class="actions">
          <button type="button" class="btn btn-secondary" id="slett-alle" hidden>Slett alle analyser</button>
          <button type="button" class="btn btn-secondary" id="slett-konto">Slett konto</button>
        </div>
        <div role="status" id="dine-data-status"></div>
      </section>`;

const SIDER = [
  { sti: '/logg-inn', fil: 'logg-inn.html' },
  { sti: '/registrer', fil: 'registrer.html' },
  { sti: '/ny-analyse', fil: 'ny-analyse.html', beskyttet: true },
  { sti: '/analyse/:id', fil: 'analyse.html', beskyttet: true },
  { sti: '/historikk', fil: 'historikk.html', beskyttet: true },
  { sti: '/personvern', fil: 'personvern.html' },
];

function krevInnloggingSide(req, res, next) {
  if (req.brukerId) return next();
  res.redirect(302, req.sesjonUtlopt ? '/logg-inn?utlopt=1' : '/logg-inn');
}

/** Fyller plassholderne som avhenger av forespørselen. Sider uten plassholderne er uendret. */
function fyllInn(html, req) {
  const innlogget = Boolean(req.brukerId);
  let melding = '';
  if (req.query.utlopt === '1') melding = status(MELDINGER.M15);
  else if (req.query.slettet === '1') melding = status(MELDINGER.M18);
  return html
    .replace(PLASSHOLDER_STATUS, melding)
    .replace(PLASSHOLDER_MENY, innlogget ? MENY_INNLOGGET : MENY_UTLOGGET)
    .replace(PLASSHOLDER_DINE_DATA, innlogget ? DINE_DATA : '');
}

export function createPagesRouter({ config, publicDir }) {
  const banner = config.modus === 'demo' ? DEMOBANNER : '';
  const anthropicTekst = ANTHROPIC_TEKST[config.modus];
  const router = Router();

  for (const { sti, fil, beskyttet } of SIDER) {
    // Filene leses én gang ved oppstart. Modusen endres ikke mens appen kjører (AD-4).
    const html = readFileSync(join(publicDir, fil), 'utf8')
      .replace(PLASSHOLDER_BANNER, banner)
      .replace(PLASSHOLDER_ANTHROPIC, anthropicTekst);

    const vakter = beskyttet ? [krevInnloggingSide] : [];
    router.get(sti, ...vakter, (req, res) => {
      // no-store: «tilbake» etter utlogging henter siden på nytt og får 302 (FR-9).
      res.set('Cache-Control', 'no-store');
      res.type('html').send(fyllInn(html, req));
    });
  }

  router.get('/', (req, res) => {
    if (req.brukerId) return res.redirect(302, '/ny-analyse');
    res.redirect(302, req.sesjonUtlopt ? '/logg-inn?utlopt=1' : '/logg-inn');
  });

  return router;
}
