// Story 3-2 i nettleseren: annonsen og tonen står igjen ved avvisning, og gyldig input gir en analyse
// (FR-17, FR-19, M12). Serveren sjekker alt på nytt (test/api/ny-analyse.test.js).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';

const ROOT = join(import.meta.dirname, '..', '..');
const SETT_1 = join(ROOT, 'testdata', 'sett-1-utvikler');
const ANNONSE = readFileSync(join(SETT_1, 'annonse.txt'), 'utf8');

test.beforeEach(async ({ page }) => {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill('sensor@eksempel.no');
  await page.getByLabel('Passord').fill('Testbruker123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
});

test('FR-19: avvist fil lar annonsen og tonen «formell» stå igjen, og fokus går til CV-feltet', async ({ page }) => {
  await page.getByLabel('Velg CV-fil').setInputFiles(join(ROOT, 'test', 'fixtures', 'bilde.pdf'));
  await page.getByLabel(/Stillingsannonsen/).fill(ANNONSE);
  await page.getByLabel('Formell').check();
  await page.getByRole('button', { name: 'Analyser' }).click();

  await expect(page.getByText('Fant ingen tekst i PDF-en. Prøv en PDF med tekst eller en TXT-fil.')).toBeVisible();
  await expect(page).toHaveURL(/\/ny-analyse$/);
  await expect(page.getByLabel(/Stillingsannonsen/)).toHaveValue(ANNONSE);
  await expect(page.getByLabel('Formell')).toBeChecked();
  await expect(page.getByLabel('Velg CV-fil')).toBeFocused();
  await expect(page.getByLabel('Velg CV-fil')).toHaveAttribute('aria-invalid', 'true');
});

test('FR-17 og M12: for kort annonse gir M3 i nettleseren, og tomt skjema gir M12 på CV-feltet først', async ({ page }) => {
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page.getByText('Velg en CV-fil.')).toBeVisible();
  await expect(page.getByText('Lim inn annonsen.')).toBeVisible();
  await expect(page.getByLabel('Velg CV-fil')).toBeFocused();

  await page.getByLabel('Velg CV-fil').setInputFiles(join(SETT_1, 'cv.txt'));
  await page.getByLabel(/Stillingsannonsen/).fill('a'.repeat(99));
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page.getByText('Annonsen er for kort. Lim inn minst 100 tegn.')).toBeVisible();
  await expect(page.getByLabel(/Stillingsannonsen/)).toBeFocused();
  await expect(page.getByLabel(/Stillingsannonsen/)).toHaveValue('a'.repeat(99));
});

test('Rute: gyldig CV og annonse fra sett 1 gir en ny analyse og går til /analyse/:id', async ({ page }) => {
  await page.getByLabel('Velg CV-fil').setInputFiles(join(SETT_1, 'cv.pdf'));
  await page.getByLabel(/Stillingsannonsen/).fill(ANNONSE);
  await expect(page.getByText(/\/ 10 000 tegn/)).toBeVisible();
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);
});
