// Starter appen med createApp(), database i minnet og en logg som samles i en liste.
// Brukes av API-testene. Trenger verken nøkkel eller nett (NFR-17).
import { loadConfig } from '../../lib/config.js';
import { openDb } from '../../lib/db.js';
import { createLogger } from '../../lib/log.js';
import { createApp } from '../../lib/app.js';

export async function startApp({ env = {}, aiClient = null } = {}) {
  const config = loadConfig(env);
  const db = openDb(':memory:');
  const logLines = [];
  const log = createLogger({ write: (line) => logLines.push(line) });
  const app = createApp({ config, db, aiClient, log });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();

  return {
    config,
    db,
    logLines,
    url: `http://127.0.0.1:${port}`,
    async close() {
      await new Promise((resolve) => server.close(resolve));
      db.close();
    },
  };
}
