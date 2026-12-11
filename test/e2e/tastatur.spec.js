// Story 7-2: kjerneflyten med bare tastatur (FR-42, NFR-21, EXPERIENCE.md «Interaction Primitives»).
// Ingen klikk med mus: bare page.keyboard (Tab, Shift+Tab, Enter, Space, Escape og skriving) og filvelgeren for CV-en.
// På hver side går testen med Tab gjennom alle elementene og sjekker at fokus er synlig (outline eller box-shadow),
// at elementet står i bildet, og at rekkefølgen følger rekkefølgen i HTML-en med «Hopp til hovedinnhold» først.
// Demomodus og testsett 1, så det trengs ingen nøkkel eller nett (NFR-17). 1280 px. Menyen på 360 px er testet i 7-1.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TESTBRUKER } from './hjelpere.js';

const ROOT = join(import.meta.dirname, '..', '..');
const SETT_1 = join(ROOT, 'testdata', 'sett-1-utvikler');
const ANNONSE = readFileSync(join(SETT_1, 'annonse.txt'), 'utf8').replace(/\r\n/g, '\n');
const FORSLAG = JSON.parse(readFileSync(join(ROOT, 'mock-svar', 'sett-1.json'), 'utf8')).brevforslag.noytral;

test.use({ viewport: { width: 1280, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });

/**
 * Det fokuserte elementet: beskrivelse, om det er synlig, om fokusmarkeringen syns, og om det står etter det forrige
 * fokuserte elementet i HTML-en. Forrige element huskes i window.__forrigeFokus, som nullstilles ved ny side.
 */
const fokusInfo = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body || el === document.documentElement) return null;
    const tekst = (el.getAttribute('aria-label') || el.textContent || el.labels?.[0]?.textContent || '').trim().replace(/\s+/g, ' ');
    const navn = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.type && el.tagName === 'INPUT' ? `[${el.type}]` : ''} «${tekst.slice(0, 40)}»`;
    const stil = getComputedStyle(el);
    const outline = stil.outlineStyle !== 'none' && parseFloat(stil.outlineWidth) > 0;
    // En box-shadow teller bare hvis den er annerledes enn når elementet ikke har fokus. En kopi uten fokus, ved siden
    // av elementet, gir skyggen uten fokus.
    let skygge = false;
    if (stil.boxShadow !== 'none') {
      const kopi = el.cloneNode(false);
      kopi.removeAttribute('id');
      kopi.setAttribute('aria-hidden', 'true');
      kopi.inert = true;
      kopi.style.visibility = 'hidden';
      el.after(kopi);
      skygge = getComputedStyle(kopi).boxShadow !== stil.boxShadow;
      kopi.remove();
    }
    const r = el.getBoundingClientRect();
    const synlig = el.checkVisibility({ visibilityProperty: true }) && r.width > 0 && r.height > 0
      && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    const forrige = window.__forrigeFokus;
    // Et forrige element som er fjernet (knappene i en lukket dialog), kan ikke sammenlignes og hoppes over.
    const etterForrige = !forrige || !forrige.isConnected || forrige === el || Boolean(forrige.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
    window.__forrigeFokus = el;
    return { navn, id: el.id, synligFokus: outline || skygge, synlig, etterForrige, iDialog: Boolean(el.closest('dialog')) };
  });

/** Sjekker at elementet Tab stoppet på, er synlig, har synlig fokus og står i riktig rekkefølge. */
function sjekkStopp(info) {
  expect(info.synlig, `${info.navn} er ikke synlig når det har fokus`).toBe(true);
  expect(info.synligFokus, `${info.navn} har ingen synlig fokusmarkering`).toBe(true);
  expect(info.etterForrige, `${info.navn} kommer før det forrige elementet i HTML-en`).toBe(true);
}

/** Antall elementer som kan få fokus med Tab, pluss litt margin. Taket for løkkene under, så lange sider får plass. */
const tabTak = (page) =>
  page.evaluate(() => document.querySelectorAll(
    'a[href], button, input:not([type="hidden"]), textarea, select, [tabindex]:not([tabindex="-1"])',
  ).length + 10);

/**
 * Trykker Tab til målet har fokus, og sjekker hvert stopp på veien. Målet er en id eller en locator. Feiler med navnet
 * på målet hvis Tab går ut av siden eller ikke finner det.
 */
async function tabTil(page, maal) {
  const locator = typeof maal === 'string' ? page.locator(`#${maal}`) : maal;
  const navn = typeof maal === 'string' ? `#${maal}` : String(maal);
  const maks = await tabTak(page);
  for (let i = 0; i < maks; i += 1) {
    await page.keyboard.press('Tab');
    const info = await fokusInfo(page);
    expect(info, `Tab gikk ut av siden før ${navn}`).not.toBeNull();
    sjekkStopp(info);
    if (await locator.evaluate((el) => el === document.activeElement)) return info;
  }
  throw new Error(`Fant ikke ${navn} etter ${maks} trykk på Tab`);
}

