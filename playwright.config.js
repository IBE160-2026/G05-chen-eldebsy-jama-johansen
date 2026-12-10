// Playwright starter node server.js med en tom, midlertidig DATA_DIR og uten nøkkel,
// så appen kjører i demomodus (NFR-17, arkitekturen «Testing»). Port 3100, så Docker på 3000 kan kjøre samtidig.
import { defineConfig, devices } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 3100;
const dataDir = mkdtempSync(join(tmpdir(), 'cv-assistent-e2e-'));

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
  webServer: {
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
});
