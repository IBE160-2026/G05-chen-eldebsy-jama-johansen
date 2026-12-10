// Oppstart: konfig → database → lytt på HOST:PORT (AD-1).
// Seeding av testbrukeren (FR-5) kommer i story 2-2.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig, loadDotEnv } from './lib/config.js';
import { openDb } from './lib/db.js';
import { createLogger } from './lib/log.js';
import { createApp } from './lib/app.js';

loadDotEnv();
const config = loadConfig();
const log = createLogger();

mkdirSync(config.dataDir, { recursive: true });
const db = openDb(join(config.dataDir, 'app.db'));

// KI-klienten (mock eller Claude) kobles på i story 1-3 og 4-2.
const app = createApp({ config, db, aiClient: null, log });

app.listen(config.port, config.host, () => {
  log.start({ modus: config.modus, host: config.host, port: config.port });
});