/**
 * Går med Tab gjennom hele siden fra toppen: første stopp er «Hopp til hovedinnhold», og hvert stopp er synlig, har
 * synlig fokus og står etter det forrige i HTML-en. Så går Shift+Tab ett steg tilbake. Gir lista over stoppene.
 */
async function gjennomgaSiden(page) {
  await page.evaluate(() => {
    window.__forrigeFokus = null;
    document.activeElement?.blur();
  });
  const stopp = [];
  const maks = await tabTak(page);
  for (let i = 0; i < maks; i += 1) {
    await page.keyboard.press('Tab');
    const info = await fokusInfo(page);
    if (!info || (stopp.length && info.navn === stopp[0].navn)) break;
    sjekkStopp(info);
    stopp.push(info);
  }
  expect(stopp.length, `ingen elementer fikk fokus på ${page.url()}`).toBeGreaterThan(1);
  expect(stopp[0].navn, 'første stopp er «Hopp til hovedinnhold»').toContain('Hopp til hovedinnhold');

  // Shift+Tab fra andre stopp går tilbake til «Hopp til hovedinnhold».
  await page.evaluate(() => { window.__forrigeFokus = null; document.activeElement?.blur(); });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  expect((await fokusInfo(page)).navn).toBe(stopp[0].navn);

  await page.evaluate(() => { window.__forrigeFokus = null; document.activeElement?.blur(); });
  return stopp.map((s) => s.navn);
}

/** Åpner en dialog med tastaturet og sjekker fokus inne i den, Escape og at fokus går tilbake (D1, D2). */
async function sjekkDialog(page, knapp, knappTast, tittel) {
  await page.keyboard.press(knappTast);
  const dialog = page.getByRole('dialog', { name: tittel });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Avbryt' })).toBeFocused();

  // Tab og Shift+Tab blir inne i dialogen.
  await page.keyboard.press('Tab');
  expect((await fokusInfo(page))?.iDialog, 'Tab gikk ut av dialogen').toBe(true);
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Avbryt' })).toBeFocused();
  const avbryt = await fokusInfo(page);
  expect(avbryt.synligFokus, '«Avbryt» i dialogen har ingen synlig fokusmarkering').toBe(true);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(knapp, 'fokus gikk ikke tilbake til knappen som åpnet dialogen').toBeFocused();
  // Dialogen er fjernet fra siden, så rekkefølgen måles videre fra knappen.
  await page.evaluate(() => { window.__forrigeFokus = document.activeElement; });
}

/** Lager en analyse gjennom API-et med nettleserens cookie og riktig Origin, som i historikk.spec.js. */
async function nyAnalyse(page, mappe) {
  const res = await page.request.post('/api/analyser', {
    headers: { Origin: new URL(page.url()).origin },
    multipart: {
      cv: { name: 'cv.txt', mimeType: 'text/plain', buffer: readFileSync(join(ROOT, 'testdata', mappe, 'cv.txt')) },
      annonse: readFileSync(join(ROOT, 'testdata', mappe, 'annonse.txt'), 'utf8'),
    },
  });
  expect(res.status()).toBe(201);
}

const analyseIder = async (page) => (await (await page.request.get('/api/analyser')).json()).map((a) => a.id).sort();

