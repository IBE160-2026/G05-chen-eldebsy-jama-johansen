// Felles hjelpere for story 7-1: tilgjengelighetstestene (tilgjengelighet.spec.js) og skjermbildene
// (skjermbilder.spec.js). Lista TILSTANDER har alle sider og tilstander i matrisen i 7-1, med navnet som brukes
// i testnavnene og filnavnene på skjermbildene. KI-feil lages med stubben på 3101 (M6) eller med page.route
// (M7, M8 og ventingen), så ingenting går ut på nettet (NFR-17). De eldre specene har egne kopier og endres ikke.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { MELDINGER } from '../../lib/messages.js';

const ROOT = join(import.meta.dirname, '..', '..');
const SETT_1_ANNONSE = readFileSync(join(ROOT, 'testdata', 'sett-1-utvikler', 'annonse.txt'), 'utf8').replace(/\r\n/g, '\n');

/** Serveren i Claude-modus med den trege stubben (playwright.config.js). */
export const CLAUDE = 'http://127.0.0.1:3101';

/** Breddene skjermbildene tas i (7-1): skrivebord, guidens 375 px og PRD-ens 360 px. */
export const BREDDER = [1280, 375, 360];

export const TESTBRUKER = Object.freeze({ epost: 'sensor@eksempel.no', passord: 'Testbruker123' });

// WCAG 2.1 A og AA, og overskrifter i rekkefølge (EXPERIENCE.md, «Accessibility Floor»).
const AXE_TAGGER = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** Bruddene axe finner på siden. `.options()` må komme før `.withTags()`, ellers er ikke heading-order med. */
export async function axeBrudd(page) {
  const { violations } = await new AxeBuilder({ page })
    .options({ rules: { 'heading-order': { enabled: true } } })
    .withTags(AXE_TAGGER)
    .analyze();
  return violations;
}

