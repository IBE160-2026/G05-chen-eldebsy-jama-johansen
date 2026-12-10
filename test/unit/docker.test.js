// Story 1-2: Dockerfile, docker-compose.yml og .dockerignore følger AD-13 og NFR-2/15/16.
// Testen leser filene som tekst. Den kjører ikke Docker, så den virker uten nett og nøkkel (NFR-17).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const les = (fil) => readFileSync(new URL(`../../${fil}`, import.meta.url), 'utf8');
const linjer = (tekst) =>
  tekst
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

test('Dockerfile: Node 22-image, Node-brukeren, HOST=0.0.0.0 og DATA_DIR=/app/data (AD-13)', () => {
  const df = les('Dockerfile');
  assert.match(df, /^FROM node:22\.24\.0-bookworm-slim\s*$/m);
  assert.match(df, /npm ci --omit=dev/);
  assert.match(df, /^ENV .*NODE_ENV=production/m);
  assert.match(df, /^ENV .*DATA_DIR=\/app\/data/m);
  assert.match(df, /^ENV .*HOST=0\.0\.0\.0/m);
  assert.match(df, /^USER node\s*$/m);
  assert.match(df, /^EXPOSE 3000\s*$/m);
  assert.match(df, /^CMD \["node", "server\.js"\]\s*$/m);
});

test('docker-compose.yml: porten bare på 127.0.0.1, valgfri .env og volumet cv-data (NFR-15, NFR-16)', () => {
  const dc = les('docker-compose.yml');
  assert.match(dc, /-\s*"127\.0\.0\.1:3000:3000"/);
  assert.doesNotMatch(dc, /-\s*"?3000:3000"?\s*$/m, 'porten må ikke bindes til alle adresser');
  assert.match(dc, /path: \.env\s*\n\s*required: false/);
  assert.match(dc, /-\s*cv-data:\/app\/data/);
  assert.match(dc, /^volumes:\s*\n\s+cv-data:/m);
});

test('docker-compose.yml: healthcheck mot /api/meta med node, ikke curl (guiden steg 13)', () => {
  const dc = les('docker-compose.yml');
  assert.match(dc, /^\s+healthcheck:\s*$/m);
  assert.match(dc, /test: \["CMD", "node", "-e", ".*\/api\/meta/);
  assert.doesNotMatch(linjer(dc).join('\n'), /curl|wget/, 'slim-imaget har verken curl eller wget');
});

test('.dockerignore holder hemmeligheter, data, tester og dokumentasjon utenfor bildet (NFR-2)', () => {
  const ignorert = new Set(linjer(les('.dockerignore')).map((l) => l.replace(/\/$/, '')));
  for (const sti of ['.env', 'data', 'node_modules', '.git', '.docs', '.logs', 'test']) {
    assert.ok(ignorert.has(sti), `${sti} mangler i .dockerignore`);
  }
  // testdata/ trengs av demomodus og «Prøv med eksempel» (arkitekturen, Dockerfile).
  assert.ok(!ignorert.has('testdata'), 'testdata må være med i bildet');
});
