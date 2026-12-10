---
title: "Prøv med eksempel og valg av tone"
ticket: 3
status: in-review
assignee: "David Chen"
---

# Plan og gjennomgang: 3-3

Planen ble godkjent av David Chen 2026-12-10 sammen med planen for 3-2, før koden ble skrevet. Testene ble skrevet først og sett røde (5 av 15 API-tester og 2 av 6 Playwright-tester). FR-22-testen for nøytral var grønn fra start, fordi tonevalget kom med 3-2.

## Filer

- `lib/routes/analyser.js`: `GET /api/eksempel` gir `{ annonse, cvNavn }` fra testsett 1, lest én gang ved oppstart. `POST /api/analyser` tar `eksempel=sett-1` i stedet for en fil og bruker `cv.txt` fra sett 1. Et annet eksempel, eller eksempel sammen med en fil, gir 400. En ukjent tone gir 400 `ugyldig_tone` med feltet `tone`
- `lib/messages.js`: `ugyldigTone`. EXPERIENCE.md har ingen tekst for dette, fordi skjemaet bare har de tre radioknappene
- `public/ny-analyse.html`, `public/js/ny-analyse.js`, `public/css/app.css`: boksen «Vil du se hvordan det virker først?» med «Prøv med eksempel». Eksempelet viser «Eksempel-CV: Sara Nguyen Lie (testsett 1)» i stedet for filvalget, med «Bruk egen fil»
- Tester: nye tilfeller i `test/api/ny-analyse.test.js` og `test/e2e/ny-analyse.spec.js`

Ingen nye pakker.

## Valg

- Fokus går til eksempelboksen når eksempelet vises, og til filvalget etter «Bruk egen fil»
- «Bruk egen fil» lar annonsen stå

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-21 «Prøv med eksempel» + «Analyser» | `ny-analyse.spec.js` | Annonsen fylles inn, filvalget skjules, og en ny analyse av sett 1 lagres og åpnes |
| FR-21 Send uten opplasting | `ny-analyse.test.js` | `eksempel=sett-1` gir 201, og KI-klienten får `cv.txt` fra sett 1 |
| FR-21 Bare sett 1 | `ny-analyse.test.js` | `sett-2`, en sti og eksempel sammen med en fil gir 400 uten KI-kall |
| FR-22 Skjemaet åpnes | `ny-analyse.spec.js` | Nøytral er valgt |
| FR-22 `tone=sint` | `ny-analyse.test.js` | 400, feltet `tone`, ingen KI-kall og ingen lagret analyse |
| FR-22 De tre tonene | `ny-analyse.test.js` | Alle godtas, og uten tone lagres nøytral |

`npm test`: 236 av 236 grønne. Playwright: 32 av 32 grønne. Skjemaet er også sett i nettleseren på 360 px og 1100 px.
