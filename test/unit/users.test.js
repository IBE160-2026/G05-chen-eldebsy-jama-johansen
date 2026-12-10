import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openDb } from '../../lib/db.js';
import { createUsers, hashPassord, sjekkHash } from '../../lib/users.js';

test('NFR-5: hashen har formatet scrypt$N$r$p$salt$hash med 16 byte salt og 64 byte nøkkel', async () => {
  const hash = await hashPassord('hemmelig-passord');
  const deler = hash.split('$');
  assert.equal(deler.length, 6);
  assert.deepEqual(deler.slice(0, 4), ['scrypt', '32768', '8', '1']);
  assert.equal(Buffer.from(deler[4], 'base64').length, 16);
  assert.equal(Buffer.from(deler[5], 'base64').length, 64);
  assert.ok(!hash.includes('hemmelig-passord'));
});

test('NFR-5: samme passord gir forskjellig hash (tilfeldig salt)', async () => {
  const a = await hashPassord('samme-passord');
  const b = await hashPassord('samme-passord');
  assert.notEqual(a, b);
});

test('NFR-5: riktig passord godtas og feil passord avvises', async () => {
  const hash = await hashPassord('riktig-passord');
  assert.equal(await sjekkHash('riktig-passord', hash), true);
  assert.equal(await sjekkHash('feil-passord', hash), false);
  assert.equal(await sjekkHash('riktig-passord', 'ikke-en-hash'), false);
});

test('NFR-5: raden i brukere starter med scrypt$ og inneholder ikke passordet', async () => {
  const db = openDb(':memory:');
  const users = createUsers(db);
  const bruker = await users.opprett({ epost: 'Ola@Eksempel.no', passord: 'passord123' });
  assert.ok(bruker.id);

  const rad = db.prepare('SELECT epost, passord_hash FROM brukere').get();
  assert.equal(rad.epost, 'ola@eksempel.no');
  assert.ok(rad.passord_hash.startsWith('scrypt$'));
  assert.ok(!rad.passord_hash.includes('passord123'));
  db.close();
});

test('FR-6: samme e-post to ganger gir null, også med andre store bokstaver', async () => {
  const db = openDb(':memory:');
  const users = createUsers(db);
  assert.ok(await users.opprett({ epost: 'kari@eksempel.no', passord: 'passord123' }));
  assert.equal(await users.opprett({ epost: 'KARI@eksempel.no', passord: 'annet-passord' }), null);
  db.close();
});

test('FR-8: innlogging finner brukeren med riktig passord og gir null ellers', async () => {
  const db = openDb(':memory:');
  const users = createUsers(db);
  const { id } = await users.opprett({ epost: 'per@eksempel.no', passord: 'passord123' });
  assert.deepEqual(await users.loggInn({ epost: ' PER@eksempel.no ', passord: 'passord123' }), { id });
  assert.equal(await users.loggInn({ epost: 'per@eksempel.no', passord: 'feil-passord' }), null);
  assert.equal(await users.loggInn({ epost: 'ukjent@eksempel.no', passord: 'passord123' }), null);
  db.close();
});

test('NFR-5: lib/users.js sammenligner hashene med timingSafeEqual', () => {
  const kilde = readFileSync(new URL('../../lib/users.js', import.meta.url), 'utf8');
  assert.match(kilde, /timingSafeEqual\(/);
});
