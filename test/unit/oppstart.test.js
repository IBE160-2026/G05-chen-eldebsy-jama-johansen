// Oppstart med og uten krypteringsnøkkel, kjørt som barneprosess (story 2-2, NFR-2, AD-6).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT } from '../helpers/testdata.js';

const SERVER = join(ROOT, 'server.js');

/**
 * Starter server.js i en tom mappe, så en eventuell .env i repoet ikke leses.
 * Gir { kode, utdata } når prosessen avslutter, eller når `stoppNar` treffer utdataene.
 */
function kjorServer(t, env, { stoppNar } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'cv-oppstart-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const dataDir = join(cwd, 'data');
  return new Promise((resolve, reject) => {
    const barn = spawn(process.execPath, [SERVER], {
      cwd,
      env: { PATH: process.env.PATH, SYSTEMROOT: process.env.SYSTEMROOT, DATA_DIR: dataDir, PORT: '0', ...env(dataDir) },
    });
    let utdata = '';
    const tidsavbrudd = setTimeout(() => {
      barn.kill();
      reject(new Error(`server.js svarte ikke: ${utdata}`));
    }, 20000);
    const les = (data) => {
      utdata += data;
      if (stoppNar && stoppNar.test(utdata)) barn.kill();
    };
    barn.stdout.on('data', les);
    barn.stderr.on('data', les);
    barn.on('close', (kode) => {
      clearTimeout(tidsavbrudd);
      resolve({ kode, utdata, dataDir });
    });
  });
}

const SEKSTEN = randomBytes(16).toString('base64');

function lagOdelagtFil(dataDir) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(join(dataDir, 'encryption.key'), 'odelagt-nokkel\n');
  return {};
}

// [navn, miljø, hemmeligheten som ikke skal stå i loggen, hva meldingen skal nevne]
const tilfeller = [
  ['ENCRYPTION_KEY=abc', () => ({ ENCRYPTION_KEY: 'abc' }), 'abc', /ENCRYPTION_KEY/],
  ['en nøkkel på 16 byte', () => ({ ENCRYPTION_KEY: SEKSTEN }), SEKSTEN, /ENCRYPTION_KEY/],
  ['en ødelagt data/encryption.key', lagOdelagtFil, 'odelagt-nokkel', /encryption\.key/],
];

for (const [navn, env, hemmelig, nevner] of tilfeller) {
  test(`NFR-2: ${navn} gir exit-kode 1 og én norsk linje uten stack trace og uten nøkkelen`, async (t) => {
    const { kode, utdata } = await kjorServer(t, env);
    assert.equal(kode, 1);
    const linjer = utdata.trim().split(/\r?\n/);
    assert.equal(linjer.length, 1, `forventet én linje, fikk:\n${utdata}`);
    assert.match(linjer[0], nevner);
    assert.match(linjer[0], /32 byte i base64/);
    assert.match(linjer[0], /Lag en ny nøkkel/);
    assert.doesNotMatch(utdata, /\bat .+:\d+:\d+/);
    assert.equal(utdata.includes(hemmelig), false);
  });
}

test('NFR-2: uten ENCRYPTION_KEY starter appen og lager data/encryption.key med tilgang 0600', async (t) => {
  const { utdata, dataDir } = await kjorServer(t, () => ({}), { stoppNar: /kjører på/ });
  assert.match(utdata, /CV-assistenten kjører på/);
  const fil = join(dataDir, 'encryption.key');
  assert.ok(existsSync(fil));
  // Windows har ikke Unix-tilganger. CI og Docker kjører Linux, der sjekken gjelder.
  if (process.platform !== 'win32') assert.equal(statSync(fil).mode & 0o777, 0o600);
});

test('NFR-16: oppstarten lager DATA_DIR og app.db med tabellene, også når mappa ikke finnes (code review E01 R3)', async (t) => {
  const { utdata, dataDir } = await kjorServer(t, () => ({}), { stoppNar: /kjører på/ });
  assert.match(utdata, /CV-assistenten kjører på/);
  const fil = join(dataDir, 'app.db');
  assert.ok(existsSync(fil), 'DATA_DIR/app.db finnes ikke');
  const { DatabaseSync } = await import('node:sqlite');
  // Lukkes med en gang, ikke i t.after: hookene kjører i registreringsrekkefølge, så mappa ville blitt
  // slettet mens fila var åpen, og det gir EPERM på Windows.
  const db = new DatabaseSync(fil, { readOnly: true });
  let tabeller;
  try {
    tabeller = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name);
  } finally {
    db.close();
  }
  for (const navn of ['brukere', 'sesjoner', 'analyser']) assert.ok(tabeller.includes(navn), `${navn} mangler`);
});

test('en opptatt port gir exit-kode 1 og ingen «kjører på»-linje (code review E01 R7)', async (t) => {
  const { createServer } = await import('node:net');
  const opptatt = createServer();
  await new Promise((ok) => opptatt.listen(0, '127.0.0.1', ok));
  t.after(() => opptatt.close());
  const port = String(opptatt.address().port);

  const { kode, utdata } = await kjorServer(t, () => ({ PORT: port, HOST: '127.0.0.1' }));
  assert.equal(kode, 1);
  assert.doesNotMatch(utdata, /kjører på/);
  assert.match(utdata, new RegExp(port));
  assert.doesNotMatch(utdata, /\bat .+:\d+:\d+/);
});

test('NFR-6, AD-7: oppstarten rydder sesjoner som har vært uten aktivitet i mer enn 8 timer (code review E02 R2)', async (t) => {
  const { openDb } = await import('../../lib/db.js');
  const lagGammelSesjon = (dataDir) => {
    mkdirSync(dataDir, { recursive: true });
    const db = openDb(join(dataDir, 'app.db'));
    db.prepare("INSERT INTO brukere (id, epost, passord_hash) VALUES (99, 'gammel@eksempel.no', 'scrypt$x')").run();
    const niTimerSiden = new Date(Date.now() - 9 * 60 * 60 * 1000).toISOString();
    db.prepare('INSERT INTO sesjoner (token_hash, bruker_id, opprettet, sist_aktiv) VALUES (?, 99, ?, ?)').run('gammel', niTimerSiden, niTimerSiden);
    db.close();
    return {};
  };
  const { utdata, dataDir } = await kjorServer(t, lagGammelSesjon, { stoppNar: /kjører på/ });
  assert.match(utdata, /CV-assistenten kjører på/);
  // Lukkes før mappa slettes (se NFR-16-testen over).
  const db = openDb(join(dataDir, 'app.db'));
  let antall;
  try {
    antall = db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n;
  } finally {
    db.close();
  }
  assert.equal(antall, 0);
});

// SF2 (sikkerhetsgjennomgang av S2): POST og DELETE godtas bare med et lokalt vertsnavn, så adressen i loggen må virke.
test('SF2: med HOST=0.0.0.0 (Docker) skriver oppstarten http://localhost, ikke 0.0.0.0', async (t) => {
  const { utdata } = await kjorServer(t, () => ({ HOST: '0.0.0.0' }), { stoppNar: /kjører på/ });
  assert.match(utdata, /CV-assistenten kjører på http:\/\/localhost:\d+ \(modus: demo\)/);
  assert.doesNotMatch(utdata, /0\.0\.0\.0/);
});
