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

// De beskyttede sidene krever innlogging (FR-10, story 2-1). page.request deler cookies med siden.
test.beforeEach(async ({ page, baseURL }) => {
  const epost = `banner-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`;
  const res = await page.request.post('/api/registrer', {
    data: { epost, passord: 'passord123' },
    headers: { Origin: baseURL },
  });
  expect(res.status()).toBe(201);
});

for (const sti of SIDER) {
  test(`FR-2: demobanneret synes på ${sti}`, async ({ page }) => {
    await page.goto(sti);
    await expect(page).toHaveURL(new RegExp(`${sti}$`));
    await expect(page.locator('header').getByText(BANNERTEKST)).toBeVisible();
  });
}
