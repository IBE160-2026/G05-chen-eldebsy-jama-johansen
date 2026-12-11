// Story 5-2 i nettleseren: avhuking, utkast og «Kopier utkast» (FR-34, FR-35, M13).
// Testbrukerens eksempelanalyse av sett 1 (nøytral tone). Avhukingen lagres ikke (FR-34, arkitekturen).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');
const FORSLAG = JSON.parse(readFileSync(join(ROOT, 'mock-svar', 'sett-1.json'), 'utf8')).brevforslag.noytral;
const INGEN_VALGT = 'Huk av minst ett forslag for å lage et utkast.';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test.beforeEach(async ({ page }) => {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill('sensor@eksempel.no');
  await page.getByLabel('Passord').fill('Testbruker123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
});

async function apneEksempel(page) {
  const analyser = await (await page.request.get('/api/analyser')).json();
  const { id } = analyser.findLast((a) => a.stillingstittel === 'Sommerutvikler – web');
  await page.goto(`/analyse/${id}`);
  await expect(page.locator('#brevforslag li')).toHaveCount(6);
  return id;
}

const avkrysning = (page, nr) => page.getByRole('checkbox', { name: FORSLAG[nr - 1].tekst });
const utkast = (page) => page.locator('#utkast');
const kopier = (page) => page.getByRole('button', { name: /^(Kopier utkast|Kopiert!)$/ });

test('Verify, FR-34, FR-35: forslag 1 og 3 huket av, «Kopier utkast», og utklippstavlen har forslag 1 og 3 i rekkefølge', async ({ page }) => {
  await apneEksempel(page);
  await avkrysning(page, 3).check();
  await avkrysning(page, 1).check();
  const forventet = `${FORSLAG[0].tekst} ${FORSLAG[2].tekst}`;
  await expect(utkast(page)).toHaveText(forventet);
  await expect(kopier(page)).toHaveAttribute('aria-disabled', 'false');

  await kopier(page).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(forventet);
  // M13a på knappen og i statusregionen.
  await expect(page.getByRole('button', { name: 'Kopiert!' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'Kopiert!' })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeVisible({ timeout: 5000 });
});

test('FR-34: utkastet følger avkrysningen med en gang, og uten avkrysning står teksten og knappen er aria-disabled', async ({ page }) => {
  await apneEksempel(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Utkast' })).toBeVisible();
  // A5: utkastet er merket som KI-tekst.
  await expect(page.getByText('Bare teksten i forslagene fra KI som du har huket av.', { exact: true })).toBeVisible();
  await expect(utkast(page)).toHaveText(INGEN_VALGT);
  await expect(kopier(page)).toHaveAttribute('aria-disabled', 'true');

  await avkrysning(page, 2).check();
  await expect(utkast(page)).toHaveText(FORSLAG[1].tekst);
  await avkrysning(page, 2).uncheck();
  await expect(utkast(page)).toHaveText(INGEN_VALGT);
  await expect(kopier(page)).toHaveAttribute('aria-disabled', 'true');

  // Knappen kan fortsatt få fokus (aria-disabled, ikke disabled). Et trykk kopierer ingenting, men sier hva som
  // mangler. Playwright venter på knapper med aria-disabled, så klikket må tvinges.
  await kopier(page).focus();
  await expect(kopier(page)).toBeFocused();
  await page.evaluate(() => navigator.clipboard.writeText('urørt'));
  await kopier(page).click({ force: true });
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('urørt');
  await expect(page.getByRole('status').filter({ hasText: INGEN_VALGT })).toBeAttached();
});

test('FR-34: ingen forslag er huket av når analysen åpnes på nytt, og ingenting er lagret i nettleseren', async ({ page }) => {
  await apneEksempel(page);
  await avkrysning(page, 1).check();
  await avkrysning(page, 4).check();
  await page.reload();
  await expect(page.locator('#brevforslag li')).toHaveCount(6);
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0);
  await expect(utkast(page)).toHaveText(INGEN_VALGT);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('FR-35, M13b: kopiering som feiler gir M13b, og utkastteksten blir markert', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('nektet')) },
      configurable: true,
    });
  });
  await apneEksempel(page);
  await avkrysning(page, 6).check();
  await kopier(page).click();
  await expect(page.getByText('Kunne ikke kopiere. Merk teksten og trykk Ctrl+C.')).toBeVisible();
  expect(await page.evaluate(() => window.getSelection().toString())).toBe(FORSLAG[5].tekst);
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeVisible();
});

test('FR-34 (R2): avhuking, utkast og «Kopier utkast» sender ingenting til serveren', async ({ page }) => {
  await apneEksempel(page);
  const foresporsler = [];
  page.on('request', (req) => foresporsler.push(`${req.method()} ${new URL(req.url()).pathname}`));

  await avkrysning(page, 1).check();
  await avkrysning(page, 3).check();
  await avkrysning(page, 1).uncheck();
  await kopier(page).click();
  await expect(page.getByRole('button', { name: 'Kopiert!' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(foresporsler).toEqual([]);
});

/** Utklippstavle som lykkes til testen setter window.kopiFeiler = true. */
async function styrtUtklippstavle(page) {
  await page.addInitScript(() => {
    window.kopiFeiler = false;
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => (window.kopiFeiler ? Promise.reject(new Error('nektet')) : Promise.resolve()) },
      configurable: true,
    });
  });
}

