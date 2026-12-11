// Story 5-1 i nettleseren: KI-forslag ved kravene (FR-32), brevforslag med kravnumre i valgt tone (FR-33)
// og lenken «Hopp til brevutkast» (UX-3). Testet med sett 1 (utvikler) og sett 3 (butikk).
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const ROOT = join(import.meta.dirname, '..', '..');
const SETT_3 = join(ROOT, 'testdata', 'sett-3-butikkmedarbeider');
const KI_TEKST = 'Huk av det du vil bruke. Utkastet består bare av teksten du velger. Appen skriver ikke noe nytt.';

test.beforeEach(async ({ page }) => {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill('sensor@eksempel.no');
  await page.getByLabel('Passord').fill('Testbruker123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
});

/** Id-en til testbrukerens eksempelanalyse av sett 1 (seedet med tone nøytral). */
async function eksempelId(page) {
  const analyser = await (await page.request.get('/api/analyser')).json();
  return analyser.findLast((a) => a.stillingstittel === 'Sommerutvikler – web').id;
}

const kravkort = (page) => page.locator('#kravkort article');
const brevforslag = (page) => page.locator('#brevforslag li');

test('FR-33: sett 1 viser 6 brevforslag med kravnumre under én felles KI-merking', async ({ page }) => {
  await page.goto(`/analyse/${await eksempelId(page)}`);

  const seksjon = page.getByRole('region', { name: 'Forslag til søknadsbrevet (6)' });
  await expect(seksjon.getByRole('heading', { level: 2 })).toHaveText('Forslag til søknadsbrevet (6)');
  await expect(seksjon.locator('.ai-boks')).toHaveCount(1);
  await expect(seksjon.locator('.ai-boks')).toContainText('Forslag fra KI');
  await expect(seksjon.locator('.ai-boks')).toContainText(KI_TEKST);

  await expect(brevforslag(page)).toHaveCount(6);
  await expect(brevforslag(page).locator('.meta')).toHaveText([
    'Bygger på krav 1', 'Bygger på krav 2', 'Bygger på krav 3', 'Bygger på krav 4', 'Bygger på krav 6', 'Bygger på krav 8',
  ]);
  await expect(brevforslag(page).first()).toContainText('Jeg studerer bachelor i IT og digitalisering ved Fjordvik høgskole');
});

test('FR-32: KI-boks ved krav 6 (delvis) og ved krav 5 og 7 (mangler), og ingen ved de dekkede', async ({ page }) => {
  await page.goto(`/analyse/${await eksempelId(page)}`);
  await expect(kravkort(page)).toHaveCount(8);
  await expect(page.locator('#kravkort .ai-boks')).toHaveCount(3);
  for (const nr of [5, 6, 7]) {
    const boks = kravkort(page).nth(nr - 1).locator('.ai-boks');
    await expect(boks).toHaveCount(1);
    await expect(boks.locator('.ai-etikett')).toHaveText('Forslag fra KI');
  }
  await expect(kravkort(page).nth(5).locator('.ai-boks')).toContainText('Skriv hvilket API værappen henter data fra');
  await expect(kravkort(page).nth(4).locator('.ai-boks')).toContainText('Lag et lite prosjekt i React');
  for (const nr of [1, 2, 3, 4, 8]) await expect(kravkort(page).nth(nr - 1).locator('.ai-boks')).toHaveCount(0);
});

const M20 = 'KI-en ga ikke noe forslag for dette kravet.';

test('FR-32 (A2): et krav som er satt ned til delvis uten forslag fra KI-en, viser M20 fra appen og ingen KI-boks', async ({ page }) => {
  const id = await eksempelId(page);
  await page.route(`**/api/analyser/${id}`, async (route) => {
    const svar = await (await route.fetch()).json();
    Object.assign(svar.krav[1], { status: 'delvis', sitat: null, sitatIkkeBekreftet: true, forslag: null });
    Object.assign(svar.krav[6], { forslag: null });
    await route.fulfill({ json: svar });
  });
  await page.goto(`/analyse/${id}`);
  const andre = kravkort(page).nth(1);
  await expect(andre.getByText('Sitatet kunne ikke bekreftes i CV-en')).toBeVisible();
  await expect(andre.locator('.ai-boks')).toHaveCount(0);
  await expect(andre.getByText(M20, { exact: true })).toBeVisible();
  // Det samme for et krav som mangler (krav 7) uten neste steg fra KI-en.
  await expect(kravkort(page).nth(6).locator('.ai-boks')).toHaveCount(0);
  await expect(kravkort(page).nth(6).getByText(M20, { exact: true })).toBeVisible();
  // Dekkede krav får verken KI-boks eller M20.
  await expect(kravkort(page).nth(0).getByText(M20)).toHaveCount(0);
  await expect(page.getByText(M20, { exact: true })).toHaveCount(2);
});

test('UX-3: «Hopp til brevutkast ↓» flytter fokus til «Forslag til søknadsbrevet»', async ({ page }) => {
  await page.goto(`/analyse/${await eksempelId(page)}`);
  const lenke = page.getByRole('link', { name: 'Hopp til brevutkast ↓' });
  await expect(lenke).toBeVisible();
  await lenke.click();
  await expect(page.getByRole('heading', { level: 2, name: /^Forslag til søknadsbrevet/ })).toBeFocused();

  // Med tastaturet også (FR-42).
  await page.reload();
  await page.getByRole('link', { name: 'Hopp til brevutkast ↓' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 2, name: /^Forslag til søknadsbrevet/ })).toBeFocused();
});