/** Kjører axe på siden og feiler med en liste over bruddene. */
export async function sjekkAxe(page) {
  const violations = await axeBrudd(page);
  const brudd = violations.map((v) => `${v.id} (${v.impact}): ${v.help} – ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(brudd, `axe fant brudd på ${page.url()}`).toEqual([]);
}

/** Bredden på dokumentet. Er den større enn vinduet, ruller siden vannrett (NFR-22). */
export const dokumentbredde = (page) => page.evaluate(() => document.documentElement.scrollWidth);

/**
 * Trykkflater under 44 × 44 px (DESIGN.md, «Layout & Spacing»): knapper, lenker i menyen, og avkrysningsbokser og
 * radioknapper sammen med etiketten. Bare synlige elementer. Lenker i løpende tekst er ikke med (Design Notes i 7-1).
 */
export const forSmaTrykkflater = (page) =>
  page.evaluate(() => {
    const MIN = 44;
    const ut = [];
    for (const el of document.querySelectorAll('button, nav a, input[type="checkbox"], input[type="radio"]')) {
      if (!el.checkVisibility({ visibilityProperty: true })) continue;
      const deler = [el, ...(el.labels ?? [])].map((d) => d.getBoundingClientRect());
      const venstre = Math.min(...deler.map((r) => r.left));
      const hoyre = Math.max(...deler.map((r) => r.right));
      const topp = Math.min(...deler.map((r) => r.top));
      const bunn = Math.max(...deler.map((r) => r.bottom));
      const b = Math.round(hoyre - venstre);
      const h = Math.round(bunn - topp);
      if (b < MIN || h < MIN) ut.push(`${el.tagName.toLowerCase()} «${(el.textContent || el.labels?.[0]?.textContent || el.id).trim()}»: ${b} × ${h} px`);
    }
    return ut;
  });

export async function loggInn(page, { base = '', epost = TESTBRUKER.epost, passord = TESTBRUKER.passord } = {}) {
  await page.goto(`${base}/logg-inn`);
  await page.getByLabel('E-post').fill(epost);
  await page.getByLabel('Passord').fill(passord);
  await page.getByRole('button', { name: 'Logg inn' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
}

/** Ny bruker uten analyser, så historikken er tom. */
export async function nyBruker(page) {
  await page.goto('/registrer');
  await page.getByLabel('E-post').fill(`e2e-a11y-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@eksempel.no`);
  await page.getByLabel('Passord').fill('passord123');
  await page.getByRole('button', { name: 'Opprett konto' }).click();
  await expect(page).toHaveURL(/\/ny-analyse$/);
}

/** Id-en til testbrukerens eksempelanalyse av sett 1 (lib/seed.js). */
export async function eksempelId(page) {
  const analyser = await (await page.request.get('/api/analyser')).json();
  // Den eldste med tittelen er den fra oppstarten. Andre specer lager nyere på testbrukeren, og noen slettes igjen.
  return analyser.findLast((a) => a.stillingstittel === 'Sommerutvikler – web').id;
}

export async function aapneEksempelanalysen(page) {
  await page.goto(`/analyse/${await eksempelId(page)}`);
  await expect(page.locator('#resultat')).toBeVisible();
}

async function provMedEksempel(page) {
  await page.getByRole('button', { name: 'Prøv med eksempel' }).click();
  await expect(page.getByText('Eksempel-CV: Sara Nguyen Lie (testsett 1)')).toBeVisible();
}

/** Svarer på POST /api/analyser med en KI-feil. GET (historikken) går som vanlig. */
async function kiFeil(page, status, kode, melding) {
  await page.route('**/api/analyser', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status, json: { feil: { kode, melding } } })
      : route.continue());
  await provMedEksempel(page);
  await page.getByRole('button', { name: 'Analyser' }).click();
  await expect(page.locator('#skjemafeil')).toContainText(melding);
}

async function aapneDialog(page, knapp, navn) {
  await knapp.click();
  await expect(page.getByRole('dialog', { name: navn })).toBeVisible();
}

/**
 * Alle sider og tilstander i 7-1. `oppsett(page)` går dit og venter til tilstanden vises.
 * Dialogene åpnes bare og bekreftes aldri, så testbrukeren beholder eksempelanalysen.
 */
export const TILSTANDER = [
  { navn: 'logg-inn', oppsett: (page) => page.goto('/logg-inn') },
  {
    // Feil innlogging gir feilboksen med role="alert" (R11, code review 6-1 og 7-1). E-posten finnes ikke, så
    // feilene teller ikke mot sperren for testbrukeren (5 feil på 15 minutter, FR-8), som de andre testene bruker.
    navn: 'logg-inn-feil',
    oppsett: async (page) => {
      await page.goto('/logg-inn');
      await page.getByLabel('E-post').fill('ukjent@eksempel.no');
      await page.getByLabel('Passord').fill('feil-passord');
      await page.getByRole('button', { name: 'Logg inn' }).click();
      await expect(page.locator('#skjemafeil')).toHaveText(MELDINGER.feilInnlogging);
    },
  },
  {
    navn: 'logg-inn-utlopt',
    oppsett: async (page) => {
      await page.goto('/logg-inn?utlopt=1');
      await expect(page.getByRole('status')).toHaveText(MELDINGER.M15);
    },
  },
  { navn: 'registrer', oppsett: (page) => page.goto('/registrer') },
  {
    navn: 'registrer-feil',
    oppsett: async (page) => {
      await page.goto('/registrer');
      await page.getByLabel('E-post').fill('ikke-en-epost');
      await page.getByLabel('Passord').fill('kort');
      await page.getByRole('button', { name: 'Opprett konto' }).click();
      await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();
    },
  },
  { navn: 'ny-analyse', oppsett: (page) => loggInn(page) },
  {
    navn: 'ny-analyse-feil',
    oppsett: async (page) => {
      await loggInn(page);
      await page.getByRole('button', { name: 'Analyser' }).click();
      await expect(page.getByText(MELDINGER.M12annonse)).toBeVisible();
    },
  },
  {
    navn: 'ny-analyse-eksempel',
    oppsett: async (page) => {
      await loggInn(page);
      await provMedEksempel(page);
    },
  },
  {
    // Svaret holdes tilbake, så ventetilstanden står til testen er ferdig (FR-30).
    navn: 'ny-analyse-venting',
    oppsett: async (page) => {
      await loggInn(page);
      await page.route('**/api/analyser', (route) => (route.request().method() === 'POST' ? new Promise(() => {}) : route.continue()));
      await provMedEksempel(page);
      await page.getByRole('button', { name: 'Analyser' }).click();
      await expect(page.getByRole('status').filter({ hasText: MELDINGER.venting })).toBeVisible();
    },
  },
  {
    // M6 fra stubben i Claude-modus. Her er det ingen demobanner.
    navn: 'ny-analyse-m6',
    oppsett: async (page) => {
      await loggInn(page, { base: CLAUDE });
      await provMedEksempel(page);
      await page.getByLabel(/Stillingsannonsen/).fill(`${SETT_1_ANNONSE}\nstub-ki-feil`);
      await page.getByRole('button', { name: 'Analyser' }).click();
      await expect(page.locator('#skjemafeil')).toContainText(MELDINGER.M6);
    },
  },
  {
    navn: 'ny-analyse-m7',
    oppsett: async (page) => {
      await loggInn(page);
      await kiFeil(page, 504, 'ki_tidsavbrudd', MELDINGER.M7);
    },
  },
  {
    navn: 'ny-analyse-m8',
    oppsett: async (page) => {
      await loggInn(page);
      await kiFeil(page, 502, 'ki_ugyldig_svar', MELDINGER.M8);
    },
  },
  {
    navn: 'analyse',
    oppsett: async (page) => {
      await loggInn(page);
      await aapneEksempelanalysen(page);
    },
  },
  {
    // M11 over scoren (FR-4). Svaret merkes som eksempelsvar, så testen ikke trenger en ny analyse.
    navn: 'analyse-eksempelsvar',
    oppsett: async (page) => {
      await loggInn(page);
      const id = await eksempelId(page);
      await page.route(`**/api/analyser/${id}`, async (route) => {
        const svar = await (await route.fetch()).json();
        svar.merknader.eksempelsvar = true;
        await route.fulfill({ json: svar });
      });
      await page.goto(`/analyse/${id}`);
      // M11 står også over brevforslagene (A1, code review E05). Her gjelder det merknaden over scoren.
      await expect(page.locator('#merknader').getByText(MELDINGER.M11)).toBeVisible();
    },
  },
  {
    navn: 'analyse-ikke-funnet',
    oppsett: async (page) => {
      await loggInn(page);
      await page.goto('/analyse/finnes-ikke-finnes-ikke-1');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(MELDINGER.fantIkkeAnalysen);
    },
  },
  {
    navn: 'historikk',
    oppsett: async (page) => {
      await loggInn(page);
      await page.goto('/historikk');
      await expect(page.getByRole('table')).toBeVisible();
    },
  },
  {
    navn: 'historikk-tom',
    oppsett: async (page) => {
      await nyBruker(page);
      await page.goto('/historikk');
      await expect(page.getByText(MELDINGER.M14)).toBeVisible();
    },
  },
  {
    navn: 'historikk-d1',
    oppsett: async (page) => {
      await loggInn(page);
      await page.goto('/historikk');
      await aapneDialog(page, page.locator('#historikk tbody button').first(), /^Slette analysen/);
    },
  },
  {
    navn: 'historikk-d2',
    oppsett: async (page) => {
      await loggInn(page);
      await page.goto('/historikk');
      await aapneDialog(page, page.getByRole('button', { name: 'Slett alle analyser' }), MELDINGER.D2.tittel);
    },
  },
  { navn: 'personvern', oppsett: (page) => page.goto('/personvern') },
  {
    navn: 'personvern-innlogget',
    oppsett: async (page) => {
      await loggInn(page);
      await page.goto('/personvern');
      await expect(page.getByRole('heading', { level: 2, name: 'Dine data' })).toBeVisible();
      // Knappen vises etter at personvern.js har hentet lista (A1). Testbrukeren har eksempelanalysen.
      await expect(page.getByRole('button', { name: 'Slett alle analyser' })).toBeVisible();
    },
  },
  {
    navn: 'personvern-d3',
    oppsett: async (page) => {
      await loggInn(page);
      await page.goto('/personvern');
      await aapneDialog(page, page.getByRole('button', { name: 'Slett konto' }), MELDINGER.D3.tittel);
    },
  },
];
