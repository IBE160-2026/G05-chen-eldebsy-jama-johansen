---
title: "Alle skjermer består axe og virker på 360 px"
type: feature
ticket: 1
created: '2026-12-11'
status: done
assignee: "David Chen"
baseline_revision: '25e57ee9ef168e1b27140406f77e66f48b5d3c7e'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** NFR-21, NFR-22

**Problem:** Ingen test sjekker WCAG 2.1 AA eller 360 px i dag, og toppmenyen blir ikke til «☰ Meny» under 600 px. Guiden (steg 19) vil ha skjermbilder av alle skjermene.

**Approach:** Én Playwright-spec kjører axe på alle seks sider og tilstandene deres og sjekker 360 px, overskrifter, etiketter, feil i felt, statusregioner og trykkflater. Avvikene den finner, rettes i HTML, CSS og JS. Mobilmenyen bygges som DESIGN.md og EXPERIENCE.md sier. En egen spec tar skjermbilder.

## Boundaries & Constraints

**Always:** NFR-21, NFR-22. Ingen nye funksjoner, bare avvik fra UX og WCAG rettes. Appen virker fortsatt uten JavaScript (`uten-js.spec.js`): uten JS vises menylenkene som før. Testene trenger ikke nøkkel eller nett (NFR-17), og KI-feil lages med stubben på 3101 eller `page.route`.

**Never:** Ingen nye pakker. Ingen endring av meldingstekster (M1–M19) eller flyt. Tastaturgjennomgangen av hele kjerneflyten og den manuelle sjekken med VoiceOver og Lighthouse hører til 7-2. Sammenligningen av skjermbildene med mockupen hører til 7-2.

**Beslutninger (David, 2026-12-11):**
- Skjermbildene lagres i 1280, 375 og 360 px. 375 px er guidens bredde (steg 19), og 360 px er PRD-ens (NFR-22). Rulling og trykkflater testes på 360 px, som er strengest.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| NFR-21 | Alle sider | logg-inn, registrer, ny-analyse, analyse, historikk, personvern (utlogget og innlogget) | axe (wcag2a, wcag2aa, wcag21a, wcag21aa og `heading-order`) gir 0 brudd, nøyaktig én `h1` | Bruddene listes i feilmeldingen |
| NFR-21 | Tilstander | Venting, feil i input, M6, M7, M8, eksempelsvar, tom historikk, dialogene D1–D3, «Fant ikke analysen», demobanner | 0 brudd i hver tilstand | — |
| NFR-21 | Skjemaene | Hvert felt i logg-inn, registrer og ny-analyse | Synlig `<label>` | — |
| NFR-21 | Send med feil | Tomt eller ugyldig felt | `aria-invalid="true"` og `aria-describedby` som peker på meldingen | — |
| NFR-21 | Statusmeldinger | Venting, kopiering, filter, sletting / feilboks | I `role="status"` / feilboksen har `role="alert"` | — |
| NFR-22 | 360 px | Hver side og tilstand | `scrollWidth` ≤ 360 | — |
| NFR-22 | Meny under 600 px | 360 px, med JS | Knappen «☰ Meny» med `aria-expanded` og `aria-controls`. Klikk åpner lista, Escape lukker den og gir fokus til knappen | Uten JS vises lenkene |
| UX | Trykkflater | Knapper, menylenker og avkrysningsbokser (med etiketten) på 360 px | Minst 44 × 44 px | — |
| UX | Skjermbilder | Alle sider og tilstander | PNG i 1280, 375 og 360 px i `docs/skjermbilder/` | — |

</frozen-after-approval>

## Code Map

