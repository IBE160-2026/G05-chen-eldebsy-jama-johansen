import test from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../../lib/config.js';

test('FR-1: uten ANTHROPIC_API_KEY er modus demo', () => {
  assert.equal(loadConfig({}).modus, 'demo');
});

test('FR-1: tom eller blank nøkkel gir demo', () => {
  assert.equal(loadConfig({ ANTHROPIC_API_KEY: '' }).modus, 'demo');
  assert.equal(loadConfig({ ANTHROPIC_API_KEY: '   ' }).modus, 'demo');
});

test('FR-1: med nøkkel er modus claude', () => {
  assert.equal(loadConfig({ ANTHROPIC_API_KEY: 'sk-ant-falsk' }).modus, 'claude');
});

test('standardverdier følger arkitekturen (AD-13, miljøvariabler)', () => {
  const config = loadConfig({});
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.port, 3000);
  assert.equal(config.dataDir, './data');
  assert.equal(config.anthropicModel, 'claude-haiku-5-5');
  assert.equal(config.anthropicEffort, 'low');
  assert.equal(config.encryptionKey, '');
});

test('verdier fra miljøet overstyrer standardverdiene', () => {
  const config = loadConfig({
    HOST: '0.0.0.0',
    PORT: '4000',
    DATA_DIR: '/app/data',
    ANTHROPIC_MODEL: 'claude-sonnet-5-5',
    ANTHROPIC_EFFORT: 'medium',
  });
  assert.equal(config.host, '0.0.0.0');
  assert.equal(config.port, 4000);
  assert.equal(config.dataDir, '/app/data');
  assert.equal(config.anthropicModel, 'claude-sonnet-5-5');
  assert.equal(config.anthropicEffort, 'medium');
});

test('konfigurasjonen kan ikke endres mens appen kjører (AD-4)', () => {
  const config = loadConfig({});
  assert.ok(Object.isFrozen(config));
});

test('Story 4-2: KI_KLIENT=stub godtas bare med NODE_ENV=test (arkitekturen, «Testing»)', () => {
  assert.equal(loadConfig({}).kiKlient, null);
  assert.equal(loadConfig({ KI_KLIENT: 'stub' }).kiKlient, null);
  assert.equal(loadConfig({ KI_KLIENT: 'stub', NODE_ENV: 'production' }).kiKlient, null);
  assert.equal(loadConfig({ KI_KLIENT: 'stub', NODE_ENV: 'test' }).kiKlient, 'stub');
  assert.equal(loadConfig({ KI_KLIENT: 'annet', NODE_ENV: 'test' }).kiKlient, null);
});
