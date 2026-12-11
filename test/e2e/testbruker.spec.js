// Story 2-2 i nettleseren: sensor logger inn med testbrukeren fra README i en tom database (FR-5).
import { test, expect } from '@playwright/test';

test('FR-5: testbrukeren fra README logger inn og har eksempelanalysen av sett 1', async ({ page }) => {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill('sensor@eksempel.no');
  await page.getByLabel('Passord').fill('Testbruker123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);

  // Analysen sjekkes via API-et med samme cookie. Historikksiden er testet i historikk.spec.js (6-1).
  const svar = await page.request.get('/api/analyser');
  expect(svar.status()).toBe(200);
  const analyser = await svar.json();
  expect(analyser.some((a) => a.stillingstittel === 'Sommerutvikler – web')).toBe(true);
});
