import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync, statSync, writeFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb } from '../../lib/db.js';

function tabeller(db) {
  return db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
    .all()
    .map((r) => r.name);
}

test('NFR-16: tom DATA_DIR gir app.db med tabellene brukere, sesjoner og analyser', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cv-db-'));
  try {
    const fil = join(dir, 'app.db');
    const db = openDb(fil);
    assert.ok(existsSync(fil));
    assert.deepEqual(tabeller(db), ['analyser', 'brukere', 'sesjoner']);
    db.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('AD-15: secure_delete og foreign_keys er på', () => {
  const db = openDb(':memory:');
  assert.equal(db.prepare('PRAGMA secure_delete').get().secure_delete, 1);
  assert.equal(db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
  db.close();
});

test('skjemaet kan lages flere ganger uten feil (ny oppstart)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'cv-db-'));
  try {
    const fil = join(dir, 'app.db');
    openDb(fil).close();
    const db = openDb(fil);
    assert.deepEqual(tabeller(db), ['analyser', 'brukere', 'sesjoner']);
    db.close();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('analyser har kolonnene fra datamodellen', () => {
  const db = openDb(':memory:');
  const kolonner = db.prepare('PRAGMA table_info(analyser)').all().map((k) => k.name);
  assert.deepEqual(kolonner, [
    'id', 'bruker_id', 'opprettet', 'tone', 'match_score', 'eksempelsvar', 'cv_avkortet',
    'kilde', 'modell', 'prompt_versjon', 'svartid_ms', 'tokens_inn', 'tokens_ut',
    'stillingstittel', 'cv_tekst', 'annonse_tekst', 'resultat',
  ]);
  db.close();
});

test('AD-15: sletting av bruker sletter sesjoner og analyser (ON DELETE CASCADE)', () => {
  const db = openDb(':memory:');
  const { lastInsertRowid: id } = db
    .prepare("INSERT INTO brukere (epost, passord_hash, opprettet) VALUES ('a@b.no', 'x', '2026-12-10T00:00:00Z')")
    .run();
  db.prepare("INSERT INTO sesjoner (token_hash, bruker_id, opprettet, sist_aktiv) VALUES ('h', ?, 'n', 'n')").run(id);
  db.prepare("INSERT INTO analyser (id, bruker_id, opprettet, tone, kilde) VALUES ('a1', ?, 'n', 'noytral', 'bruker')").run(id);
  db.prepare('DELETE FROM brukere WHERE id = ?').run(id);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM analyser').get().n, 0);
  db.close();
});

// S6 i docs/sikkerhet.md: utenfor Docker skal ikke andre brukere på maskinen kunne lese databasefila.
test('S6: app.db får tilgang 0600, både en ny fil og en som fantes fra før', { skip: process.platform === 'win32' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'cv-db-'));
  try {
    const ny = join(dir, 'app.db');
    openDb(ny).close();
    assert.equal(statSync(ny).mode & 0o777, 0o600);

    const gammel = join(dir, 'gammel.db');
    writeFileSync(gammel, '');
    chmodSync(gammel, 0o644);
    openDb(gammel).close();
    assert.equal(statSync(gammel).mode & 0o777, 0o600);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

