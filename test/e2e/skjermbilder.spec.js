// Story 7-1: skjermbilder av alle sider og tilstander i 1280, 375 og 360 px (guiden steg 19, NFR-22).
// Lagres i docs/skjermbilder/ som <tilstand>-<bredde>.png. Kjøres bare med `npm run skjermbilder` (eller SKJERMBILDER satt),
// så `npm run test:e2e` ikke endrer filer i repoet. npm setter npm_lifecycle_event, så scriptet virker også på Windows. Sammenligningen med mockupen hører til 7-2.
import { join } from 'node:path';
import { test } from '@playwright/test';
import { TILSTANDER } from './hjelpere.js';

const MAPPE = join(import.meta.dirname, '..', '..', 'docs', 'skjermbilder');
const BREDDER = [1280, 375, 360];

const KJOR = process.env.npm_lifecycle_event === 'skjermbilder' || Boolean(process.env.SKJERMBILDER);
test.skip(!KJOR, 'Skjermbildene lages bare med npm run skjermbilder.');

test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

for (const { navn, oppsett } of TILSTANDER) {
  for (const bredde of BREDDER) {
    test(`${navn}-${bredde}.png`, async ({ page }) => {
      await page.setViewportSize({ width: bredde, height: 800 });
      await oppsett(page);
      await page.screenshot({ path: join(MAPPE, `${navn}-${bredde}.png`), fullPage: true, animations: 'disabled', caret: 'hide' });
    });
  }
}
