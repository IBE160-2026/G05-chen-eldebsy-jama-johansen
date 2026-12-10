// Oppstart: konfig → nøkkel → database → seeding → KI-klient → lytt på HOST:PORT (AD-1).
// Utløpte sesjoner ryddes ved oppstart og så hver time (AD-7).
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { loadConfig, loadDotEnv } from './lib/config.js';
import { createLogger } from './lib/log.js';
import { createApp } from './lib/app.js';
import { createMockClient } from './lib/ai/mock-client.js';
import { lastNokkel, NokkelFeil } from './lib/crypto.js';
import { seed } from './lib/seed.js';

const ROOT = dirname(fileURLToPath(import.meta.url));

loadDotEnv();
const config = loadConfig();
const log = createLogger();

mkdirSync(config.dataDir, { recursive: true });

// En ugyldig nøkkel stopper oppstarten med én norsk linje og exit-kode 1, uten stack trace (AD-6, NFR-2).
let nokkel;
try {
  nokkel = lastNokkel({ encryptionKey: config.encryptionKey, dataDir: config.dataDir });
} catch (err) {
  if (!(err instanceof NokkelFeil)) throw err;
  log.stopp(err.message);
  process.exitCode = 1;
}

if (nokkel) {
  // node:sqlite lastes først etter nøkkelsjekken. I Node 22 skriver den en advarsel ved lasting,
  // og en ugyldig nøkkel skal gi bare én linje i loggen (AD-6).
  const { openDb } = await import('./lib/db.js');
  const db = openDb(join(config.dataDir, 'app.db'));

  // Testbrukeren og eksempelanalysen legges inn hvis de mangler (FR-5).
  await seed({ db, nokkel, root: ROOT });

  // Demomodus: mock-klienten leser testsettene og mock-svarene én gang ved oppstart (AD-4, AD-5).
  // Claude-klienten kobles på i story 4-2. Den lages aldri i demomodus.
  const aiClient = config.modus === 'demo'
    ? createMockClient({ testdataDir: join(ROOT, 'testdata'), mockDir: join(ROOT, 'mock-svar') })
    : null;

  const app = createApp({ config, db, aiClient, log, nokkel });
  app.locals.sessions.startRydding();

  // Express 5 gir feilen til callbacken, for eksempel når porten er opptatt. Da stopper oppstarten
  // med én linje, slik som ved en ugyldig nøkkel (AD-6).
  app.listen(config.port, config.host, (err) => {
    if (err) {
      log.stopp(`Appen kan ikke lytte på ${config.host}:${config.port} (${err.code ?? 'ukjent feil'}). Er porten opptatt? Velg en annen PORT.`);
      process.exit(1);
    }
    log.start({ modus: config.modus, host: config.host, port: config.port });
  });
}