- `public/*.html` -- alle har `header > a.hopp-lenke, <!--DEMOBANNER-->, nav[aria-label="Hovedmeny"] > a.appnavn + ul.meny`. Menyene er hardkodet, bortsett fra `personvern.html` (`<!--MENY-->` fra `lib/pages.js:31-37`).
- `public/js/felles/` -- `dialog.js`, `logg-ut.js`, `skjema.js` (aria-invalid/describedby), `slett-alle.js`, `utkast.js`. Ingen meny-JS. Ny `meny.js` legges her og lastes av alle seks sider.
- `public/css/app.css:101-149` -- nav og `.meny` (kommentaren «Mobilmenyen kommer i E07»). `.lenkeknapp` har `padding:0` og ingen min-width (142-149). Avkrysningsboksene er 1,25 rem (679), så etiketten må gi trykkflaten. `.score-detaljer{min-width:13rem}` (481) kan gi rulling på 360 px. Historikktabellen blir blokker under 600 px (829-845).
- `.docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md:100-143` -- tilstandene, meldingene og tilgjengelighetskravene. `:125` -- menyen: `<button aria-expanded aria-controls>`, Escape lukker og gir fokus tilbake. `DESIGN.md:288-303` -- brytepunktet 600 px og menyen. `DESIGN.md:290` -- 44 × 44 px.
- `playwright.config.js` -- demo på 3100, Claude-modus med treg stub på 3101 (`stub-ki-feil` i annonsen gir M6, `venting.spec.js:14-53`). M7 og M8 lages med `page.route('**/api/analyser', …)` og 504/502 med meldingen fra `lib/messages.js`.
- Hjelpere som er kopiert mellom specene: innlogging av testbrukeren `sensor@eksempel.no` (`resultat.spec.js:11-17`), `eksempelId` (`resultat.spec.js:20`), `nyBruker` og `nyAnalyse` (`historikk.spec.js:21-30`), «Prøv med eksempel» (`ny-analyse.spec.js:78`), dialogene (`historikk.spec.js:82,122`, `slett-konto.spec.js:33`). Legg de som 7-1 trenger, i `test/e2e/hjelpere.js`. De gamle specene endres ikke.
- `@axe-core/playwright` 4.14.1 finnes i devDependencies og er ikke brukt ennå.

## Tasks & Acceptance

**Execution:**
- [x] `test/e2e/hjelpere.js` -- felles hjelpere for 7-1: innlogging som testbruker, ny bruker, åpne eksempelanalysen, en liste over sider og tilstander (navn + hvordan man kommer dit), og `sjekkAxe(page)` med reglene over.
- [x] `test/e2e/tilgjengelighet.spec.js` -- én test per side og tilstand for axe og én `h1`, testene for etiketter, feil i felt, statusregioner, 360 px, trykkflater og mobilmenyen. Skriv testene først og se dem røde.
- [x] `public/js/felles/meny.js`, `public/*.html`, `public/css/app.css` -- mobilmenyen: JS setter inn knappen «☰ Meny» og en klasse på nav. Under 600 px skjules lista til knappen åpner den. Uten JS endres ingenting.
- [x] `public/css/app.css` og eventuelt `public/*.html` / `public/js/*.js` -- rett bruddene testene finner (trykkflater, rulling, roller), med minst mulig endring.
- [x] `test/e2e/skjermbilder.spec.js` -- lagrer PNG for hver side og tilstand i 1280, 375 og 360 px i `docs/skjermbilder/` med navn som `ny-analyse-360.png`. Kjøres bare med `SKJERMBILDER=1`, så vanlige testkjøringer ikke endrer filer i repoet.
- [x] `package.json` -- `"skjermbilder": "SKJERMBILDER=1 playwright test test/e2e/skjermbilder.spec.js"`.
- [x] `docs/skjermbilder/README.md` -- hvordan bildene lages, og en tom del for sammenligningen i 7-2.
- [x] `README.md` -- tilgjengelighetstestene og `npm run skjermbilder`.

**Acceptance Criteria:**
- NFR-21: WHEN `npm run test:e2e` kjøres, the system shall bestå axe uten brudd på alle sider og tilstander i matrisen.
- NFR-22: WHEN en side vises på 360 px, the system shall ikke gi vannrett rulling.
- UX: WHEN `npm run skjermbilder` kjøres, the system shall lagre skjermbilder av alle sider og tilstander i 1280, 375 og 360 px i `docs/skjermbilder/`.

## Implementation Notes

