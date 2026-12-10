// Eneste modul som leser process.env (Consistency conventions, Konfig).
// Modusen bestemmes én gang ved oppstart og endres aldri mens appen kjører (AD-4, FR-1).
import { existsSync } from 'node:fs';

/** Leser .env inn i process.env hvis fila finnes. Uten .env starter appen i demomodus. */
export function loadDotEnv(path = '.env') {
  if (existsSync(path)) process.loadEnvFile(path);
}

function tekst(verdi, standard) {
  const v = (verdi ?? '').trim();
  return v === '' ? standard : v;
}

export function loadConfig(env = process.env) {
  const anthropicApiKey = tekst(env.ANTHROPIC_API_KEY, '');
  return Object.freeze({
    modus: anthropicApiKey ? 'claude' : 'demo',
    anthropicApiKey,
    anthropicModel: tekst(env.ANTHROPIC_MODEL, 'claude-haiku-5-5'),
    anthropicEffort: tekst(env.ANTHROPIC_EFFORT, 'low'),
    encryptionKey: tekst(env.ENCRYPTION_KEY, ''),
    port: Number.parseInt(tekst(env.PORT, '3000'), 10),
    host: tekst(env.HOST, '127.0.0.1'),
    dataDir: tekst(env.DATA_DIR, './data'),
    // Bare for Playwright: en treg stub i stedet for Claude, uten nett (arkitekturen, «Testing», story 4-2).
    // Godtas bare med NODE_ENV=test, så den aldri kan slås på i Docker eller ved npm start.
    kiKlient: env.NODE_ENV === 'test' && tekst(env.KI_KLIENT, '') === 'stub' ? 'stub' : null,
  });
}
