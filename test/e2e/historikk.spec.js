// Story 6-1 i nettleseren: analysehistorikken med åpne, slett én (D1) og slett alle (D2), også fra «Dine data»
// (FR-36–FR-39, Flow 5, UX-4, UX-9). Testene som sletter, bruker en ny bruker, så testbrukerens
// eksempelanalyse står igjen for de andre testene.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';

const ROOT = join(import.meta.dirname, '..', '..');
const PASSORD = 'passord123';
const M14 = 'Du har ingen analyser ennå.';
const M16 = 'Analysen er slettet.';
const M17 = 'Alle analysene dine er slettet.';

const sett = (navn) => ({
  cv: readFileSync(join(ROOT, 'testdata', navn, 'cv.txt')),
  annonse: readFileSync(join(ROOT, 'testdata', navn, 'annonse.txt'), 'utf8'),
});
const SETT_1 = sett('sett-1-utvikler');
const SETT_3 = sett('sett-3-butikkmedarbeider');

async function nyBruker(page) {
  await page.goto('/registrer');
  await page.getByLabel('E-post').fill(`e2e-historikk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`);
  await page.getByLabel('Passord').fill(PASSORD);
  await page.getByRole('button', { name: 'Opprett konto' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
}

/** Lager en analyse gjennom API-et med nettleserens cookie og riktig Origin (AD-7). */
async function nyAnalyse(page, { cv, annonse }) {
  const baseURL = new URL(page.url()).origin;
  const res = await page.request.post('/api/analyser', {
    headers: { Origin: baseURL },
    multipart: { cv: { name: 'cv.txt', mimeType: 'text/plain', buffer: cv }, annonse },
  });
  expect(res.status()).toBe(201);
  return (await res.json()).id;
}

const rader = (page) => page.locator('#historikk tbody tr');
const status = (page, tekst) => page.getByRole('status').filter({ hasText: tekst });

test('FR-36, FR-37: historikken viser egne analyser nyeste først, og stillingen åpner analysen', async ({ page }) => {
  await nyBruker(page);
  const forste = await nyAnalyse(page, SETT_1);
  await nyAnalyse(page, SETT_3);
  await page.getByRole('link', { name: 'Analysehistorikk' }).click();
  await expect(page).toHaveURL(/\/historikk$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Analysehistorikk' })).toBeVisible();

  const tabell = page.getByRole('table');
  await expect(tabell.getByRole('columnheader')).toHaveText(['Dato', 'Stilling', 'Match', 'Handling']);
  await expect(rader(page)).toHaveCount(2);
  await expect(rader(page).nth(0)).toContainText('Butikkmedarbeider – deltid');
  await expect(rader(page).nth(0)).toContainText('63 %');
  await expect(rader(page).nth(1)).toContainText('Sommerutvikler – web');
  await expect(rader(page).nth(1)).toContainText('69 %');
  await expect(rader(page).nth(1)).toContainText(/\d{2}\.\d{2}\.\d{4}/);

  await page.getByRole('link', { name: 'Sommerutvikler – web' }).click();
  await expect(page).toHaveURL(new RegExp(`/analyse/${forste}$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sommerutvikler – web');
  await expect(page.locator('#brevforslag li')).toHaveCount(6);
});

test('FR-36: en ny bruker ser M14 med lenken «Start en ny analyse», og ingen «Slett alle analyser»', async ({ page }) => {
  await nyBruker(page);
  await page.goto('/historikk');
  await expect(page.getByText(M14)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start en ny analyse' })).toHaveAttribute('href', '/ny-analyse');
  await expect(page.getByRole('table')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Slett alle analyser' })).toHaveCount(0);
});

test('FR-38: «Avbryt» og Esc i D1 sletter ingenting, og fokus går tilbake til «Slett»', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/historikk');
  const slett = page.getByRole('button', { name: 'Slett Sommerutvikler – web' });

  await slett.click();
  const dialog = page.getByRole('dialog', { name: 'Slette analysen «Sommerutvikler – web»?' });
  await expect(dialog).toContainText('CV-teksten, annonsen og resultatet slettes for godt. Det kan ikke angres.');
  await expect(dialog.getByRole('button', { name: 'Avbryt' })).toBeFocused();
  await dialog.getByRole('button', { name: 'Avbryt' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(slett).toBeFocused();

  await slett.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(slett).toBeFocused();

  await page.reload();
  await expect(rader(page)).toHaveCount(1);
});

test('FR-38: bekreftet D1 sletter bare den ene analysen og viser M16', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await nyAnalyse(page, SETT_3);
  await page.goto('/historikk');

  await page.getByRole('button', { name: 'Slett Sommerutvikler – web' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett for godt' }).click();
  await expect(status(page, M16)).toBeVisible();
  await expect(rader(page)).toHaveCount(1);
  await expect(rader(page).first()).toContainText('Butikkmedarbeider – deltid');
  // Fokus står på statusregionen, så skjermleseren leser M16. Står fokus på overskriften, leses den i stedet (B4.7, 7-2).
  await expect(page.locator('#slettestatus')).toBeFocused();

  await page.reload();
  await expect(rader(page)).toHaveCount(1);
});

test('FR-39: D2 i historikken viser antallet, og bekreftet D2 gir M17 og M14', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await nyAnalyse(page, SETT_3);
  await page.goto('/historikk');

  await page.getByRole('button', { name: 'Slett alle analyser' }).click();
  const dialog = page.getByRole('dialog', { name: 'Slette alle analysene dine?' });
  await expect(dialog).toContainText('Alle 2 analyser med CV-tekst, annonser og resultater slettes for godt. Kontoen din blir værende.');
  await dialog.getByRole('button', { name: 'Avbryt' }).click();
  await expect(rader(page)).toHaveCount(2);

  await page.getByRole('button', { name: 'Slett alle analyser' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(status(page, M17)).toBeVisible();
  await expect(page.locator('#slettestatus')).toBeFocused();
  await expect(page.getByText(M14)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Slett alle analyser' })).toHaveCount(0);
});

test('FR-39: «Slett alle analyser» i «Dine data» åpner D2, beholder kontoen og gir M17', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/personvern');
  const dineData = page.getByRole('region', { name: 'Dine data' });

  await dineData.getByRole('button', { name: 'Slett alle analyser' }).click();
  await expect(page.getByRole('dialog', { name: 'Slette alle analysene dine?' })).toContainText('Alle 1 analyser');
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(status(page, M17)).toBeVisible();
  await expect(page).toHaveURL(/\/personvern$/);

  // Kontoen er der fortsatt: historikken åpnes og er tom.
  await page.goto('/historikk');
  await expect(page.getByText(M14)).toBeVisible();
});

test('FR-39 (A1): uten analyser vises ikke «Slett alle analyser» i «Dine data», heller ikke etter M17', async ({ page }) => {
  await nyBruker(page);
  await page.goto('/personvern');
  const dineData = page.getByRole('region', { name: 'Dine data' });
  await expect(dineData.getByRole('button', { name: 'Slett konto' })).toBeVisible();
  await expect(dineData.getByRole('button', { name: 'Slett alle analyser' })).toBeHidden();

  await nyAnalyse(page, SETT_1);
  await page.reload();
  await dineData.getByRole('button', { name: 'Slett alle analyser' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(status(page, M17)).toBeVisible();
  await expect(dineData.getByRole('button', { name: 'Slett alle analyser' })).toBeHidden();
  await expect(dineData.getByRole('button', { name: 'Slett konto' })).toBeFocused();
});

test('R1: feiler hentingen av antallet i «Dine data», vises feilen, og D2 åpnes ikke', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/personvern');
  const slettAlle = page.getByRole('region', { name: 'Dine data' }).getByRole('button', { name: 'Slett alle analyser' });
  await expect(slettAlle).toBeVisible();

  await page.route('**/api/analyser', (route) => (route.request().method() === 'GET'
    ? route.fulfill({ status: 500, json: { feil: { kode: 'kan_ikke_lese_data', melding: 'Testfeil fra serveren.' } } })
    : route.continue()));
  await slettAlle.click();
  await expect(page.getByRole('alert')).toHaveText('Testfeil fra serveren.');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('R2: feiler slettingen i «Dine data», vises feilen, og fokus går tilbake til «Slett alle analyser»', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/personvern');
  const slettAlle = page.getByRole('region', { name: 'Dine data' }).getByRole('button', { name: 'Slett alle analyser' });
  await expect(slettAlle).toBeVisible();

  await page.route('**/api/analyser', (route) => (route.request().method() === 'DELETE'
    ? route.fulfill({ status: 500, json: { feil: { kode: 'intern_feil', melding: 'Testfeil fra serveren.' } } })
    : route.continue()));
  await slettAlle.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(page.getByRole('alert')).toHaveText('Testfeil fra serveren.');
  await expect(slettAlle).toBeFocused();
});

test('R3: nettverksfeil ved «Slett alle analyser» i historikken gir den norske feilmeldingen', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/historikk');
  await page.route('**/api/analyser', (route) => (route.request().method() === 'DELETE' ? route.abort() : route.continue()));
  await page.getByRole('button', { name: 'Slett alle analyser' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(page.getByRole('alert')).toHaveText('Noe gikk galt. Prøv igjen.');
  await expect(rader(page)).toHaveCount(1);
});

test('R4: en ny sletting tømmer M16 fra forrige sletting, så gammel status ikke står ved en ny feil', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await nyAnalyse(page, SETT_3);
  await page.goto('/historikk');

  await rader(page).first().getByRole('button').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett for godt' }).click();
  await expect(status(page, M16)).toBeVisible();

  await page.route('**/api/analyser/*', (route) => (route.request().method() === 'DELETE'
    ? route.fulfill({ status: 500, json: { feil: { kode: 'intern_feil', melding: 'Testfeil fra serveren.' } } })
    : route.continue()));
  await rader(page).first().getByRole('button').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett for godt' }).click();
  await expect(page.getByRole('alert')).toHaveText('Testfeil fra serveren.');
  await expect(page.locator('#slettestatus')).toHaveText('');
});

test('R5: er analysen allerede slettet (404), gir D1 likevel M16, raden forsvinner, og ingen feil vises', async ({ page }) => {
  await nyBruker(page);
  const id = await nyAnalyse(page, SETT_1);
  await nyAnalyse(page, SETT_3);
  await page.goto('/historikk');
  await expect(rader(page)).toHaveCount(2);

  // Slettet i «en annen fane» før brukeren bekrefter D1 i den gamle lista.
  const slettet = await page.request.delete(`/api/analyser/${id}`, { headers: { Origin: new URL(page.url()).origin } });
  expect(slettet.status()).toBe(204);
  await rader(page).filter({ hasText: 'Sommerutvikler – web' }).getByRole('button').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett for godt' }).click();
  await expect(status(page, M16)).toBeVisible();
  await expect(rader(page)).toHaveCount(1);
  await expect(page.locator('#lastefeil')).toHaveText('');
});

test('R6, FR-38: «Avbryt» i D2 i «Dine data» sletter ingenting, og fokus går tilbake til knappen', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/personvern');
  const slettAlle = page.getByRole('region', { name: 'Dine data' }).getByRole('button', { name: 'Slett alle analyser' });
  await slettAlle.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Avbryt' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(slettAlle).toBeFocused();

  await page.goto('/historikk');
  await expect(rader(page)).toHaveCount(1);
});

test('R7: under 600 px blir hver rad i historikken en blokk med «Dato:» og «Match:»', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/historikk');
  // Tabellhodet er skjult for øyet (1 × 1 px), men står igjen for skjermlesere.
  const hode = await page.locator('.historikk-tabell thead').boundingBox();
  expect(hode.width).toBeLessThanOrEqual(1);
  const celler = rader(page).first().locator('td');
  await expect(celler.nth(0)).toHaveCSS('display', 'block');
  const ledetekst = (n) => celler.nth(n).evaluate((td) => getComputedStyle(td, '::before').content);
  expect(await ledetekst(0)).toContain('Dato');
  expect(await ledetekst(2)).toContain('Match');
});

test('G3: «Avbryt» i D2 i historikken fjerner ikke M16 fra forrige sletting', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await nyAnalyse(page, SETT_3);
  await page.goto('/historikk');
  await rader(page).first().getByRole('button').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett for godt' }).click();
  await expect(status(page, M16)).toBeVisible();

  await page.getByRole('button', { name: 'Slett alle analyser' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Avbryt' }).click();
  await expect(status(page, M16)).toBeVisible();
});

test('G4: en vellykket «Slett alle analyser» fjerner feilen fra et forsøk som feilet, i historikken og i «Dine data»', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/historikk');
  await page.route('**/api/analyser', (route) => (route.request().method() === 'DELETE' ? route.abort() : route.continue()));
  await page.getByRole('button', { name: 'Slett alle analyser' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(page.locator('#lastefeil')).toHaveText('Noe gikk galt. Prøv igjen.');
  await page.unrouteAll();
  await page.getByRole('button', { name: 'Slett alle analyser' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(status(page, M17)).toBeVisible();
  await expect(page.locator('#lastefeil')).toHaveText('');

  await nyAnalyse(page, SETT_1);
  await page.goto('/personvern');
  const slettAlle = page.getByRole('region', { name: 'Dine data' }).getByRole('button', { name: 'Slett alle analyser' });
  await expect(slettAlle).toBeVisible();
  await page.route('**/api/analyser', (route) => (route.request().method() === 'DELETE' ? route.abort() : route.continue()));
  await slettAlle.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(page.getByRole('alert')).toHaveText('Noe gikk galt. Prøv igjen.');
  await page.unrouteAll();
  await slettAlle.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Slett alle for godt' }).click();
  await expect(status(page, M17)).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('G5: er analysene slettet i en annen fane, åpner ikke «Dine data» D2 med 0, men skjuler knappen', async ({ page }) => {
  await nyBruker(page);
  await nyAnalyse(page, SETT_1);
  await page.goto('/personvern');
  const slettAlle = page.getByRole('region', { name: 'Dine data' }).getByRole('button', { name: 'Slett alle analyser' });
  await expect(slettAlle).toBeVisible();
  const res = await page.request.delete('/api/analyser', { headers: { Origin: new URL(page.url()).origin } });
  expect(res.status()).toBe(204);

  await slettAlle.click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(slettAlle).toBeHidden();
  await expect(page.getByRole('region', { name: 'Dine data' }).getByRole('button', { name: 'Slett konto' })).toBeFocused();
});

test('Verify, FR-37: testbrukeren åpner eksempelanalysen fra historikken uten at noe slettes', async ({ page }) => {
  // Slettingen i Verify er testet med en ny bruker over, og med testbrukeren mot en egen server i planfila,
  // fordi de andre testfilene bruker testbrukerens eksempelanalyse samtidig.
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill('sensor@eksempel.no');
  await page.getByLabel('Passord').fill('Testbruker123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);

  await page.getByRole('link', { name: 'Analysehistorikk' }).click();
  await expect(page.getByRole('button', { name: 'Slett alle analyser' })).toBeVisible();
  await page.getByRole('link', { name: 'Sommerutvikler – web' }).last().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sommerutvikler – web');
  await expect(page.getByText('69 %')).toBeVisible();
});
