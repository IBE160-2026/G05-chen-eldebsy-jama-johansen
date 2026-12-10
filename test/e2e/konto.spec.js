// Story 2-1 i nettleseren: registrering (FR-7), utlogging med «tilbake» (FR-9) og sperret innlogging (FR-8).
import { test, expect } from '@playwright/test';

function nyEpost() {
  return `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`;
}

async function registrer(page, epost, passord = 'passord123') {
  await page.goto('/registrer');
  await page.getByLabel('E-post').fill(epost);
  await page.getByLabel('Passord').fill(passord);
  await page.getByRole('button', { name: 'Opprett konto' }).click();
}

test('FR-6: for kort passord gir M10 under feltet, og fokus går dit', async ({ page }) => {
  await registrer(page, nyEpost(), '1234567');
  const passord = page.getByLabel('Passord');
  await expect(page.getByText('Passordet må ha minst 8 tegn.')).toBeVisible();
  await expect(passord).toHaveAttribute('aria-invalid', 'true');
  await expect(passord).toBeFocused();
  await expect(page).toHaveURL(/\/registrer$/);
});

test('FR-7: registrering i nettleseren ender på «Ny analyse»', async ({ page }) => {
  await registrer(page, nyEpost());
  await expect(page).toHaveURL(/\/ny-analyse$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Ny analyse' })).toBeVisible();
});

test('FR-6: e-post som finnes gir FR-6-teksten, og passordfeltet tømmes', async ({ page }) => {
  const epost = nyEpost();
  await registrer(page, epost);
  await page.getByRole('button', { name: 'Logg ut' }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);

  await registrer(page, epost);
  await expect(page.getByRole('alert')).toHaveText('Kunne ikke opprette konto. Har du allerede en konto, prøv å logge inn.');
  await expect(page.getByLabel('Passord')).toHaveValue('');
});

test('FR-9: utlogging og så «tilbake» viser «Logg inn»', async ({ page }) => {
  await registrer(page, nyEpost());
  await expect(page.getByRole('heading', { level: 1, name: 'Ny analyse' })).toBeVisible();

  await page.getByRole('button', { name: 'Logg ut' }).click();
  await expect(page).toHaveURL(/\/logg-inn$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Logg inn' })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Logg inn' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Ny analyse' })).toHaveCount(0);
});

test('FR-8: innlogging med riktig passord ender på «Ny analyse»', async ({ page }) => {
  const epost = nyEpost();
  await registrer(page, epost);
  await page.getByRole('button', { name: 'Logg ut' }).click();

  await page.getByLabel('E-post').fill(epost);
  await page.getByLabel('Passord').fill('passord123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
});

test('FR-8: feil passord gir «Feil e-post eller passord», og passordfeltet tømmes', async ({ page }) => {
  await page.goto('/logg-inn');
  await page.getByLabel('E-post').fill(nyEpost());
  await page.getByLabel('Passord').fill('feil-passord');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page.getByRole('alert')).toHaveText('Feil e-post eller passord');
  await expect(page.getByLabel('Passord')).toHaveValue('');
});

test('FR-8: sperret innlogging viser meldingen i feilboksen, og passordfeltet er tomt', async ({ page }) => {
  const epost = nyEpost();
  await page.goto('/logg-inn');
  for (let i = 0; i < 5; i++) {
    await page.getByLabel('E-post').fill(epost);
    await page.getByLabel('Passord').fill(`feil-${i}-passord`);
    await page.getByRole('button', { name: 'Logg inn' }).click();
    await expect(page.getByRole('alert')).toHaveText('Feil e-post eller passord');
  }
  await page.getByLabel('Passord').fill('passord123');
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page.getByRole('alert')).toHaveText('For mange feilede innlogginger. Vent 15 minutter og prøv igjen.');
  await expect(page.getByLabel('Passord')).toHaveValue('');
  await expect(page.getByLabel('E-post')).toHaveValue(epost);
});

test('FR-10: beskyttet side uten innlogging sender til «Logg inn»', async ({ page }) => {
  await page.goto('/historikk');
  await expect(page).toHaveURL(/\/logg-inn$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Logg inn' })).toBeVisible();
});
