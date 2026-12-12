// Story 4-1 i nettleseren: resultatsiden med score, kravkort, sitater og filter (FR-23–FR-27, UX-2, NFR-7).
// Testbrukerens eksempelanalyse av sett 1 åpnes, slik storyen sier (parallell sprintplan).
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

/** Id-en til testbrukerens eksempelanalyse av sett 1. */
async function eksempelId(page) {
  const analyser = await (await page.request.get('/api/analyser')).json();
  // Den eldste med tittelen er den fra oppstarten. Andre specer lager nyere på testbrukeren, og noen slettes igjen.
  return analyser.findLast((a) => a.stillingstittel === 'Sommerutvikler – web').id;
}

const kort = (page) => page.locator('#kravkort article');

test('FR-23, FR-24, FR-26: sett 1 viser 69 %, 8 krav og 2 med «Ingen dekning i CV-en»', async ({ page }) => {
  await page.goto(`/analyse/${await eksempelId(page)}`);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sommerutvikler – web');
  await expect(page).toHaveTitle('Sommerutvikler – web – CV-assistenten');
  await expect(page.getByText(/^Analysert \d{2}\.\d{2}\.\d{4} · Tone: nøytral$/)).toBeVisible();
  await expect(page.getByText('69 %')).toBeVisible();
  await expect(page.getByText('Match-score: 69 prosent. 5 dekket, 1 delvis, 2 mangler.')).toBeAttached();
  await expect(page.getByRole('heading', { level: 2, name: 'Krav i annonsen (8)' })).toBeVisible();

  await expect(kort(page)).toHaveCount(8);
  await expect(page.getByText('Ingen dekning i CV-en')).toHaveCount(2);
  // 6 krav med sitat (5 dekket og 1 delvis), hvert med «Sitat fra CV-en:».
  await expect(page.locator('#kravkort blockquote')).toHaveCount(6);
  const forste = kort(page).first();
  await expect(forste.getByRole('heading', { level: 3 })).toHaveText('1. Studerer informatikk, IT eller tilsvarende på bachelornivå');
  await expect(forste.getByText('Dekket', { exact: true })).toBeVisible();
  await expect(forste.locator('blockquote')).toContainText('Sitat fra CV-en:');
  await expect(forste.locator('blockquote')).toContainText('Bachelor i IT og digitalisering, Fjordvik høgskole');
  await expect(forste.getByText(/^ATS-relevans: høy – /)).toBeVisible();
  // Ingen merknader på en vanlig analyse.
  await expect(page.getByText('Dette er et eksempelsvar. Det gjelder ikke CV-en du lastet opp.')).toHaveCount(0);
});

