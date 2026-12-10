// Story 3-1 i nettleseren: CV-feltet viser M1 og M2 med tekstene fra lib/messages.js (FR-14, FR-15).
// Filtypen og PDF-ene sjekkes på serveren (test/unit/cv-text.test.js), og innsendingen kommer i 3-2.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill('sensor@eksempel.no');
  await page.getByLabel('Passord').fill('Testbruker123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
});

test('FR-14 og FR-15: tom fil gir M1, for stor fil gir M2, og en god fil fjerner feilen', async ({ page }) => {
  const cv = page.getByLabel('Velg CV-fil');
  await expect(page.getByText('PDF eller TXT, maks 5 MB')).toBeVisible();

  await cv.setInputFiles({ name: 'tom.txt', mimeType: 'text/plain', buffer: Buffer.alloc(0) });
  await expect(page.getByText('Filen er tom. Velg en CV-fil med innhold.')).toBeVisible();
  await expect(cv).toHaveAttribute('aria-invalid', 'true');
  await expect(cv).toBeFocused();

  await cv.setInputFiles({ name: 'stor.txt', mimeType: 'text/plain', buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 'a') });
  await expect(page.getByText('Filen er for stor. Grensen er 5 MB.')).toBeVisible();
  await expect(page.getByText('Filen er tom. Velg en CV-fil med innhold.')).toHaveCount(0);

  await cv.setInputFiles({ name: 'cv.txt', mimeType: 'text/plain', buffer: Buffer.from('Ærlig, økonomi, Åse') });
  await expect(page.locator('.err')).toHaveCount(0);
  await expect(cv).not.toHaveAttribute('aria-invalid', 'true');
});
