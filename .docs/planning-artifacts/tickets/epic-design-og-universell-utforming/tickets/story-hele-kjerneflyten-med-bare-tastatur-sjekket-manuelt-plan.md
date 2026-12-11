---
title: "Hele kjerneflyten med bare tastatur, sjekket manuelt"
type: feature
ticket: 2
created: '2026-12-11'
status: in-review
assignee: "Mahad H Jama"
baseline_revision: 'fb7da9aad67e79801a8dea1690ef122beb7be884'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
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

**Never:** Ingen nye pakker og ingen nye funksjoner. KI-en fyller aldri ut resultatet av skjermleseren, Lighthouse eller sammenligningen av skjermbildene (storyen: «gjøres av et gruppemedlem, ikke av KI-en»). Malene sier tydelig at de ikke er utfylt.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| FR-42 | Kjerneflyten | Testbrukeren på «Logg inn», demomodus, testsett 1 | Innlogging → CV (filvelger åpnet med tastatur) og annonse → «Analyser» → resultat → velg brevforslag med `Space` → «Kopier utkast» → «Kopiert!» | Testen sier hvilket steg som stoppet |
| FR-42 | Synlig fokus | Hvert element `Tab` stopper på i flyten | Elementet er synlig og har en synlig fokusmarkering (outline eller box-shadow) | — |
| FR-42 | Logisk rekkefølge | `Tab` gjennom hver side i flyten | Fokus går i samme rekkefølge som elementene står på siden, og «Hopp til hovedinnhold» er først | — |
| FR-42 | Dialoger | D1 (slette én) og D2 (slette alle) åpnet med tastatur | Fokus går inn i dialogen, `Escape` lukker den, fokus går tilbake til knappen som åpnet den, ingenting slettes | — |
| NFR-21 | Manuell sjekk | `docs/tilgjengelighet.md` | Mal for skjermleser og Lighthouse per side, med plass til funn og rettinger | Utfylt av Mahad 2026-12-11 |
| UX | Sammenligning | `docs/skjermbilder/README.md` | Tabell per skjerm mot `kjerneflyt.html` og wireframen, med plass til avvik og rettinger | Utfylt av Mahad 2026-12-11 |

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
- [x] `test/e2e/tastatur.spec.js` -- kjerneflyten med bare tastatur, synlig fokus og rekkefølge per side, og D1 og D2 med Escape. Skriv testen først og se om den er rød.
- [x] `public/*` -- rett det testen finner (fokusmarkering, rekkefølge, dialogfokus), med minst mulig endring.
- [x] `docs/tilgjengelighet.md` -- mal: hvordan skjermleseren og Lighthouse kjøres, en tabell per side (skjermleser: funn, retting; Lighthouse: tilgjengelighetsscore, funn, retting), hvem og dato. Merket «Ikke utfylt».
- [x] `docs/skjermbilder/README.md` -- tabellen for sammenligningen: skjerm, bilde, mockup/wireframe, avvik, rettet. Merket «Ikke utfylt».
- [x] `README.md` -- tastaturtesten og lenke til `docs/tilgjengelighet.md`.

**Acceptance Criteria:**
- FR-42: WHEN `npm run test:e2e` kjøres, the system shall gjennomføre kjerneflyten fra innlogging til «Kopiert!» med bare tastatur.
- NFR-21: WHEN et gruppemedlem har sjekket med skjermleser og Lighthouse, the `docs/tilgjengelighet.md` shall ha plass til funn og rettinger per side.

## Implementation Notes

- Testen var rød de første kjøringene, men bare på grunn av feil i selve testen (feil søk etter avkrysningsboksene, to Shift+Tab i stedet for ett, og `blur()` som ikke flytter startpunktet for Tab i Chromium). Appen besto alle sjekkene: synlig fokus, rekkefølge, filvelger med Mellomrom, «Kopiert!», og D1/D2 med Escape. Derfor ingen endringer i `public/*`.
- Kontroll av at testen faktisk fanger feil: med `input[type="checkbox"]:focus-visible { outline: none; }` lagt til midlertidig i `app.css` feilet testen med «input#brevforslag-1[checkbox] … har ingen synlig fokusmarkering». Endringen ble fjernet igjen.
- Rekkefølgen sjekkes med `compareDocumentPosition` mot det forrige fokuserte elementet, og «Hopp til hovedinnhold» må være første stopp. Shift+Tab sjekkes ett steg tilbake på hver side.
- Testbrukeren får én ny analyse av sett 1 per kjøring (som i flere eldre specer). D1/D2-testen bruker en ny bruker, registrert med tastatur, med to analyser lagt inn gjennom API-et, og sammenligner id-ene før og etter Escape. Andre specer som lager analyser for testbrukeren samtidig, påvirker den derfor ikke.
- Taket for Tab-løkkene regnes ut fra antallet elementer som kan få fokus på siden, pluss 10. En box-shadow teller bare som fokusmarkering hvis den er annerledes enn på en kopi av elementet uten fokus.
- Malene `docs/tilgjengelighet.md` og sammenligningen i `docs/skjermbilder/README.md` er merket «Ikke utfylt» og fylles ut av et gruppemedlem.

