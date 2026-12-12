// Steg 22 i guiden: hele kjerneflyten som én bruker, i 1280, 375 og 360 px (NFR-22), med axe på hver skjerm.
// Testbrukeren logger inn, laster opp CV-en fra testsett 1 som PDF, ser resultatet, huker av brevforslag og
// kopierer utkastet, får feilmelding for feil filtype, finner analysen i historikken, sletter den og logger ut.
// PRD-en har ingen redigering eller nedlasting av brevet i v1 («PDF-eksport eller annen fileksport» er ikke med):
// utkastet settes sammen av de valgte forslagene og kopieres (FR-34, FR-35).
// Bare analysen testen selv lager, slettes, så eksempelanalysen til testbrukeren står igjen for de andre specene.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';
import { sjekkAxe, dokumentbredde, TESTBRUKER } from './hjelpere.js';
import { MELDINGER } from '../../lib/messages.js';

const ROOT = join(import.meta.dirname, '..', '..');
const SETT_1 = join(ROOT, 'testdata', 'sett-1-utvikler');
const ANNONSE = readFileSync(join(SETT_1, 'annonse.txt'), 'utf8');
const MOCK = JSON.parse(readFileSync(join(ROOT, 'mock-svar', 'sett-1.json'), 'utf8'));
const FORSLAG = MOCK.brevforslag.noytral;
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

/** Under 600 px ligger lenkene og «Logg ut» bak «☰ Meny» (NFR-22). */
async function loggUt(page, bredde) {
  if (bredde < 600) await page.getByRole('button', { name: /Meny/ }).click();
  await page.getByRole('button', { name: 'Logg ut' }).click();
}

/** axe på skjermen, og på smal skjerm at siden ikke ruller vannrett (NFR-21, NFR-22). */
async function sjekkSkjerm(page, bredde) {
  await sjekkAxe(page);
  if (bredde < 600) expect(await dokumentbredde(page)).toBeLessThanOrEqual(bredde);
}

for (const bredde of [1280, 375, 360]) {
  test(`Steg 22: hele flyten med testbrukeren og testsett 1 som PDF i ${bredde} px`, async ({ page }) => {
    await page.setViewportSize({ width: bredde, height: 900 });

    // Logg inn (FR-5, FR-8).
    await page.goto('/logg-inn');
    await sjekkSkjerm(page, bredde);
    await page.getByLabel('E-post').fill(TESTBRUKER.epost);
    await page.getByLabel('Passord').fill(TESTBRUKER.passord);
    await page.getByRole('button', { name: 'Logg inn' }).click();
    await expect(page).toHaveURL(/\/ny-analyse$/);
    await sjekkSkjerm(page, bredde);

    // Feil filtype gir feilmelding ved CV-feltet, og serveren lagrer ingen analyse (FR-13). Andre specer bruker
    // testbrukeren samtidig, så testen sjekker svaret og id-er, ikke antallet analyser.
    await page.getByLabel('Velg CV-fil').setInputFiles({ name: 'cv.png', mimeType: 'image/png', buffer: PNG });
    await page.getByLabel(/Stillingsannonsen/).fill(ANNONSE);
    const avvist = page.waitForResponse((r) => r.url().endsWith('/api/analyser') && r.request().method() === 'POST');
    await page.getByRole('button', { name: 'Analyser' }).click();
    expect((await avvist).status()).toBe(400);
    await expect(page.getByText(MELDINGER.feilFiltype)).toBeVisible();
    await expect(page).toHaveURL(/\/ny-analyse$/);
    await sjekkSkjerm(page, bredde);

    // Ny analyse med CV-en som PDF (FR-12, FR-20).
    await page.getByLabel('Velg CV-fil').setInputFiles(join(SETT_1, 'cv.pdf'));
    await page.getByRole('button', { name: 'Analyser' }).click();
    await expect(page).toHaveURL(/\/analyse\/[A-Za-z0-9_-]{22}$/);
    const id = page.url().split('/').at(-1);
    const ider = async () => (await (await page.request.get('/api/analyser')).json()).map((a) => a.id);
    expect(await ider()).toContain(id);

    // Resultatet viser score, krav, status og begrunnelse (FR-23–FR-26).
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sommerutvikler – web');
    await expect(page.getByText('69 %')).toBeVisible();
    const kort = page.locator('#kravkort article');
    await expect(kort).toHaveCount(8);
    const forste = kort.first();
    await expect(forste.getByText('Dekket', { exact: true })).toBeVisible();
    await expect(forste.locator('blockquote')).toContainText('Sitat fra CV-en:');
    await expect(forste.locator('.begrunnelse')).toHaveText(MOCK.krav[0].begrunnelse);
    await sjekkSkjerm(page, bredde);

    // Brevforslag 1 og 3 blir utkastet, som kopieres (FR-34, FR-35).
    await page.getByRole('checkbox', { name: FORSLAG[0].tekst }).check();
    await page.getByRole('checkbox', { name: FORSLAG[2].tekst }).check();
    const utkast = `${FORSLAG[0].tekst} ${FORSLAG[2].tekst}`;
    await expect(page.locator('#utkast')).toHaveText(utkast);
    await page.getByRole('button', { name: 'Kopier utkast' }).click();
    await expect(page.getByRole('button', { name: 'Kopiert!' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(utkast);
    await sjekkSkjerm(page, bredde);

    // Historikken viser analysen, og lenken åpner den (FR-36, FR-37).
    await page.goto('/historikk');
    const rad = page.locator('#historikk tbody tr').filter({ has: page.locator(`a[href="/analyse/${id}"]`) });
    await expect(rad).toHaveCount(1);
    await expect(rad).toContainText('Sommerutvikler – web');
    await expect(rad).toContainText('69 %');
    await sjekkSkjerm(page, bredde);

    // Sletting med D1 fjerner bare denne analysen (FR-38).
    await rad.getByRole('button', { name: /^Slett/ }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await sjekkSkjerm(page, bredde);
    await dialog.getByRole('button', { name: 'Slett for godt' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Analysen er slettet.' })).toBeVisible();
    await expect(rad).toHaveCount(0);
    expect((await page.request.get(`/api/analyser/${id}`)).status()).toBe(404);
    expect(await ider()).not.toContain(id);

    // Logg ut, og en beskyttet side sender til «Logg inn» (FR-9, FR-10).
    await loggUt(page, bredde);
    await expect(page).toHaveURL(/\/logg-inn/);
    await page.goto('/historikk');
    await expect(page).toHaveURL(/\/logg-inn/);
  });
}
