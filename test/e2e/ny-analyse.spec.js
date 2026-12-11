// Story 3-2 i nettleseren: annonsen og tonen står igjen ved avvisning, og gyldig input gir en analyse
// (FR-17, FR-19, M12). Serveren sjekker alt på nytt (test/api/ny-analyse.test.js).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';

const ROOT = join(import.meta.dirname, '..', '..');
const SETT_1 = join(ROOT, 'testdata', 'sett-1-utvikler');
// Tekstfeltet i nettleseren har alltid LF. .gitattributes gir LF i testdata, men en klon som ble sjekket ut
// før den regelen, kan fortsatt ha CRLF til fila sjekkes ut på nytt (code review E03, R5).
const ANNONSE = readFileSync(join(SETT_1, 'annonse.txt'), 'utf8').replace(/\r\n?/g, '\n');

/** Telleren slik EXPERIENCE.md viser den: tegn etter trim, slik grensen telles (code review E03, R3). */
const tellertekst = (tekst) => `${[...tekst.trim()].length.toLocaleString('nb-NO')} / 10 000 tegn (minst 100)`;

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

// Faste verdier, så testen ikke bare gjentar formelen i ny-analyse.js (gjennomgang av rettelsene, R3).
test('R3: telleren viser 0 fra start og teller uten mellomrom rundt teksten', async ({ page }) => {
  const teller = page.locator('#annonse-teller');
  await expect(teller).toHaveText('0 / 10 000 tegn (minst 100)');
  await page.getByLabel(/Stillingsannonsen/).fill(`  \n${'a'.repeat(1_284)}\n  `);
  await expect(teller).toHaveText('1 284 / 10 000 tegn (minst 100)');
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
  await expect(page.locator('#annonse-teller')).toHaveText(tellertekst(ANNONSE));
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);
});

// Story 3-3: «Prøv med eksempel» og tone (FR-21, FR-22, UX-5).

test('FR-22: skjemaet åpnes med Nøytral valgt', async ({ page }) => {
  await expect(page.getByRole('group', { name: /Tone i brevforslagene/ })).toBeVisible();
  await expect(page.getByLabel('Nøytral')).toBeChecked();
  await expect(page.getByLabel('Formell')).not.toBeChecked();
  await expect(page.getByLabel('Personlig')).not.toBeChecked();
});

test('FR-21: «Prøv med eksempel» + «Analyser» lagrer en ny analyse av sett 1 uten opplasting', async ({ page }) => {
  await page.getByRole('button', { name: 'Prøv med eksempel' }).click();
  await expect(page.getByText('Eksempel-CV: Sara Nguyen Lie (testsett 1)')).toBeVisible();
  await expect(page.getByLabel(/Stillingsannonsen/)).toHaveValue(ANNONSE);
  await expect(page.locator('#annonse-teller')).toHaveText(tellertekst(ANNONSE));
  await expect(page.getByLabel('Velg CV-fil')).toBeHidden();
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);

  // Analysen hentes med id-en fra URL-en. Å telle analysene ville bommet når andre testfiler lager
  // analyser for testbrukeren samtidig.
  const id = new URL(page.url()).pathname.split('/').pop();
  const res = await page.request.get(`/api/analyser/${id}`);
  expect(res.status()).toBe(200);
  expect((await res.json()).stillingstittel).toBe('Sommerutvikler – web');
});

test('FR-21: «Bruk egen fil» viser filvalget igjen, og da kreves en fil', async ({ page }) => {
  await page.getByRole('button', { name: 'Prøv med eksempel' }).click();
  await page.getByRole('button', { name: 'Bruk egen fil' }).click();
  await expect(page.getByText('Eksempel-CV: Sara Nguyen Lie (testsett 1)')).toBeHidden();
  await expect(page.getByLabel('Velg CV-fil')).toBeVisible();
  await expect(page.getByLabel('Velg CV-fil')).toBeFocused();
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page.getByText('Velg en CV-fil.')).toBeVisible();
});

// Code review E03, A1: når sesjonen er borte, sender «Ny analyse» brukeren til «Logg inn», som de andre
// sidene gjør (EXPERIENCE.md, «Utløpt sesjon»). Mahad avgjorde dette 2026-12-11.
test('A1: «Analyser» uten gyldig sesjon sender brukeren til «Logg inn»', async ({ page, context }) => {
  await page.getByRole('button', { name: 'Prøv med eksempel' }).click();
  await expect(page.getByText('Eksempel-CV: Sara Nguyen Lie (testsett 1)')).toBeVisible();
  await context.clearCookies();
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);
});

test('A1: «Prøv med eksempel» uten gyldig sesjon sender også brukeren til «Logg inn»', async ({ page, context }) => {
  await context.clearCookies();
  await page.getByRole('button', { name: 'Prøv med eksempel' }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);
});
