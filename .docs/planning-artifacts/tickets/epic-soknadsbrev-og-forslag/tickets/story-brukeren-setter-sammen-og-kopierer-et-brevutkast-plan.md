---
title: "Brukeren setter sammen og kopierer et brevutkast"
ticket: 2
status: done
assignee: "David Chen"
---

# Plan og gjennomgang: 5-2

David Chen godkjente planen på forhånd 2026-12-10. Storyen ble bygget i en sky-økt mens han var borte, innenfor grensene han satte: ingen endring i PRD-en, ingen ny stakk, ingen nye pakker og ingenting tatt bort fra guiden. Akseptkriteriene er klare og testbare, så storyen får `refined: true`.

## Filer

- `public/js/felles/utkast.js` (ny, arkitekturen: «Avhuking og utkast skjer bare i nettleseren»): `lagUtkast(brevforslag, valgteNr)` gir teksten i de avhukede forslagene i rekkefølgen de står i lista, skilt med ett mellomrom, uten ny tekst. Ren funksjon uten DOM, så node:test kan teste den direkte
- `lib/messages.js`: «Huk av minst ett forslag for å lage et utkast.», «Kopier utkast», M13a «Kopiert!» og M13b «Kunne ikke kopiere. Merk teksten og trykk Ctrl+C.» fra EXPERIENCE.md
- `public/analyse.html`: seksjonen «Utkast» med `h2`, teksten «Bare teksten i forslagene du har huket av.», utkastboksen, knappen «Kopier utkast» og en skjult statusregion
- `public/js/analyse.js`: hvert brevforslag blir en avkrysningsboks der etiketten er hele forslagsteksten. Utkastet oppdateres med en gang. Uten avkrysning står teksten over, og knappen har `aria-disabled="true"`. «Kopier utkast» bruker `navigator.clipboard.writeText` og viser «Kopiert!» i 3 sekunder. Feiler det, vises M13b, og utkastteksten blir markert. Avhukingen lagres verken på serveren eller i `localStorage`
- `public/css/app.css`: avkrysningsboksen i brevforslagskortet, 2 px kant i `primary` når det er huket av, utkastboksen (`draft`) og knappen over hele bredden på 360 px
- Tester (skrives først):
  - `test/unit/utkast.test.js` (ny): forslag 3 og 1 huket av gir forslag 1 + forslag 3. Ingen huket av gir tom tekst. Ukjente nr ignoreres. Utkastet er bare tekst fra forslagene
  - `test/e2e/utkast.spec.js` (ny): huk av 1 og 3 i sett 1, «Kopier utkast», og utklippstavlen har forslag 1 og 3 i rekkefølge (Verify). M13a og «Kopiert!». Ingen avhuket etter ny åpning, og ingenting i `localStorage`. Uten avkrysning: teksten og `aria-disabled`. Kopiering som feiler gir M13b og markert tekst

Ingen nye pakker.

## Valg

- **Skilletegn:** forslagene skilles med ett mellomrom, slik EXPERIENCE.md sier («Forslagene skilles med mellomrom»)
- **Rekkefølge:** rekkefølgen i lista, ikke rekkefølgen brukeren huket av i
- **Knappen uten avkrysning** er `aria-disabled`, ikke `disabled`, så den fortsatt kan få fokus. Et trykk da sier «Huk av minst ett forslag for å lage et utkast.» i statusregionen
- **Utkastet kan ikke redigeres** (EXPERIENCE.md). Se åpne spørsmål
- **M13b** vises i en `role="alert"` under knappen. M13a står på knappen i 3 sekunder og i en skjult statusregion

## Åpne spørsmål til gruppa (fra guidens steg 17, ikke bygget)

Samme spørsmål som i planen for 5-1. De som gjelder utkastet:

1. **Redigere brevet:** guiden sier at brukeren kan redigere brevet. EXPERIENCE.md sier at utkastet ikke er redigerbart, og FR-34 sier «uten ny tekst». Et redigerbart felt ville la brukeren skrive selv, men da er det ikke lenger bare KI-forslag
2. **Laste ned som .txt:** guiden sier at brevet kan lastes ned som .txt. Ingen FR har det. «Kopier utkast» (FR-35) er med
3. **Malbrev i demomodus** og **nøkkelord:** se planen for 5-1

