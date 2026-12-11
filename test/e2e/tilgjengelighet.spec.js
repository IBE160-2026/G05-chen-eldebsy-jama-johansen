// Story 7-1: alle skjermer består axe og virker på 360 px (NFR-21, NFR-22, DESIGN.md og EXPERIENCE.md,
// «Accessibility Floor» og «Responsive & Platform»). Sidene og tilstandene står i hjelpere.js.
// Tastaturgjennomgangen og den manuelle sjekken med skjermleser og Lighthouse hører til 7-2.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from '@playwright/test';
import { MELDINGER } from '../../lib/messages.js';
import { TILSTANDER, BREDDER, axeBrudd, sjekkAxe, dokumentbredde, forSmaTrykkflater, loggInn, aapneEksempelanalysen } from './hjelpere.js';

const MOBIL = { width: 360, height: 800 };

test.afterEach(async ({ page }) => {
  // Ventetilstanden holder et svar tilbake. Det skal ikke gi feil når siden lukkes.
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

for (const { navn, oppsett } of TILSTANDER) {
  test(`NFR-21: ${navn} (1280 px) består axe og har én h1`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await oppsett(page);
    await sjekkAxe(page);
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test(`NFR-21, NFR-22: ${navn} (360 px) består axe, ruller ikke vannrett og har trykkflater på 44 × 44 px`, async ({ page }) => {
    await page.setViewportSize(MOBIL);
    await oppsett(page);
    await sjekkAxe(page);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await dokumentbredde(page)).toBeLessThanOrEqual(MOBIL.width);
    expect(await forSmaTrykkflater(page)).toEqual([]);
  });
}

// Skjermbildespecen kjører bare med `npm run skjermbilder`. Denne testen kjører alltid og ser at det finnes
// et bilde for hver tilstand og bredde, så en ny tilstand ikke blir stående uten bilder (R10, code review 6-1 og 7-1).
test('UX: docs/skjermbilder/ har et bilde for hver tilstand i hver bredde', () => {
  const mappe = join(import.meta.dirname, '..', '..', 'docs', 'skjermbilder');
  const mangler = TILSTANDER.flatMap(({ navn }) => BREDDER.map((b) => `${navn}-${b}.png`))
    .filter((fil) => !existsSync(join(mappe, fil)));
  expect(mangler, 'kjør npm run skjermbilder').toEqual([]);
});

// Alle axe-testene over venter 0 brudd. Denne viser at sjekken faktisk finner brudd, også heading-order,
// som ikke er en WCAG-regel og må slås på for seg (R12, code review 6-1 og 7-1).
test('NFR-21: axe-sjekken finner overskrifter i feil rekkefølge og bilder uten alt-tekst', async ({ page }) => {
  await page.setContent(`<!doctype html><html lang="nb"><head><title>Test</title></head>
    <body><main><h1>Overskrift</h1><h3>Hopper over h2</h3><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></main></body></html>`);
  const regler = (await axeBrudd(page)).map((b) => b.id);
  expect(regler).toContain('heading-order');
  expect(regler).toContain('image-alt');
});

test.describe('Skjemaene', () => {
  /** Felt uten en synlig <label>. */
  const feltUtenEtikett = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll('main input:not([type="hidden"]), main textarea, main select')]
        .filter((felt) => felt.checkVisibility())
        .filter((felt) => ![...felt.labels].some((l) => l.checkVisibility() && l.textContent.trim()))
        .map((felt) => felt.id || felt.name));

  /** Meldingen som aria-describedby peker på, for et felt med aria-invalid="true". */
  const feilmelding = (felt) =>
    felt.evaluate((el) => (el.getAttribute('aria-describedby') ?? '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' '));

  test('NFR-21: hvert felt i «Logg inn», «Opprett konto» og «Ny analyse» har en synlig etikett', async ({ page }) => {
    await page.goto('/logg-inn');
    expect(await feltUtenEtikett(page)).toEqual([]);
    await page.goto('/registrer');
    expect(await feltUtenEtikett(page)).toEqual([]);
    await loggInn(page);
    expect(await feltUtenEtikett(page)).toEqual([]);
  });

  test('NFR-21: feil i felt i «Opprett konto» gir aria-invalid og aria-describedby til meldingen', async ({ page }) => {
    await page.goto('/registrer');
    await page.getByLabel('E-post').fill('ikke-en-epost');
    await page.getByLabel('Passord').fill('passord123');
    await page.getByRole('button', { name: 'Opprett konto' }).click();
    const epost = page.getByLabel('E-post');
    await expect(epost).toHaveAttribute('aria-invalid', 'true');
    expect(await feilmelding(epost)).toContain(MELDINGER.M9);
    await expect(epost).toBeFocused();
  });

  test('NFR-21: tomt skjema på «Ny analyse» gir aria-invalid og aria-describedby på CV og annonse', async ({ page }) => {
    await loggInn(page);
    await page.getByRole('button', { name: 'Analyser' }).click();
    const cv = page.getByLabel('Velg CV-fil');
    const annonse = page.getByLabel(/Stillingsannonsen/);
    await expect(cv).toHaveAttribute('aria-invalid', 'true');
    await expect(annonse).toHaveAttribute('aria-invalid', 'true');
    expect(await feilmelding(cv)).toContain(MELDINGER.M12cv);
    expect(await feilmelding(annonse)).toContain(MELDINGER.M12annonse);
    await expect(cv).toBeFocused();
  });
});

test.describe('Statusmeldinger', () => {
  test('NFR-21: venting, filter og kopiering står i role="status", og feilboksen har role="alert"', async ({ page }) => {
    await loggInn(page);
    await expect(page.locator('#venter')).toHaveAttribute('role', 'status');
    await expect(page.locator('#skjemafeil')).toHaveAttribute('role', 'alert');
    await aapneEksempelanalysen(page);
    await expect(page.locator('#filterstatus')).toHaveAttribute('role', 'status');
    await expect(page.locator('#kopistatus')).toHaveAttribute('role', 'status');
    await page.getByRole('group', { name: 'Vis krav med status' }).getByRole('button', { name: /Mangler/ }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Viser 2 av 8 krav' })).toBeAttached();
  });

  test('NFR-21: sletting i historikken og «Dine data» meldes i role="status"', async ({ page }) => {
    await loggInn(page);
    await page.goto('/historikk');
    await expect(page.locator('#slettestatus')).toHaveAttribute('role', 'status');
    await page.goto('/personvern');
    await expect(page.locator('#dine-data-status')).toHaveAttribute('role', 'status');
  });
});

test.describe('Menyen under 600 px', () => {
  const menyknapp = (page) => page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('button', { name: 'Meny' });

  test('NFR-22: på 360 px viser «☰ Meny» lenkene, og Escape lukker og gir fokus til knappen', async ({ page }) => {
    await page.setViewportSize(MOBIL);
    await loggInn(page);
    const knapp = menyknapp(page);
    const lenke = page.getByRole('link', { name: 'Analysehistorikk' });

    await expect(knapp).toBeVisible();
    await expect(knapp).toHaveText('☰ Meny');
    await expect(knapp).toHaveAttribute('aria-expanded', 'false');
    const liste = await knapp.getAttribute('aria-controls');
    await expect(page.locator(`#${liste}`)).toBeHidden();
    await expect(lenke).toBeHidden();

    await knapp.click();
    await expect(knapp).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(`#${liste}`)).toBeVisible();
    await expect(lenke).toBeVisible();
    await sjekkAxe(page);
    expect(await dokumentbredde(page)).toBeLessThanOrEqual(MOBIL.width);
    expect(await forSmaTrykkflater(page)).toEqual([]);

    await lenke.focus();
    await page.keyboard.press('Escape');
    await expect(knapp).toHaveAttribute('aria-expanded', 'false');
    await expect(lenke).toBeHidden();
    await expect(knapp).toBeFocused();

    // Knappen lukker også lista igjen.
    await knapp.click();
    await knapp.click();
    await expect(knapp).toHaveAttribute('aria-expanded', 'false');
    await expect(lenke).toBeHidden();
  });

  // Utlogget meny (lib/pages.js, MENY_UTLOGGET og de hardkodede menyene): åpen liste måles også her.
  for (const sti of ['/logg-inn', '/registrer', '/personvern']) {
    test(`NFR-22: åpen meny på ${sti} (utlogget, 360 px) består axe og har trykkflater på 44 × 44 px`, async ({ page }) => {
      await page.setViewportSize(MOBIL);
      await page.goto(sti);
      const knapp = menyknapp(page);
      await knapp.click();
      await expect(knapp).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('link', { name: 'Personvern' })).toBeVisible();
      await sjekkAxe(page);
      expect(await dokumentbredde(page)).toBeLessThanOrEqual(MOBIL.width);
      expect(await forSmaTrykkflater(page)).toEqual([]);
    });
  }

  test('NFR-22: Escape lukker menyen og gir fokus til knappen også etter at fokus har gått ut av lista', async ({ page }) => {
    await page.setViewportSize(MOBIL);
    await loggInn(page);
    const knapp = menyknapp(page);
    await knapp.click();
    await page.getByRole('button', { name: 'Logg ut' }).focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement.closest('nav') === null)).toBe(true);

    await page.keyboard.press('Escape');
    await expect(knapp).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('link', { name: 'Analysehistorikk' })).toBeHidden();
    await expect(knapp).toBeFocused();
  });

  test('NFR-22: fra 600 px vises lenkene, og menyknappen er skjult', async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 800 });
    await page.goto('/logg-inn');
    await expect(menyknapp(page)).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('link', { name: 'Personvern' })).toBeVisible();
  });

  test.describe('uten JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('NFR-22: på 360 px uten JavaScript vises lenkene, og det finnes ingen menyknapp', async ({ page }) => {
      await page.setViewportSize(MOBIL);
      await page.goto('/logg-inn');
      await expect(page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('button')).toHaveCount(0);
      await expect(page.getByRole('navigation', { name: 'Hovedmeny' }).getByRole('link', { name: 'Personvern' })).toBeVisible();
      expect(await dokumentbredde(page)).toBeLessThanOrEqual(MOBIL.width);
    });
  });
});
