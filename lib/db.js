// Eneste modul med SQL (AD-1). SQLite via node:sqlite (decisions.md punkt 2, NFR-16).
import { chmodSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

// Datamodellen i arkitekturen. Krypterte felt er BLOB (AD-6). Ingen migreringer i v1.
const SKJEMA = `
CREATE TABLE IF NOT EXISTS brukere (
  id            INTEGER PRIMARY KEY,
  epost         TEXT UNIQUE NOT NULL,
  passord_hash  TEXT NOT NULL,
  opprettet     TEXT
);

CREATE TABLE IF NOT EXISTS sesjoner (
  token_hash  TEXT PRIMARY KEY,
  bruker_id   INTEGER NOT NULL REFERENCES brukere(id) ON DELETE CASCADE,
  opprettet   TEXT,
  sist_aktiv  TEXT
);

CREATE TABLE IF NOT EXISTS analyser (
  id               TEXT PRIMARY KEY,
  bruker_id        INTEGER NOT NULL REFERENCES brukere(id) ON DELETE CASCADE,
  opprettet        TEXT,
  tone             TEXT,
  match_score      INTEGER,
  eksempelsvar     INTEGER NOT NULL DEFAULT 0,
  cv_avkortet      INTEGER NOT NULL DEFAULT 0,
  kilde            TEXT,
  modell           TEXT,
  prompt_versjon   TEXT,
  svartid_ms       INTEGER,
  tokens_inn       INTEGER,
  tokens_ut        INTEGER,
  stillingstittel  BLOB,
  cv_tekst         BLOB,
  annonse_tekst    BLOB,
  resultat         BLOB
);

CREATE INDEX IF NOT EXISTS analyser_bruker_opprettet ON analyser (bruker_id, opprettet);
`;

/** Åpner databasen (fil eller ':memory:'), slår på PRAGMA-ene i AD-15 og lager skjemaet. */
export function openDb(path) {
  const db = new DatabaseSync(path);
  // Bare eieren kan lese og skrive fila, som nøkkelfila (NFR-2, S6 i docs/sikkerhet.md). Ingen virkning på Windows.
  if (path !== ':memory:') chmodSync(path, 0o600);
  db.exec('PRAGMA secure_delete = ON;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SKJEMA);
  return db;
}
