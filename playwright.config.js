// Playwright starter node server.js med en tom, midlertidig DATA_DIR og uten nøkkel,
// så appen kjører i demomodus (NFR-17, arkitekturen «Testing»). Port 3100, så Docker på 3000 kan kjøre samtidig.
// En andre server på 3101 kjører i Claude-modus med en falsk nøkkel, for sidetekstene som avhenger av modus.
import { defineConfig, devices } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 3100;
const CLAUDE_PORT = 3101;
const dataDir = mkdtempSync(join(tmpdir(), 'cv-assistent-e2e-'));
const claudeDataDir = mkdtempSync(join(tmpdir(), 'cv-assistent-e2e-claude-'));

export default defineConfig({
  testDir: './test/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'node server.js',
      url: `http://127.0.0.1:${PORT}/api/meta`,
      reuseExistingServer: false,
      env: {
        PORT: String(PORT),
        HOST: '127.0.0.1',
        DATA_DIR: dataDir,
        ANTHROPIC_API_KEY: '',
      },
    },
    // Claude-modus med en falsk nøkkel: teksten om Anthropic (FR-40, story 6-2) og ventetilstanden og
    // KI-feil (FR-29, FR-30, story 4-2). KI_KLIENT=stub gir en treg stub i stedet for Claude, så ingenting
    // går ut på nettet (NFR-17). Stubben godtas bare med NODE_ENV=test (lib/config.js).
    {
      command: 'node server.js',
      url: `http://127.0.0.1:${CLAUDE_PORT}/api/meta`,
      reuseExistingServer: false,
      env: {
        PORT: String(CLAUDE_PORT),
        HOST: '127.0.0.1',
        DATA_DIR: claudeDataDir,
        ANTHROPIC_API_KEY: 'sk-ant-falsk-nokkel-for-test',
        NODE_ENV: 'test',
        KI_KLIENT: 'stub',
      },
    },
  ],
});