- Testene var røde før rettingene: på 360 px var appnavnet «CV-assistenten» bare 24 px høyt (trykkflate), og menyknappen fantes ikke. axe fant ingen brudd på 1280 eller 360 px i noen tilstand, og ingen side rullet vannrett på 360 px (heller ikke `.score-detaljer`).
- Rettet: `.appnavn` og `.lenkeknapp` fikk minst 44 px (høyde/bredde), og mobilmenyen (`public/js/felles/meny.js`, lastet av alle seks sider) med CSS under 600 px. Ikonet ☰ er `aria-hidden`, så knappens navn er «Meny».
- Ventetilstanden lages med `page.route` som holder POST-svaret tilbake. M6 kommer fra stubben på 3101, M7 og M8 fra `page.route`. Eksempelsvaret (M11) lages ved å sette `merknader.eksempelsvar` i svaret med `page.route`.
- Skjermbildene: 21 tilstander × 3 bredder = 63 PNG, rundt 7 MB.

## Plan Change Log

- 2026-12-11 (review): `npm run skjermbilder` er nå `playwright test test/e2e/skjermbilder.spec.js` uten `SKJERMBILDER=1`, fordi den formen ikke virker i Windows cmd og PowerShell. Specen kjører når `npm_lifecycle_event` er `skjermbilder` eller `SKJERMBILDER` er satt. Esc-lytteren i `meny.js` ligger på `document`, og den åpne menyen måles også utlogget (logg-inn, registrer, personvern).

## Review Triage Log

**Runde 1 (quick):** 1 medium, 3 low, 1 maybe-false, 3 false eller avvist.

| Funn | Verdikt | Rute | Bevis og handling |
|---|---|---|---|
| `npm run skjermbilder` virker ikke i Windows (`SKJERMBILDER=1`) | medium | patch | Specen kjører nå når `npm_lifecycle_event` er `skjermbilder`. Scriptet har ingen variabel. |
| Den åpne menyen måles bare på én side | low | patch | Lagt til logg-inn, registrer og personvern utlogget med åpen meny. |
| Escape lukker bare når fokus er i nav | low | patch | Lytteren ligger på `document`. Ny test som går ut av menyen med Tab. |
| Kopiering og sletting sjekkes bare som attributter | false | avvist | Meldingene i `role="status"` er testet i `utkast.spec.js:45`, `historikk.spec.js:41` og `slett-konto.spec.js:69`. |
| Menyen kan vises åpen et øyeblikk før JS lastes | maybe-false | avvist | Ville bare vært lavt. Krever måling av første maling på en treg maskin. |
| Storyen og `tickets.toml` sier 1280 og 360 px | low | rettet | Oppdatert til 1280, 375 og 360 px, med Davids beslutning i storyen. |
| Ingen rad i KI-loggen | false | avvist | Kommer i Standard avslutning. |
| 7 MB PNG i git som endres ved hver kjøring | false | avvist | Storyen og guiden (steg 19) vil ha bildene i `docs/skjermbilder/`. De lages bare med `npm run skjermbilder`, ikke i vanlige testkjøringer. |

## Design Notes

- Menyen er progressiv: HTML-en er som før, og `meny.js` legger til knappen. Da virker `uten-js.spec.js` og sider uten JS fortsatt.
- Skjermbildene er ikke en del av `npm run test:e2e`, fordi bildene blir litt ulike på ulike maskiner og ellers ville gitt endringer i git hver gang.
- Inline-lenker i tekst (som «Ny bruker? Opprett konto») regnes ikke som trykkflater. Storyen nevner knapper, menylenker og avkrysningsbokser.

## Verification

**Commands:**
- `npx playwright test test/e2e/tilgjengelighet.spec.js` -- expected: alle grønne
- `npm run test:e2e` -- expected: alle grønne, også `uten-js.spec.js`
- `npm test` -- expected: alle grønne
- `npm run skjermbilder` -- expected: PNG-ene finnes i `docs/skjermbilder/` i 1280, 375 og 360 px

## Code Review

### 2026-12-11 (Mahad H Jama, bmad-code-review)

Funnene står i `.docs/implementation-artifacts/code-review-6-1-og-7-1-2026-12-11.md`: 2 må avgjøres (A1 og A2, avgjort av Mahad), 14 skal rettes (R1–R9 gjelder 6-1, R10–R14 gjelder 7-1), 2 utsatt (U1 og U2, i `.logs/mahad-jama/issues.md`) og 28 avvist.

Alle punktene er rettet: R10–R14 og G1–G2 for 7-1, og A2 er ført i planen for 7-2. Commitene står i code-review-6-1-og-7-1-2026-12-11.md. Storyen er satt til done 2026-12-11 etter code review 6-1 og 7-1, med `refined: true` (R14).
