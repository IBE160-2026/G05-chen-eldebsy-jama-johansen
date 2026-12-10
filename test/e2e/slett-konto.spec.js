// Story 2-3 i nettleseren: «Slett konto» under «Dine data» med dialog D3 (FR-11, Flow 5, UX-9).
import { test, expect } from '@playwright/test';

const PASSORD = 'passord123';

function nyEpost() {
  return `e2e-slett-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`;
}

async function registrerOgGaaTilPersonvern(page) {
  const epost = nyEpost();
  await page.goto('/registrer');
  await page.getByLabel('E-post').fill(epost);
  await page.getByLabel('Passord').fill(PASSORD);
  await page.getByRole('button', { name: 'Opprett konto' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
  await page.getByRole('link', { name: 'Personvern' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Dine data' })).toBeVisible();
  return epost;
}

async function loggInn(page, epost) {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill(epost);
  await page.getByLabel('Passord').fill(PASSORD);
  await page.getByRole('button', { name: 'Logg inn' }).click();
}

test('FR-11: «Slett konto» åpner D3 med fokus på «Avbryt»', async ({ page }) => {
  await registrerOgGaaTilPersonvern(page);
  await page.getByRole('button', { name: 'Slett konto' }).click();

  const dialog = page.getByRole('dialog', { name: 'Slette kontoen din?' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Kontoen og alle analysene dine slettes for godt, og du blir logget ut. Det kan ikke angres.');
  await expect(dialog.getByRole('button', { name: 'Avbryt' })).toBeFocused();
  await expect(dialog.getByRole('button', { name: 'Slett konto for godt' })).toBeVisible();
});

test('FR-11: «Avbryt» og Esc i D3 sletter ingenting, og fokus går tilbake til knappen', async ({ page }) => {
  const epost = await registrerOgGaaTilPersonvern(page);
  const slett = page.getByRole('button', { name: 'Slett konto', exact: true });

  await slett.click();
  await page.getByRole('button', { name: 'Avbryt' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(slett).toBeFocused();

  await slett.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(slett).toBeFocused();

  // Brukeren finnes fortsatt: utlogging og ny innlogging virker.
  await page.getByRole('button', { name: 'Logg ut' }).click();
  // Vent til utloggingen har navigert, ellers avbryter den page.goto i loggInn (ERR_ABORTED).
  await expect(page).toHaveURL(/\/logg-inn$/);
  await loggInn(page, epost);
  await expect(page).toHaveURL(/\/ny-analyse$/);
});

test('FR-11: bekreftet D3 gir «Logg inn» med M18, og samme e-post og passord virker ikke lenger', async ({ page }) => {
  const epost = await registrerOgGaaTilPersonvern(page);
  await page.getByRole('button', { name: 'Slett konto' }).click();
  await page.getByRole('button', { name: 'Slett konto for godt' }).click();

  await expect(page).toHaveURL(/\/logg-inn\?slettet=1$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Logg inn' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Kontoen din og alle analysene dine er slettet.');

  // Sesjonen er borte.
  await page.goto('/ny-analyse');
  await expect(page).toHaveURL(/\/logg-inn$/);

  await loggInn(page, epost);
  await expect(page.getByRole('alert')).toHaveText('Feil e-post eller passord');
});

test('FR-11: «Dine data» vises ikke uten innlogging', async ({ page }) => {
  await page.goto('/personvern');
  await expect(page.getByRole('heading', { level: 1, name: 'Personvern' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dine data' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Slett konto' })).toHaveCount(0);
});
