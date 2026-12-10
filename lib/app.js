// createApp() bygger Express-appen. Brukes av server.js og testene (AD-1, NFR-17).
// KI-klienten sendes inn utenfra (AD-2). I demomodus lages Claude-klienten aldri (AD-4).
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import express from 'express';
import { createPagesRouter } from './pages.js';
import { createMetaRouter } from './routes/meta.js';

const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');

function sikkerhetshoder(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'self'",
  });
  next();
}

function forespoerselslogg({ log, config }) {
  return (req, res, next) => {
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      log.request({
        metode: req.method,
        rute: req.originalUrl,
        status: res.statusCode,
        ms: Math.round(Number(process.hrtime.bigint() - start) / 1e6),
        feilkode: res.locals.feilkode,
        modus: config.modus,
      });
    });
    next();
  };
}

export function createApp({ config, db, aiClient = null, log }) {
  const app = express();
  app.disable('x-powered-by');
  app.locals.db = db;
  app.locals.aiClient = aiClient;

  app.use(sikkerhetshoder);
  app.use(forespoerselslogg({ log, config }));

  // Bare CSS og JS serveres som statiske filer. HTML går gjennom pages.js.
  app.use('/css', express.static(join(PUBLIC_DIR, 'css'), { index: false }));
  app.use('/js', express.static(join(PUBLIC_DIR, 'js'), { index: false }));

  app.use('/api', createMetaRouter({ config }));
  app.use('/api', (req, res) => {
    res.locals.feilkode = 'ikke_funnet';
    res.status(404).json({ feil: { kode: 'ikke_funnet', melding: 'Fant ikke siden.' } });
  });

  app.use(createPagesRouter({ config, publicDir: PUBLIC_DIR }));

  app.use((req, res) => {
    res.status(404).type('text').send('Fant ikke siden.');
  });

  // Feilhåndtering: bare feilkoden logges, aldri meldingen eller innholdet (AD-12).
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    res.locals.feilkode = 'serverfeil';
    if (req.originalUrl.startsWith('/api')) {
      res.status(500).json({ feil: { kode: 'serverfeil', melding: 'Noe gikk galt. Prøv igjen.' } });
    } else {
      res.status(500).type('text').send('Noe gikk galt. Prøv igjen.');
    }
  });

  return app;
}
