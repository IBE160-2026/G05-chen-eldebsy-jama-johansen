// Serverer de statiske sidene og setter inn demobanneret i demomodus (AD-9, FR-2).
// I Claude-modus byttes plassholderen med ingenting, så banneret ikke finnes i HTML-en.
// Innloggingssjekken (302 til /logg-inn) kommer med sesjonene i story 2-1.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Router } from 'express';

export const DEMOBANNER =
  '<p class="demobanner"><span aria-hidden="true">ⓘ</span> ' +
  'Demomodus: appen viser lagrede eksempelsvar. Ingenting sendes til Anthropic.</p>';

const PLASSHOLDER_BANNER = '<!--DEMOBANNER-->';

const SIDER = [
  { sti: '/logg-inn', fil: 'logg-inn.html' },
  { sti: '/registrer', fil: 'registrer.html' },
  { sti: '/ny-analyse', fil: 'ny-analyse.html' },
  { sti: '/analyse/:id', fil: 'analyse.html' },
  { sti: '/historikk', fil: 'historikk.html' },
  { sti: '/personvern', fil: 'personvern.html' },
];

export function createPagesRouter({ config, publicDir }) {
  const banner = config.modus === 'demo' ? DEMOBANNER : '';
  const router = Router();

  for (const { sti, fil } of SIDER) {
    // Filene leses én gang ved oppstart. Modusen endres ikke mens appen kjører (AD-4).
    const html = readFileSync(join(publicDir, fil), 'utf8').replace(PLASSHOLDER_BANNER, banner);
    router.get(sti, (req, res) => {
      res.set('Cache-Control', 'no-store');
      res.type('html').send(html);
    });
  }

  router.get('/', (req, res) => res.redirect(302, '/logg-inn'));

  return router;
}
