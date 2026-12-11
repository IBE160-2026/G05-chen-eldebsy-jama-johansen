// Story 6-2 i nettleseren: teksten om Anthropic (FR-40), personvernsiden (FR-41) og ingen eksterne kall (NFR-9).
// Demomodus kjører på baseURL (3100). Claude-modus kjører på 3101 med en falsk nøkkel, og der lastes bare sider,
// så ingen KI-kall gjøres (playwright.config.js).
import { test, expect } from '@playwright/test';

const CLAUDE_URL = 'http://127.0.0.1:3101';
const TEKST_DEMO = 'I demomodus sendes ingenting ut. Svaret kommer fra lagrede eksempelsvar.';
const TEKST_CLAUDE = 'CV-en og annonsen sendes til Anthropic (Claude) for analyse.';

async function registrer(page, base = '') {
  const epost = `e2e-personvern-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`;
  await page.goto(`${base}/registrer`);
  await page.getByLabel('E-post').fill(epost);
  await page.getByLabel('Passord').fill('passord123');
  await page.getByRole('button', { name: 'Opprett konto' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
}

test('FR-40: «Ny analyse» i demomodus sier at ingenting sendes ut', async ({ page }) => {
  await registrer(page);
  const boks = page.locator('.infoboks', { hasText: 'Hvor teksten din går' });
  await expect(boks).toBeVisible();
  await expect(boks).toContainText(TEKST_DEMO);
  await expect(page.getByText(TEKST_CLAUDE)).toHaveCount(0);
});

test('FR-40: «Ny analyse» i Claude-modus sier at CV og annonse sendes til Anthropic', async ({ page }) => {
  await registrer(page, CLAUDE_URL);
  const boks = page.locator('.infoboks', { hasText: 'Hvor teksten din går' });
  await expect(boks).toBeVisible();
  await expect(boks).toContainText(TEKST_CLAUDE);
  await expect(page.getByText(TEKST_DEMO)).toHaveCount(0);
});

test('FR-41: «Personvern» uten innlogging har alle punktene, men ikke «Dine data»', async ({ page }) => {
  await page.goto('/personvern');
  const overskrifter = page.getByRole('main').getByRole('heading', { level: 2 });
  await expect(overskrifter).toHaveText([
    'Hva vi lagrer',
    'Kryptert lagring',
    'Hvem som ser teksten',
    'Hvor lenge',
    'Slik sletter du',
    'Hvis nøkkelen går tapt',
  ]);
  const main = page.getByRole('main');
  await expect(main).toContainText('krypteres (AES-256-GCM)');
  await expect(main).toContainText('Med Claude sendes CV-en og annonsen til Anthropic for analyse.');
  await expect(main).toContainText('Dataene ligger til du sletter dem selv.');
  await expect(main).toContainText('Når du er logget inn, finner du «Dine data» nederst på denne siden.');
  await expect(main).toContainText('Mister appen krypteringsnøkkelen, kan dataene ikke leses igjen.');
  await expect(page.getByRole('heading', { name: 'Dine data' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Slett konto' })).toHaveCount(0);
});

test('FR-41: «Personvern» med innlogging har «Dine data» til slutt', async ({ page }) => {
  await registrer(page);
  await page.goto('/personvern');
  const overskrifter = page.getByRole('main').getByRole('heading', { level: 2 });
  await expect(overskrifter).toHaveCount(7);
  await expect(overskrifter.last()).toHaveText('Dine data');
});

test('NFR-9: ingen side i demomodus sender forespørsler til andre domener', async ({ page, baseURL }) => {
  const egen = new URL(baseURL).origin;
  const andre = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.protocol.startsWith('http') && url.origin !== egen) andre.push(req.url());
  });

  for (const sti of ['/logg-inn', '/registrer', '/personvern']) {
    await page.goto(sti, { waitUntil: 'networkidle' });
  }
  await registrer(page);
  for (const sti of ['/ny-analyse', '/historikk', '/analyse/q3XvAbCdEfGhIjKlMnOpQr', '/personvern']) {
    await page.goto(sti, { waitUntil: 'networkidle' });
  }

  expect(andre).toEqual([]);
});
