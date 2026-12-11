---
title: "Hele kjerneflyten med bare tastatur, sjekket manuelt"
type: feature
ticket: 2
created: '2026-12-11'
status: ready-for-dev
assignee: "David Chen"
baseline_revision: 'fb7da9aad67e79801a8dea1690ef122beb7be884'
route: full
route_source: auto
risk: low
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context:
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** FR-42, NFR-21

**Problem:** Ingen test viser at kjerneflyten kan gjøres med bare tastatur, og den manuelle sjekken med skjermleser og Lighthouse og sammenligningen av skjermbildene med mockupen har ikke noe sted å stå.

**Approach:** En Playwright-test går gjennom kjerneflyten med bare `Tab`, `Shift+Tab`, `Enter`, `Space` og `Escape`, og sjekker synlig fokus og dialogene. Avvik testen finner, rettes. Malene for den manuelle sjekken lages, men fylles ut av et gruppemedlem.

## Boundaries & Constraints

**Always:** NFR-21. Testene trenger ikke nøkkel eller nett (NFR-17). Ingen klikk med mus i tastaturtesten: bare `page.keyboard` og `page.keyboard.type`, og filvelgeren for CV-en.

**Never:** Ingen nye pakker og ingen nye funksjoner. KI-en fyller aldri ut resultatet av VoiceOver, Lighthouse eller sammenligningen av skjermbildene (storyen: «gjøres av et gruppemedlem, ikke av KI-en»). Malene sier tydelig at de ikke er utfylt.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| FR-42 | Kjerneflyten | Testbrukeren på «Logg inn», demomodus, testsett 1 | Innlogging → CV (filvelger åpnet med tastatur) og annonse → «Analyser» → resultat → velg brevforslag med `Space` → «Kopier utkast» → «Kopiert!» | Testen sier hvilket steg som stoppet |
| FR-42 | Synlig fokus | Hvert element `Tab` stopper på i flyten | Elementet er synlig og har en synlig fokusmarkering (outline eller box-shadow) | — |
| FR-42 | Logisk rekkefølge | `Tab` gjennom hver side i flyten | Fokus går i samme rekkefølge som elementene står på siden, og «Hopp til hovedinnhold» er først | — |
| FR-42 | Dialoger | D1 (slette én) og D2 (slette alle) åpnet med tastatur | Fokus går inn i dialogen, `Escape` lukker den, fokus går tilbake til knappen som åpnet den, ingenting slettes | — |
| NFR-21 | Manuell sjekk | `docs/tilgjengelighet.md` | Mal for VoiceOver og Lighthouse per side, med plass til funn og rettinger | Merket «Ikke utfylt» |
| UX | Sammenligning | `docs/skjermbilder/README.md` | Tabell per skjerm mot `kjerneflyt.html` og wireframen, med plass til avvik og rettinger | Merket «Ikke utfylt» |

</frozen-after-approval>

## Code Map

- `test/e2e/hjelpere.js` -- fra 7-1: innlogging som testbruker (`sensor@eksempel.no`), `nyBruker`, eksempelanalysen og `TILSTANDER`. Gjenbrukes.
- `test/e2e/utkast.spec.js:21-45` -- hvordan brevforslag velges og «Kopiert!» står i `role="status"`. Tastaturtesten må gi klippetavle-tilgang i Chromium (`context.grantPermissions(['clipboard-read','clipboard-write'])`) slik utkast-testen gjør.
- `test/e2e/historikk.spec.js:82,122` -- D1 og D2. `public/js/felles/dialog.js` -- `showModal()`, fokus og Escape.
- `public/ny-analyse.html` -- CV (`#cv`, file input), annonse (`#annonse`), tone (radio), «Analyser». Filvelgeren åpnes med `Space` på `#cv`; bruk `page.waitForEvent('filechooser')` og `setFiles('testdata/sett-1-utvikler/cv.txt')`.
- `testdata/sett-1-utvikler/{cv.txt,annonse.txt}` -- gir mock-svaret i demomodus.
- `public/css/app.css` -- `:focus-visible`-stilene. Se etter elementer uten synlig fokus.
- `docs/skjermbilder/README.md` -- har en tom del for 7-2. `docs/tilgjengelighet.md` finnes ikke.

## Tasks & Acceptance

**Execution:**
- [ ] `test/e2e/tastatur.spec.js` -- kjerneflyten med bare tastatur, synlig fokus og rekkefølge per side, og D1 og D2 med Escape. Skriv testen først og se om den er rød.
- [ ] `public/*` -- rett det testen finner (fokusmarkering, rekkefølge, dialogfokus), med minst mulig endring.
- [ ] `docs/tilgjengelighet.md` -- mal: hvordan VoiceOver og Lighthouse kjøres, en tabell per side (VoiceOver: funn, retting; Lighthouse: tilgjengelighetsscore, funn, retting), hvem og dato. Merket «Ikke utfylt».
- [ ] `docs/skjermbilder/README.md` -- tabellen for sammenligningen: skjerm, bilde, mockup/wireframe, avvik, rettet. Merket «Ikke utfylt».
- [ ] `README.md` -- tastaturtesten og lenke til `docs/tilgjengelighet.md`.

**Acceptance Criteria:**
- FR-42: WHEN `npm run test:e2e` kjøres, the system shall gjennomføre kjerneflyten fra innlogging til «Kopiert!» med bare tastatur.
- NFR-21: WHEN et gruppemedlem har sjekket med VoiceOver og Lighthouse, the `docs/tilgjengelighet.md` shall ha plass til funn og rettinger per side.

## Implementation Notes

## Plan Change Log

## Review Triage Log

## Design Notes

- Synlig fokus måles med `getComputedStyle` på det fokuserte elementet: `outline-style` ikke `none` og `outline-width` over 0, eller en `box-shadow`.
- Tastaturtesten kjører på 1280 px. Menyen på 360 px er testet i 7-1.

## Verification

**Commands:**
- `npx playwright test test/e2e/tastatur.spec.js` -- expected: alle grønne
- `npm run test:e2e` -- expected: alle grønne
- `npm test` -- expected: alle grønne

**Manual checks (if no CLI):**
- Et gruppemedlem fyller ut `docs/tilgjengelighet.md` og sammenligningen i `docs/skjermbilder/README.md`.