test('UX-2: filteret «Mangler» viser krav 5 og 7, sier «Viser 2 av 8 krav», og «Alle» viser alle igjen', async ({ page }) => {
  await page.goto(`/analyse/${await eksempelId(page)}`);
  const filter = page.getByRole('group', { name: 'Vis krav med status' });
  await expect(filter.getByRole('button', { name: 'Alle (8)' })).toHaveAttribute('aria-pressed', 'true');

  await filter.getByRole('button', { name: /Mangler \(2\)/ }).click();
  await expect(filter.getByRole('button', { name: /Mangler \(2\)/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(filter.getByRole('button', { name: 'Alle (8)' })).toHaveAttribute('aria-pressed', 'false');
  await expect(kort(page).filter({ visible: true })).toHaveCount(2);
  await expect(kort(page).filter({ visible: true }).getByRole('heading', { level: 3 })).toHaveText([/^5\. /, /^7\. /]);
  await expect(page.getByRole('status').filter({ hasText: 'Viser 2 av 8 krav' })).toBeAttached();

  await filter.getByRole('button', { name: /Delvis \(1\)/ }).click();
  await expect(kort(page).filter({ visible: true })).toHaveCount(1);

  await filter.getByRole('button', { name: 'Alle (8)' }).click();
  await expect(kort(page).filter({ visible: true })).toHaveCount(8);
});

test('UX-2, M19: et filter uten treff viser «Ingen krav har status delvis.»', async ({ page }) => {
  const id = await eksempelId(page);
  // Sett 1 har alle tre statusene, så svaret stubbes uten delvis-krav.
  await page.route(`**/api/analyser/${id}`, async (route) => {
    const svar = await (await route.fetch()).json();
    svar.krav = svar.krav.filter((k) => k.status !== 'delvis');
    svar.antall = { ...svar.antall, delvis: 0 };
    await route.fulfill({ json: svar });
  });
  await page.goto(`/analyse/${id}`);
  await page.getByRole('button', { name: /Delvis \(0\)/ }).click();
  await expect(kort(page).filter({ visible: true })).toHaveCount(0);
  await expect(page.getByText('Ingen krav har status delvis.')).toBeVisible();

  await page.getByRole('button', { name: /Dekket/ }).click();
  await expect(page.getByText('Ingen krav har status delvis.')).toBeHidden();
});

test('FR-25: et nedjustert krav viser «Sitatet kunne ikke bekreftes i CV-en» og den nye statusen', async ({ page }) => {
  const id = await eksempelId(page);
  await page.route(`**/api/analyser/${id}`, async (route) => {
    const svar = await (await route.fetch()).json();
    Object.assign(svar.krav[1], { status: 'delvis', sitat: null, sitatIkkeBekreftet: true });
    Object.assign(svar.krav[5], { status: 'mangler', sitat: null, sitatIkkeBekreftet: true });
    await route.fulfill({ json: svar });
  });
  await page.goto(`/analyse/${id}`);
  const andre = kort(page).nth(1);
  await expect(andre.getByText('Delvis', { exact: true })).toBeVisible();
  await expect(andre.getByText('Sitatet kunne ikke bekreftes i CV-en')).toBeVisible();
  await expect(andre.locator('blockquote')).toHaveCount(0);
  // Fra delvis til mangler: både FR-24 og FR-25 vises.
  const sjette = kort(page).nth(5);
  await expect(sjette.getByText('Mangler', { exact: true })).toBeVisible();
  await expect(sjette.getByText('Ingen dekning i CV-en')).toBeVisible();
  await expect(sjette.getByText('Sitatet kunne ikke bekreftes i CV-en')).toBeVisible();
});

test('FR-4: en egen CV gir eksempelsvaret med M11 over scoren', async ({ page }) => {
  await page.getByLabel('Velg CV-fil').setInputFiles(join(ROOT, 'test', 'fixtures', 'ikke-testsett-cv.txt'));
  await page.getByLabel(/Stillingsannonsen/).fill(ANNONSE);
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);

  // M11 står også over brevforslagene (A1). Her gjelder det merknaden over scoren.
  const m11 = page.locator('#merknader').getByText('Dette er et eksempelsvar. Det gjelder ikke CV-en du lastet opp.');
  await expect(m11).toBeVisible();
  const [m11Boks, score] = await Promise.all([m11.boundingBox(), page.getByText(/^\d+ %$/).boundingBox()]);
  expect(m11Boks.y).toBeLessThan(score.y);
});

test('FR-18: en analyse med cvAvkortet viser M5 over scoren', async ({ page }) => {
  const id = await eksempelId(page);
  await page.route(`**/api/analyser/${id}`, async (route) => {
    const svar = await (await route.fetch()).json();
    svar.merknader.cvAvkortet = true;
    await route.fulfill({ json: svar });
  });
  await page.goto(`/analyse/${id}`);
  await expect(page.getByText('CV-en er lengre enn 15 000 tegn. Analysen gjelder bare de første 15 000 tegnene.')).toBeVisible();
});

test('NFR-7: en ukjent id viser «Fant ikke analysen» og lenken til historikken', async ({ page }) => {
  await page.goto('/analyse/finnes-ikke-finnes-ikke-1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fant ikke analysen');
  await expect(page.getByRole('link', { name: 'Til analysehistorikken' })).toHaveAttribute('href', '/historikk');
  await expect(kort(page)).toHaveCount(0);
});