test('R1: et nytt klikk som feiler innen 3 s, gir M13b og «Kopier utkast», ikke «Kopiert!»', async ({ page }) => {
  await styrtUtklippstavle(page);
  await apneEksempel(page);
  await avkrysning(page, 1).check();
  await kopier(page).click();
  await expect(page.getByRole('button', { name: 'Kopiert!' })).toBeVisible();

  await page.evaluate(() => { window.kopiFeiler = true; });
  await kopier(page).click();
  await expect(page.getByText('Kunne ikke kopiere. Merk teksten og trykk Ctrl+C.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeVisible({ timeout: 500 });
  await expect(page.locator('#kopistatus')).toHaveText('');
});

test('R1: et nytt klikk uten avkrysning innen 3 s, gir «Kopier utkast» og teksten for ingen valgt', async ({ page }) => {
  await styrtUtklippstavle(page);
  await apneEksempel(page);
  await avkrysning(page, 1).check();
  await kopier(page).click();
  await expect(page.getByRole('button', { name: 'Kopiert!' })).toBeVisible();

  await avkrysning(page, 1).uncheck();
  await kopier(page).click({ force: true });
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeVisible({ timeout: 500 });
  await expect(page.locator('#kopistatus')).toHaveText(INGEN_VALGT);
});

test('R1: endres avkrysningen etter kopiering, står «Kopier utkast» med en gang, og statusen er tom', async ({ page }) => {
  await styrtUtklippstavle(page);
  await apneEksempel(page);
  await avkrysning(page, 1).check();
  await kopier(page).click();
  await expect(page.getByRole('button', { name: 'Kopiert!' })).toBeVisible();

  await avkrysning(page, 2).check();
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeVisible({ timeout: 500 });
  await expect(page.locator('#kopistatus')).toHaveText('');
});

test('FR-34: avkrysningsboksene virker med tastaturet (Mellomrom)', async ({ page }) => {
  await apneEksempel(page);
  await avkrysning(page, 5).focus();
  await page.keyboard.press('Space');
  await expect(avkrysning(page, 5)).toBeChecked();
  await expect(utkast(page)).toHaveText(FORSLAG[4].tekst);
});

test('FR-34 (A4): uten brevforslag står M21 i stedet for KI-boksen og lista, og «Utkast» vises ikke', async ({ page }) => {
  const analyser = await (await page.request.get('/api/analyser')).json();
  const { id } = analyser.findLast((a) => a.stillingstittel === 'Sommerutvikler – web');
  await page.route(`**/api/analyser/${id}`, async (route) => {
    const svar = await route.fetch();
    await route.fulfill({ response: svar, json: { ...(await svar.json()), brevforslag: [] } });
  });
  await page.goto(`/analyse/${id}`);

  const seksjon = page.locator('section[aria-labelledby="brev"]');
  await expect(seksjon.getByRole('heading', { level: 2 })).toHaveText('Forslag til søknadsbrevet (0)');
  await expect(seksjon.getByText('Ingen brevforslag for denne analysen.', { exact: true })).toBeVisible();
  await expect(seksjon.locator('.ai-boks')).toBeHidden();
  await expect(page.locator('#brevforslag')).toBeHidden();
  await expect(page.getByRole('heading', { level: 2, name: 'Utkast' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeHidden();
  await expect(page.getByText(INGEN_VALGT)).toBeHidden();
});

/** Utklippstavle der hver kopiering venter til testen slipper den (window.slippKopi()), eller feiler med kopiFeiler. */
async function tregUtklippstavle(page) {
  await page.addInitScript(() => {
    window.kopiFeiler = false;
    window.ventende = [];
    window.slippKopi = () => window.ventende.shift()();
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: () => (window.kopiFeiler
          ? Promise.reject(new Error('nektet'))
          : new Promise((ferdig) => { window.ventende.push(ferdig); })),
      },
      configurable: true,
    });
  });
}

test('G2: en kopiering som blir ferdig etter at avkrysningen er endret, viser ikke «Kopiert!»', async ({ page }) => {
  await tregUtklippstavle(page);
  await apneEksempel(page);
  await avkrysning(page, 1).check();
  await kopier(page).click();
  await avkrysning(page, 2).check();
  await page.evaluate(() => window.slippKopi());

  await expect(page.locator('#kopistatus')).toHaveText('');
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeVisible();
});

test('G2: en treg første kopiering skriver ikke «Kopiert!» over M13b fra et nytt klikk', async ({ page }) => {
  await tregUtklippstavle(page);
  await apneEksempel(page);
  await avkrysning(page, 1).check();
  await kopier(page).click();
  await page.evaluate(() => { window.kopiFeiler = true; });
  await kopier(page).click();
  await expect(page.getByText('Kunne ikke kopiere. Merk teksten og trykk Ctrl+C.')).toBeVisible();
  await page.evaluate(() => window.slippKopi());

  await expect(page.locator('#kopistatus')).toHaveText('');
  await expect(page.getByRole('button', { name: 'Kopier utkast' })).toBeVisible();
  await expect(page.getByText('Kunne ikke kopiere. Merk teksten og trykk Ctrl+C.')).toBeVisible();
});
