import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { openDb } from '../../lib/db.js';
import { createSessions, createLoginLimiter, SESJON_LEVETID_MS } from '../../lib/sessions.js';

const MIN = 60 * 1000;

function nyDb() {
  const db = openDb(':memory:');
  db.prepare("INSERT INTO brukere (id, epost, passord_hash) VALUES (1, 'a@eksempel.no', 'scrypt$x')").run();
  return db;
}

function settSistAktiv(db, msTilbake) {
  db.prepare('UPDATE sesjoner SET sist_aktiv = ?').run(new Date(Date.now() - msTilbake).toISOString());
}

test('AD-7: tokenet er 32 byte base64url, og databasen lagrer bare SHA-256 av det', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  const token = sessions.opprett(1);
  assert.match(token, /^[A-Za-z0-9_-]{43}$/);

  const rad = db.prepare('SELECT token_hash, bruker_id FROM sesjoner').get();
  assert.equal(rad.token_hash, createHash('sha256').update(token).digest('hex'));
  assert.notEqual(rad.token_hash, token);
  assert.equal(rad.bruker_id, 1);
  db.close();
});

test('AD-7: gyldig token gir brukeren, ukjent token gir null', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  const token = sessions.opprett(1);
  assert.deepEqual(sessions.hent(token), { brukerId: 1 });
  assert.equal(sessions.hent('ukjent-token'), null);
  assert.equal(sessions.hent(undefined), null);
  db.close();
});

test('NFR-6: sesjon uten aktivitet i 8 t + 1 min er utløpt, og raden slettes', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  const token = sessions.opprett(1);
  settSistAktiv(db, SESJON_LEVETID_MS + MIN);
  assert.deepEqual(sessions.hent(token), { utlopt: true });
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 0);
  db.close();
});

test('NFR-6: sesjon med aktivitet for 7 t 59 min siden er gyldig og får ny sist_aktiv', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  const token = sessions.opprett(1);
  settSistAktiv(db, SESJON_LEVETID_MS - MIN);
  assert.deepEqual(sessions.hent(token), { brukerId: 1 });
  const sistAktiv = Date.parse(db.prepare('SELECT sist_aktiv FROM sesjoner').get().sist_aktiv);
  assert.ok(Date.now() - sistAktiv < 5000);
  db.close();
});

test('AD-7: sist_aktiv oppdateres høyst én gang i minuttet', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  const token = sessions.opprett(1);
  settSistAktiv(db, 30 * 1000);
  const før = db.prepare('SELECT sist_aktiv FROM sesjoner').get().sist_aktiv;
  sessions.hent(token);
  assert.equal(db.prepare('SELECT sist_aktiv FROM sesjoner').get().sist_aktiv, før);
  db.close();
});

test('FR-9: slett fjerner raden', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  const token = sessions.opprett(1);
  sessions.slett(token);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 0);
  assert.equal(sessions.hent(token), null);
  db.close();
});

test('NFR-6: ryddejobben sletter sesjonen med sist_aktiv 9 t tilbake og lar ferske stå', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  sessions.opprett(1);
  settSistAktiv(db, 9 * 60 * MIN);
  const fersk = sessions.opprett(1);
  sessions.ryddUtlopte();
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 1);
  assert.deepEqual(sessions.hent(fersk), { brukerId: 1 });
  db.close();
});

test('AD-7: startRydding rydder med en gang og lager en tidtaker som ikke holder prosessen i live', () => {
  const db = nyDb();
  const sessions = createSessions(db);
  sessions.opprett(1);
  settSistAktiv(db, 9 * 60 * MIN);
  const tidtaker = sessions.startRydding();
  try {
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 0);
    assert.equal(tidtaker.hasRef(), false);
  } finally {
    clearInterval(tidtaker);
    db.close();
  }
});

test('AD-7, NFR-6: ryddingen går igjen hver time og fjerner sesjoner som utløper etter oppstart (code review E02 R3)', (t) => {
  t.mock.timers.enable({ apis: ['setInterval', 'Date'], now: Date.parse('2026-12-12T10:00:00Z') });
  const db = nyDb();
  t.after(() => db.close());
  const sessions = createSessions(db);
  sessions.startRydding();

  sessions.opprett(1);
  settSistAktiv(db, 9 * 60 * MIN);
  const antall = () => db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n;

  t.mock.timers.tick(60 * MIN - 1);
  assert.equal(antall(), 1, 'ryddet før det var gått en time');
  t.mock.timers.tick(1);
  assert.equal(antall(), 0, 'ikke ryddet etter en time');
});

test('FR-8: 5 feil på samme e-post sperrer, også med andre store bokstaver og mellomrom', () => {
  const limiter = createLoginLimiter();
  for (let i = 0; i < 4; i++) limiter.registrerFeil('ola@eksempel.no');
  assert.equal(limiter.erSperret('ola@eksempel.no'), false);
  limiter.registrerFeil(' OLA@eksempel.no ');
  assert.equal(limiter.erSperret('ola@eksempel.no'), true);
  assert.equal(limiter.erSperret('kari@eksempel.no'), false);
});

test('FR-8: sperren varer til 15 minutter etter første feil (falske tidtakere)', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-12T10:00:00Z') });
  const limiter = createLoginLimiter();
  limiter.registrerFeil('ola@eksempel.no');
  t.mock.timers.tick(5 * MIN);
  for (let i = 0; i < 4; i++) limiter.registrerFeil('ola@eksempel.no');
  assert.equal(limiter.erSperret('ola@eksempel.no'), true);

  t.mock.timers.tick(10 * MIN - 1);
  assert.equal(limiter.erSperret('ola@eksempel.no'), true);
  t.mock.timers.tick(1);
  assert.equal(limiter.erSperret('ola@eksempel.no'), false);
});

test('FR-8: feil som er eldre enn 15 minutter teller ikke', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-12T10:00:00Z') });
  const limiter = createLoginLimiter();
  for (let i = 0; i < 4; i++) limiter.registrerFeil('ola@eksempel.no');
  t.mock.timers.tick(15 * MIN);
  limiter.registrerFeil('ola@eksempel.no');
  assert.equal(limiter.erSperret('ola@eksempel.no'), false);
});

test('FR-8: vellykket innlogging nullstiller telleren', () => {
  const limiter = createLoginLimiter();
  for (let i = 0; i < 4; i++) limiter.registrerFeil('ola@eksempel.no');
  limiter.nullstill('ola@eksempel.no');
  limiter.registrerFeil('ola@eksempel.no');
  assert.equal(limiter.erSperret('ola@eksempel.no'), false);
});

test('AD-7: gamle oppføringer i telleren ryddes', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-12T10:00:00Z') });
  const limiter = createLoginLimiter();
  limiter.registrerFeil('ola@eksempel.no');
  assert.equal(limiter.antall(), 1);
  t.mock.timers.tick(15 * MIN);
  limiter.rydd();
  assert.equal(limiter.antall(), 0);
});