## Akseptkriteriene

Testene ble skrevet først og sett røde: `utkast.test.js` fant ikke `public/js/felles/utkast.js`, og alle 5 Playwright-testene feilet. Én test feilet også etter koden: Playwright venter på at en knapp med `aria-disabled="true"` blir aktiv før den klikker. Appen var riktig, så testen klikker nå med `force` og sjekker i tillegg at knappen kan få fokus.

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-34 Utkast i rekkefølge | `utkast.test.js`, `utkast.spec.js` | Forslag 3 og 1 huket av gir forslag 1 + forslag 3, både i `lagUtkast()` og i nettleseren |
| FR-34 Ingen ny tekst | `utkast.test.js` | Utkastet minus teksten i de valgte forslagene er tomt. Ingen linjeskift og ingen doble mellomrom |
| FR-34 Ikke lagret | `utkast.spec.js` | Etter ny åpning er ingen bokser huket av, utkastet viser teksten for ingen valgt, og `localStorage` og `sessionStorage` er tomme. Avhukingen sender ingenting til serveren (lest i `analyse.js`, ikke testet) |
| FR-34 Ingen valgt | `utkast.spec.js` | «Huk av minst ett forslag for å lage et utkast.» og `aria-disabled="true"`. Et trykk kopierer ingenting og sier teksten i statusregionen |
| FR-35 Kopier | `utkast.spec.js` | Utklippstavlen har forslag 1 og 3. Knappen og statusregionen viser «Kopiert!» (M13a), og knappen går tilbake til «Kopier utkast» |
| FR-35 Feil | `utkast.spec.js` | En utklippstavle som avviser, gir M13b, og utkastteksten er markert |
| FR-42 Tastatur | `utkast.spec.js` | Mellomrom huker av en boks, og utkastet oppdateres |
| Verify i storyen | `utkast.spec.js` og skjermbilde på 360 px | Forslag 1 og 3 i sett 1, «Kopier utkast», og teksten i utklippstavlen er forslag 1 og 3 i rekkefølge |

`npm test`: 359 av 359 grønne. Playwright: 51 av 51 grønne (i sky-økten med den forhåndsinstallerte Chromium via en lokal innpakning av `playwright.config.js`, som ikke ligger i repoet). En axe-sjekk (WCAG 2.1 AA) av resultatsiden med to forslag huket av fant ingen brudd på 1100 px eller 360 px, og siden ruller ikke vannrett på 360 px. Storyen gjelder ikke Docker.

## Code Review

### 2026-12-11

Code review E05 (Mahad, bmad-code-review): 5 må avgjøres, 6 skal rettes, 1 utsatt og 13 avvist for hele epicen. Alt står i [code-review-E05-2026-12-11.md](../../../../implementation-artifacts/code-review-E05-2026-12-11.md). Her er funnene for 5-2:

- [x] [Review][Decision] A1 Et eksempelsvar kan bli til et utkast om en annen person. Anbefalt: (a) M11 også over brevforslagene
- [x] [Review][Decision] A5 Utkastet er KI-tekst uten KI-merking. Anbefalt: (a) «Bare teksten i forslagene fra KI som du har huket av.»
- [x] [Review][Patch] R1 «Kopiert!» kan bli stående på knappen [public/js/analyse.js:192-221]
- [x] [Review][Patch] R2 Ingen test for at avhukingen ikke sender noe til serveren [test/e2e/utkast.spec.js]
- [x] [Review][Defer] U1 KI-loggens «Vår vurdering» for 5-1 og 5-2 er skrevet av KI [docs/ki-bruk-og-kvalitetssikring.md]. Utsatt: bare David kan skrive sin egen vurdering
- [x] [Review][Patch] G1 M21 var usann når lista var tom og krav var dekket. Nå «Ingen brevforslag for denne analysen.» (gjennomgang av rettelsene) [lib/messages.js]
- [x] [Review][Patch] G2 En kopiering som ikke var ferdig, kunne skrive «Kopiert!» (gjennomgang av rettelsene) [public/js/analyse.js]

Alle punktene er rettet. Commitene står i code-review-E05-2026-12-11.md. Storyen er satt til done 2026-12-11 etter code review E05.
