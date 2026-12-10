import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from '../helpers/start-app.js';

// Spion på fetch: teller alle kall som ikke går til appen selv på 127.0.0.1.
function spionPaaFetch(t) {
  const ekte = globalThis.fetch;
  const eksterne = [];
  globalThis.fetch = (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input.url);
    if (url.hostname !== '127.0.0.1') eksterne.push(url.href);
    return ekte(input, init);
  };
  t.after(() => {
    globalThis.fetch = ekte;
  });
  return eksterne;
}

test('FR-1: uten .env gir GET /api/meta modus demo', async (t) => {
  const eksterne = spionPaaFetch(t);
  const app = await startApp({ env: {} });
  t.after(() => app.close());

  const res = await fetch(`${app.url}/api/meta`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { modus: 'demo', innlogget: false });
  assert.deepEqual(eksterne, [], 'ingen kall ut i demomodus (NFR-9)');
});

test('FR-1: med falsk nøkkel er modus claude, og ingen kall går ut', async (t) => {
  const eksterne = spionPaaFetch(t);
  const app = await startApp({ env: { ANTHROPIC_API_KEY: 'sk-ant-falsk-nokkel' } });
  t.after(() => app.close());

  const res = await fetch(`${app.url}/api/meta`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { modus: 'claude', innlogget: false });
  assert.deepEqual(eksterne, []);
});

test('ukjent /api-rute gir 404 i feilformatet med sesjon, og 401 uten (FR-10)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  assert.equal((await fetch(`${app.url}/api/finnes-ikke`)).status, 401);

  const cookie = await app.registrer();
  const res = await fetch(`${app.url}/api/finnes-ikke`, { headers: { Cookie: cookie } });
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.feil.kode, 'ikke_funnet');
  assert.equal(typeof body.feil.melding, 'string');
});

test('NFR-3: request-body og id havner aldri i loggen', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await fetch(`${app.url}/api/meta`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ cv: 'HEMMELIG-CV-TEKST Sara Nguyen Lie' }),
  });
  await fetch(`${app.url}/analyse/q3XvAbCdEfGhIjKlMnOpQr`);

  const logg = app.logLines.join('\n');
  assert.ok(app.logLines.length >= 2);
  assert.ok(!logg.includes('HEMMELIG'));
  assert.ok(!logg.includes('Sara'));
  assert.ok(!logg.includes('q3XvAbCdEfGhIjKlMnOpQr'));
  assert.ok(logg.includes('/analyse/:id'));
});
