// «Ny analyse» uten JavaScript (code review E03, R2). Trykker brukeren «Analyser» før modulen er lastet,
// eller feiler JavaScript, skal skjemaet sendes som POST til API-et. Ellers havner annonsen og filnavnet
// i URL-en, i adresselinja og i nettleserhistorikken. App-loggen fjerner spørrestrengen (lib/log.js).
import { test, expect } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test.beforeEach(async ({ page, baseURL }) => {
  const epost = `uten-js-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`;
  const res = await page.request.post('/api/registrer', {
    data: { epost, passord: 'passord123' },
    headers: { Origin: baseURL },
  });
  expect(res.status()).toBe(201);
});

test('R2: uten JavaScript sendes skjemaet som POST med multipart, og annonsen står ikke i URL-en', async ({ page }) => {
  await page.goto('/ny-analyse');
  await page.getByLabel(/Stillingsannonsen/).fill('Hemmelig annonsetekst som ikke skal i URL-en');

  const [foresporsel] = await Promise.all([
    page.waitForRequest((req) => req.isNavigationRequest() && req.frame() === page.mainFrame() && !req.url().endsWith('/ny-analyse')),
    page.getByRole('button', { name: 'Analyser' }).click(),
  ]);

  expect(foresporsel.method()).toBe('POST');
  expect(new URL(foresporsel.url()).pathname).toBe('/api/analyser');
  expect(foresporsel.url()).not.toContain('Hemmelig');
  expect(foresporsel.headers()['content-type']).toMatch(/^multipart\/form-data/);
});