- Manuell sjekk 2026-12-11 (Mahad H Jama, Windows 11, Chrome 158.0.8127.109, Windows Skjermleser, Lighthouse i Chrome): bare tastatur, skjermleser, Lighthouse (100 på seks sider, desktop og mobil) og sammenligningen med mockupen er gjort og ført i `docs/tilgjengelighet.md` og `docs/skjermbilder/README.md`. Funn: (1) B4.7: «Analysen er slettet.» ble ikke lest opp, fordi fokus gikk til overskriften rett etter at statusen ble skrevet. Rettet i `da6ffba` (fokus til `#slettestatus`, test først). (2) D3: feilboksen for M6–M8 manglet fet overskrift, som DESIGN.md krever. Rettet i `93ac12c` (test først). Resten av avvikene mot mockupen er godtatt, fordi mockupen er eldre enn spesifikasjonen (begrunnelse per rad i README-en for skjermbildene).
- B4.7 er sjekket på nytt av Mahad med Windows Skjermleser etter rettelsen: «Analysen er slettet.» leses opp begge gangene ved to slettinger på rad. Åpent: M15, M6–M8, M11 og «Prøv med eksempel» er ikke sjekket med skjermleser. Dette står i `docs/tilgjengelighet.md`.
- D4–D6 i sammenligningen: en KI i en annen chat gjorde en første sammenligning. Mahad gikk så selv gjennom skjermene og bekreftet avvikene.

## Plan Change Log

- 2026-12-11: Tastaturtesten bruker også `ArrowRight` og `ArrowLeft` i radiogruppen for tone. Nøkkellista i Boundaries nevner ikke piltastene, men det er slik en radiogruppe brukes med tastatur (EXPERIENCE.md, «Interaction Primitives»). Tonen settes tilbake til Nøytral før «Analyser».
- 2026-12-11: Den manuelle sjekken gjøres med Windows Skjermleser (Narrator) og Lighthouse i Chrome på Windows, ikke med VoiceOver. Mahad endret dette (storyen, Notes). Intent er endret fra «VoiceOver» til «skjermleser», og malen i `docs/tilgjengelighet.md` er skrevet om for Windows.

## Review Triage Log

**Runde 1 (quick):** 2 medium, 5 low, 1 false.

| Funn | Verdikt | Rute | Bevis og handling |
|---|---|---|---|
| D1/D2 teller analysene til den delte testbrukeren, mens andre specer legger til analyser samtidig | medium | patch | Egen bruker med to analyser, og id-ene sammenlignes. Grønn 20 av 20 med `--repeat-each=10 --workers=4`. |
| Fast tak på 60 og 40 Tab-trykk sprekker når testbrukeren har mange analyser | medium | patch | Taket regnes ut fra antall elementer som kan få fokus. |
| Utklippstavlen sammenlignes bare med `#utkast` | low | patch | Sjekker nå at det er nøyaktig forslag 1 og 3 fra mock-svaret. |
| Løkkene stopper stille og trykker Space der fokus er | low | patch | `tabTil` med tydelig melding om målet. |
| All box-shadow telles som fokusmarkering | low | patch | Skyggen må være annerledes enn uten fokus. Prøvd med midlertidig CSS. |
| Sammenligningstabellen mangler tilstander og bredder | low | patch | Én rad per tilstand med 1280, 375 og 360 px. |
| Piltaster brukes på radioknappene | low | patch | Beholdt og ført i Plan Change Log: piltaster er slik en radiogruppe brukes. |
| Ingen rad i KI-loggen | false | avvist | Kommer i Standard avslutning. |

## Design Notes

- Synlig fokus måles med `getComputedStyle` på det fokuserte elementet: `outline-style` ikke `none` og `outline-width` over 0, eller en `box-shadow`.
- Tastaturtesten kjører på 1280 px. Menyen på 360 px er testet i 7-1.

## Observasjoner til sammenligningen med mockupen

Fra code review 6-1 og 7-1 (2026-12-11, A2): sammenligningen blir i 7-2 og gjøres av et gruppemedlem. Dette er KI-ens observasjoner til hjelp, ikke selve sammenligningen. Claude tok bilder av mockupen (`mockups/kjerneflyt.html`) for «Analysehistorikk» og «Ny analyse» i 1280 og 360 px og sammenlignet dem med `docs/skjermbilder/`:

- Oppsett, rekkefølge, tekster, knapper og «☰ Meny» stemmer på begge skjermene.
- På 360 px går «Slett» i historikken over hele bredden av blokken. I mockupen er den en liten knapp. DESIGN.md sier bare at hver rad blir en blokk.
- `historikk-*.png` viser fire like analyser («Sommerutvikler – web», 69 %), fordi andre tester har laget analyser for testbrukeren. Mockupen viser ulike titler, også «Uten tittel». Et nytt bilde med ulike analyser viser mer.
- Radioknappene for tone er mindre enn i mockupen. Trykkflaten er likevel minst 44 px med etiketten (testet i 7-1).
- `logg-inn-feil-*.png` (fra R11) er tatt på Windows, de andre bildene på Mac, så skriften er litt ulik.

## Verification

**Commands:**
- `npx playwright test test/e2e/tastatur.spec.js` -- expected: alle grønne
- `npm run test:e2e` -- expected: alle grønne
- `npm test` -- expected: alle grønne

**Manual checks (if no CLI):**
- Et gruppemedlem fyller ut `docs/tilgjengelighet.md` og sammenligningen i `docs/skjermbilder/README.md`.