test('FR-33, OQ-6, NFR-11: sett 3 med tone formell viser «Tone: nøytral» og brevforslag uten truckførerbevis', async ({ page }) => {
  await page.getByLabel('Velg CV-fil').setInputFiles(join(SETT_3, 'cv.txt'));
  await page.getByLabel(/Stillingsannonsen/).fill(readFileSync(join(SETT_3, 'annonse.txt'), 'utf8'));
  await page.getByLabel('Formell').check();
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);

  await expect(page.getByText(/· Tone: nøytral$/)).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Forslag til søknadsbrevet (6)' })).toBeVisible();
  await expect(brevforslag(page)).toHaveCount(6);
  for (const tekst of await brevforslag(page).allTextContents()) expect(tekst).not.toMatch(/truck|T1/i);
  // Krav 7 og 8 mangler: ingen brevforslag bygger på dem, men begge har neste steg.
  for (const meta of await brevforslag(page).locator('.meta').allTextContents()) expect(meta).not.toMatch(/\b[78]\b/);
  await expect(kravkort(page).nth(7).locator('.ai-boks')).toContainText('Truckførerbevis T1 kan tas som kurs');
});

test('R5: KI-tekst med HTML i et forslag og et brevforslag vises som tekst og blir aldri HTML', async ({ page }) => {
  const id = await eksempelId(page);
  const ondHtml = '<img src="x" onerror="window.angrepet = true">';
  await page.route(`**/api/analyser/${id}`, async (route) => {
    const svar = await route.fetch();
    const analyse = await svar.json();
    analyse.krav[5].forslag = `Forslag ${ondHtml}`;
    analyse.brevforslag[0].tekst = `Brev ${ondHtml}`;
    await route.fulfill({ response: svar, json: analyse });
  });
  await page.goto(`/analyse/${id}`);

  await expect(kravkort(page).nth(5).locator('.ai-boks')).toContainText(`Forslag ${ondHtml}`);
  await expect(page.getByRole('checkbox', { name: `Brev ${ondHtml}` })).toBeAttached();
  await expect(page.locator('#resultat img')).toHaveCount(0);
  expect(await page.evaluate(() => window.angrepet)).toBeUndefined();
});

const M11 = 'Dette er et eksempelsvar. Det gjelder ikke CV-en du lastet opp.';

test('FR-4 (A1): eksempelsvaret har M11 også over brevforslagene, over KI-boksen', async ({ page }) => {
  await page.getByLabel('Velg CV-fil').setInputFiles(join(ROOT, 'test', 'fixtures', 'ikke-testsett-cv.txt'));
  await page.getByLabel(/Stillingsannonsen/).fill(readFileSync(join(ROOT, 'testdata', 'sett-1-utvikler', 'annonse.txt'), 'utf8'));
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);

  await expect(page.getByText(M11, { exact: true })).toHaveCount(2);
  const seksjon = page.locator('section[aria-labelledby="brev"]');
  const m11 = seksjon.getByText(M11, { exact: true });
  await expect(m11).toBeVisible();
  const [m11Boks, kiBoks] = await Promise.all([m11.boundingBox(), seksjon.locator('.ai-boks').boundingBox()]);
  expect(m11Boks.y).toBeLessThan(kiBoks.y);
});

test('FR-4 (A1): en analyse som ikke er et eksempelsvar, har ingen M11 ved brevforslagene', async ({ page }) => {
  await page.goto(`/analyse/${await eksempelId(page)}`);
  await expect(brevforslag(page)).toHaveCount(6);
  await expect(page.getByText(M11)).toHaveCount(0);
});
