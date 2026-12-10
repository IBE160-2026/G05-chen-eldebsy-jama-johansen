// FR-2 i nettleseren: demobanneret synes på alle seks sidene når appen kjører uten nøkkel.
// Playwright-delen av FR-2 ble utsatt fra 1-1 til 1-2, der Playwright settes opp.
import { test, expect } from '@playwright/test';

const SIDER = ['/logg-inn', '/registrer', '/ny-analyse', '/analyse/q3XvAbCdEfGhIjKlMnOpQr', '/historikk', '/personvern'];
const BANNERTEKST = 'Demomodus: appen viser lagrede eksempelsvar. Ingenting sendes til Anthropic.';

test('appen kjører i demomodus uten nøkkel (FR-1)', async ({ request }) => {
  const res = await request.get('/api/meta');
  expect(res.ok()).toBeTruthy();
  expect(await res.json()).toMatchObject({ modus: 'demo' });
});

for (const sti of SIDER) {
  test(`FR-2: demobanneret synes på ${sti}`, async ({ page }) => {
    await page.goto(sti);
    await expect(page.locator('header').getByText(BANNERTEKST)).toBeVisible();
  });
}
