// FR-29 og FR-30 i nettleseren (story 4-2). Serveren på 3101 kjører i Claude-modus med KI_KLIENT=stub
// (playwright.config.js): en treg stub som svarer etter 1,5 s og aldri går ut på nettet (NFR-17).
// Står «stub-ki-feil» i annonsen, kaster stubben en KI-feil (test/helpers/stub-klient.js).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';

const ROOT = join(import.meta.dirname, '..', '..');
// Tekstfeltet gjør CRLF om til LF. Med core.autocrlf=true på Windows har fila CRLF.
const ANNONSE = readFileSync(join(ROOT, 'testdata', 'sett-1-utvikler', 'annonse.txt'), 'utf8').replace(/\r\n/g, '\n');
const VENTETEKST = 'Analyserer … dette kan ta opptil 30 sekunder';
const M6 = 'Analysen kunne ikke gjøres nå. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen om litt.';

test.use({ baseURL: 'http://127.0.0.1:3101' });

test.beforeEach(async ({ page }) => {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill('sensor@eksempel.no');
  await page.getByLabel('Passord').fill('Testbruker123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
  await page.getByRole('button', { name: 'Prøv med eksempel' }).click();
  await expect(page.getByText('Eksempel-CV: Sara Nguyen Lie (testsett 1)')).toBeVisible();
});

test('FR-30: mens analysen pågår, vises spinner og ventetekst i role="status", og feltene er låst', async ({ page }) => {
  await page.getByRole('button', { name: 'Analyser' }).click();

  const status = page.getByRole('status').filter({ hasText: VENTETEKST });
  await expect(status).toBeVisible();
  const knapp = page.locator('#analyse-skjema button[type="submit"]');
  await expect(knapp).toBeDisabled();
  await expect(knapp).toContainText('Analyserer …');
  await expect(knapp.locator('.spinner')).toBeVisible();
  await expect(page.getByLabel(/Stillingsannonsen/)).toHaveAttribute('readonly', '');
  for (const tone of ['Formell', 'Nøytral', 'Personlig']) await expect(page.getByLabel(tone)).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Bruk egen fil' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Prøv med eksempel' })).toBeDisabled();
  await expect(page.locator('#analyse-skjema')).toHaveAttribute('aria-busy', 'true');

  // Svaret kommer, og nettleseren går til resultatet.
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);
  await expect(page.getByText('69 %')).toBeVisible();
});

test('FR-29: KI-feil viser M6 øverst i skjemaet med «Prøv igjen», og annonsen, tonen og CV-en står igjen', async ({ page }) => {
  const annonseMedFeil = `${ANNONSE}\nstub-ki-feil`;
  await page.getByLabel(/Stillingsannonsen/).fill(annonseMedFeil);
  await page.getByLabel('Personlig').check();
  await page.getByRole('button', { name: 'Analyser' }).click();

  const feilboks = page.locator('#skjemafeil');
  await expect(feilboks).toContainText(M6);
  await expect(page).toHaveURL(/\/ny-analyse$/);
  const provIgjen = feilboks.getByRole('button', { name: 'Prøv igjen' });
  await expect(provIgjen).toBeFocused();

  // Feilboksen står øverst i skjemaet (EXPERIENCE.md, «KI-feil»), før CV-delen.
  const forst = await page.locator('#analyse-skjema > *').first().getAttribute('id');
  expect(forst).toBe('skjemafeil');

  // Alt brukeren fylte inn, står igjen, og feltene er låst opp.
  await expect(page.getByLabel(/Stillingsannonsen/)).toHaveValue(annonseMedFeil);
  await expect(page.getByLabel(/Stillingsannonsen/)).not.toHaveAttribute('readonly', '');
  await expect(page.getByLabel('Personlig')).toBeChecked();
  await expect(page.getByLabel('Personlig')).toBeEnabled();
  await expect(page.getByText('Eksempel-CV: Sara Nguyen Lie (testsett 1)')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: VENTETEKST })).toHaveCount(0);

  // «Prøv igjen» sender skjemaet på nytt. Uten feilen i annonsen går det bra.
  await page.getByLabel(/Stillingsannonsen/).fill(ANNONSE);
  await provIgjen.click();
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);
  await expect(page.getByText('Tone: personlig')).toBeVisible();
});
