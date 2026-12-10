// createApp() bygger Express-appen. Brukes av server.js og testene (AD-1, NFR-17).
// KI-klienten sendes inn utenfra (AD-2). I demomodus lages Claude-klienten aldri (AD-4).
// Krypteringsnøkkelen (32 byte) lastes av server.js og sendes inn (AD-6).
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import express from 'express';
import { createPagesRouter } from './pages.js';
import { createMetaRouter } from './routes/meta.js';
import { createAuthRouter } from './routes/auth.js';
import { createAnalyserRouter } from './routes/analyser.js';
import { createKontoRouter } from './routes/konto.js';
import { createAnalyses } from './analyses.js';
import { createUsers } from './users.js';
import { createSessions } from './sessions.js';
import { krevInnlogging, sesjon, sjekkOrigin } from './auth.js';
import { MELDINGER } from './messages.js';

const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const MESSAGES_FILE = fileURLToPath(new URL('./messages.js', import.meta.url));

function sikkerhetshoder(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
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

export function createApp({ config, db, aiClient = null, log, nokkel }) {
  const app = express();
  app.disable('x-powered-by');
  app.locals.db = db;
  app.locals.aiClient = aiClient;

  const users = createUsers(db);
  const sessions = createSessions(db);
  const analyses = createAnalyses(db, nokkel);
  // server.js starter ryddingen av utløpte sesjoner (AD-7). Testene gjør det ikke.
  app.locals.sessions = sessions;

  app.use(sikkerhetshoder);
  app.use(forespoerselslogg({ log, config }));

  // Bare CSS og JS serveres som statiske filer. HTML går gjennom pages.js.
  app.use('/css', express.static(join(PUBLIC_DIR, 'css'), { index: false }));
  app.use('/js', express.static(join(PUBLIC_DIR, 'js'), { index: false }));
  // Nettleseren bruker de samme meldingstekstene som serveren (UX, story 3-1). Fila har ingen import.
  app.get('/js/messages.js', (req, res) => res.type('text/javascript').sendFile(MESSAGES_FILE));

  // POST og DELETE må komme fra appens egen origin (AD-7).
  app.use(sjekkOrigin);
  app.use(sesjon(sessions));

  app.use('/api', express.json({ limit: '100kb' }));
  // Åpne ruter: meta, registrer og logg-inn. Alt annet under /api krever sesjon (Consistency conventions, Tilgang).
  app.use('/api', createMetaRouter({ config }));
  app.use('/api', createAuthRouter({ users, sessions }));
  app.use('/api', krevInnlogging);
  app.use('/api', createAnalyserRouter({ analyses, log, aiClient }));
  app.use('/api', createKontoRouter({ users }));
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
    // Body som ikke er gyldig JSON eller er for stor, og en ødelagt sti (Express gir da status 400),
    // er feil hos klienten, ikke hos serveren.
    const klientfeil = Number.isInteger(err.status) && err.status >= 400 && err.status < 500;
    if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large' || klientfeil) {
      const status = err.type === 'entity.too.large' ? 413 : klientfeil ? err.status : 400;
      res.locals.feilkode = 'ugyldig_foresporsel';
      return res.status(status).json({ feil: { kode: 'ugyldig_foresporsel', melding: MELDINGER.ugyldigForesporsel } });
    }
    res.locals.feilkode = 'serverfeil';
    if (req.originalUrl.startsWith('/api')) {
      res.status(500).json({ feil: { kode: 'serverfeil', melding: 'Noe gikk galt. Prøv igjen.' } });
    } else {
      res.status(500).type('text').send('Noe gikk galt. Prøv igjen.');
    }
  });

  return app;
}
