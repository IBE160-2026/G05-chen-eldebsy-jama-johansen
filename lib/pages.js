// Serverer de statiske sidene og setter inn demobanneret i demomodus (AD-9, FR-2).
// I Claude-modus byttes plassholderen med ingenting, så banneret ikke finnes i HTML-en.
// Beskyttede sider uten gyldig sesjon gir 302 til /logg-inn, med ?utlopt=1 når sesjonen var utløpt (FR-10, M15).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Router } from 'express';
import { MELDINGER } from './messages.js';

export const DEMOBANNER =
  '<p class="demobanner"><span aria-hidden="true">ⓘ</span> ' +
  'Demomodus: appen viser lagrede eksempelsvar. Ingenting sendes til Anthropic.</p>';

const PLASSHOLDER_BANNER = '<!--DEMOBANNER-->';
const PLASSHOLDER_UTLOPT = '<!--UTLOPT-->';
const UTLOPT = `<div class="note" role="status">${MELDINGER.M15}</div>`;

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

export function createPagesRouter({ config, publicDir }) {
  const banner = config.modus === 'demo' ? DEMOBANNER : '';
  const router = Router();

  for (const { sti, fil, beskyttet } of SIDER) {
    // Filene leses én gang ved oppstart. Modusen endres ikke mens appen kjører (AD-4).
    const html = readFileSync(join(publicDir, fil), 'utf8').replace(PLASSHOLDER_BANNER, banner);
    const vanlig = html.replace(PLASSHOLDER_UTLOPT, '');
    const medUtlopt = html.replace(PLASSHOLDER_UTLOPT, UTLOPT);

    const vakter = beskyttet ? [krevInnloggingSide] : [];
    router.get(sti, ...vakter, (req, res) => {
      // no-store: «tilbake» etter utlogging henter siden på nytt og får 302 (FR-9).
      res.set('Cache-Control', 'no-store');
      res.type('html').send(req.query.utlopt === '1' ? medUtlopt : vanlig);
    });
  }

  router.get('/', (req, res) => res.redirect(302, req.brukerId ? '/ny-analyse' : '/logg-inn'));

  return router;
}