test('FR-42: kjerneflyten fra innlogging til «Kopiert!» med bare tastatur, med synlig fokus og logisk rekkefølge', async ({ page }) => {
  await test.step('Logg inn: rekkefølge og fokus', async () => {
    await page.goto('/logg-inn');
    const stopp = await gjennomgaSiden(page);
    expect(stopp.at(-1)).toContain('Ny bruker? Opprett konto');
  });

  await test.step('Logg inn med testbrukeren', async () => {
    await tabTil(page, 'epost');
    await page.keyboard.type(TESTBRUKER.epost);
    await tabTil(page, 'passord');
    await page.keyboard.type(TESTBRUKER.passord);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/ny-analyse$/);
  });

  await test.step('Ny analyse: rekkefølge og fokus', async () => {
    const stopp = await gjennomgaSiden(page);
    const rekke = ['Prøv med eksempel', 'input#cv', 'textarea#annonse', 'Nøytral', 'Analyser'];
    const plass = rekke.map((t) => stopp.findIndex((s) => s.includes(t)));
    expect(plass.every((p) => p >= 0), `mangler et av ${rekke.join(', ')} i ${stopp.join(' → ')}`).toBe(true);
    expect([...plass].sort((a, b) => a - b)).toEqual(plass);
  });

  await test.step('Ny analyse: CV med filvelgeren, annonsen og «Analyser»', async () => {
    await tabTil(page, 'cv');
    const [velger] = await Promise.all([page.waitForEvent('filechooser'), page.keyboard.press('Space')]);
    await velger.setFiles(join(SETT_1, 'cv.txt'));
    await tabTil(page, 'annonse');
    await page.keyboard.type(ANNONSE);
    // Tonen står på Nøytral. Tab stopper på den valgte radioknappen, og piltastene bytter (sjekkes her og settes tilbake).
    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name: 'Nøytral' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('radio', { name: 'Personlig' })).toBeChecked();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('radio', { name: 'Nøytral' })).toBeChecked();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Analyser' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/analyse\/[^/]+$/);
    await expect(page.locator('#brevforslag li')).toHaveCount(6);
  });

  await test.step('Resultat: rekkefølge og fokus', async () => {
    const stopp = await gjennomgaSiden(page);
    const rekke = ['Hopp til brevutkast', 'button «Alle', '[checkbox]', 'button#kopier'];
    const plass = rekke.map((t) => stopp.findIndex((s) => s.includes(t)));
    expect(plass.every((p) => p >= 0), `mangler et av ${rekke.join(', ')} i ${stopp.join(' → ')}`).toBe(true);
    expect([...plass].sort((a, b) => a - b)).toEqual(plass);
  });

  await test.step('Resultat: filter med Space, «Hopp til brevutkast», to forslag med Space og «Kopier utkast»', async () => {
    // Filterknappen «Mangler» med Space, så tilbake til «Alle» med Space.
    await tabTil(page, page.getByRole('button', { name: /^Mangler/ }));
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: /^Mangler/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: /^Mangler/ })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: /^Alle/ })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: /^Alle/ })).toHaveAttribute('aria-pressed', 'true');

    // «Hopp til brevutkast» står rett før filterknappene.
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#hopp-til-brev')).toBeFocused();
    expect((await fokusInfo(page)).synligFokus, '«Hopp til brevutkast» har ingen synlig fokusmarkering').toBe(true);
    await page.keyboard.press('Enter');
    await expect(page.locator('#brev')).toBeFocused();

    const bokser = page.locator('#brevforslag input[type="checkbox"]');
    await page.evaluate(() => { window.__forrigeFokus = document.activeElement; });
    await page.keyboard.press('Tab');
    sjekkStopp(await fokusInfo(page));
    await expect(bokser.nth(0)).toBeFocused();
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    sjekkStopp(await fokusInfo(page));
    await expect(bokser.nth(2)).toBeFocused();
    await page.keyboard.press('Space');
    await expect(bokser.nth(0)).toBeChecked();
    await expect(bokser.nth(2)).toBeChecked();
    await expect(page.locator('#kopier')).toHaveAttribute('aria-disabled', 'false');

    await tabTil(page, 'kopier');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Kopiert!' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'Kopiert!' })).toBeAttached();
    // Utkastet og utklippstavlen har akkurat forslag 1 og 3, i den rekkefølgen.
    const forventet = `${FORSLAG[0].tekst} ${FORSLAG[2].tekst}`;
    await expect(page.locator('#utkast')).toHaveText(forventet);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(forventet);
  });
});

test('FR-42: D1 og D2 i historikken åpnes med tastatur, fokus går inn, Escape lukker, fokus går tilbake og ingenting slettes', async ({ page }) => {
  // En ny bruker med to analyser, så andre tester som lager analyser for testbrukeren ikke påvirker denne.
  await test.step('Opprett en ny bruker med tastatur', async () => {
    await page.goto('/registrer');
    await tabTil(page, 'epost');
    await page.keyboard.type(`e2e-tastatur-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`);
    await tabTil(page, 'passord');
    await page.keyboard.type('passord123');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/ny-analyse$/);
  });

  await nyAnalyse(page, 'sett-1-utvikler');
  await nyAnalyse(page, 'sett-3-butikkmedarbeider');
  await page.goto('/historikk');
  await expect(page.locator('#historikk tbody tr')).toHaveCount(2);
  const iderFor = await analyseIder(page);

  await test.step('Historikk: rekkefølge og fokus', async () => {
    const stopp = await gjennomgaSiden(page);
    expect(stopp.at(-1)).toContain('Slett alle analyser');
  });

  await test.step('D1 med Enter og Escape', async () => {
    const slett = page.locator('#historikk tbody button').first();
    await tabTil(page, slett);
    await sjekkDialog(page, slett, 'Enter', /^Slette analysen/);
  });

  await test.step('D2 med Space og Escape', async () => {
    const slettAlle = page.getByRole('button', { name: 'Slett alle analyser' });
    await tabTil(page, slettAlle);
    await sjekkDialog(page, slettAlle, 'Space', 'Slette alle analysene dine?');
  });

  expect(await analyseIder(page), 'Escape i D1 eller D2 slettet noe').toEqual(iderFor);
});
