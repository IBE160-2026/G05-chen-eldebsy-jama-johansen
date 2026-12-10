---
title: "Appen starter lokalt i demomodus med database og sider"
ticket: 1
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 1-1

Planen ble godkjent av Mahad H Jama 2026-12-10, før koden ble skrevet. Testene ble skrevet først.

## Filer

- `package.json` (låste versjoner fra Stack), `package-lock.json`, `.nvmrc`, `.env.example`
- `server.js`, `lib/app.js`, `lib/config.js`, `lib/db.js`, `lib/log.js`, `lib/pages.js`, `lib/routes/meta.js`
- `public/` har seks sideskall og `public/css/app.css` med tokens fra DESIGN.md
- `test/unit/` (config, db, log), `test/api/` (meta, pages), `test/helpers/start-app.js`

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-1: uten nøkkel er modus `demo` | `test/unit/config.test.js`, `test/api/meta.test.js` | Grønn. `npm start` uten `.env` gir `{"modus":"demo"}` |
| FR-1: med falsk nøkkel er modus `claude`, og ingen kall går ut | `test/api/meta.test.js` (spion på `fetch`) | Grønn |
| FR-2: banneret finnes på alle seks sidene i demomodus | `test/api/pages.test.js` (node:test) | Grønn. Playwright-testen kommer i 1-2 (se avvik) |
| FR-2: banneret finnes ikke i HTML-en i Claude-modus | `test/api/pages.test.js` | Grønn |
| NFR-16: tom `DATA_DIR` gir tabellene, og `secure_delete` er på | `test/unit/db.test.js` | Grønn |
| NFR-2: `.env.example` viser alle sju variablene uten verdier | Lest mot arkitekturen | OK |
| NFR-3: logging bare via `lib/log.js` med hviteliste | `test/unit/log.test.js`, `test/api/meta.test.js` | Grønn |
| NFR-17: `npm test` bruker `createApp()`, database i minnet og ingen nøkkel | `test/helpers/start-app.js` | 25 av 25 grønne |
| Pakker: låst eksakt, `npm audit` gir 0 funn | `npm audit` | 0 funn |
| AD-13: `HOST` er `127.0.0.1` som standard | `test/unit/config.test.js` | Grønn |

## Avvik og ting som er utsatt

- Storyen sier at banneret i demomodus sjekkes med Playwright. Playwright settes opp i 1-2 (sprintplanen), så her testes banneret i begge modusene med node:test, og Playwright-testen av FR-2 lages i 1-2.
- De beskyttede sidene krever ikke innlogging ennå. Det kommer med sesjonene i 2-1 (AD-9).
- `<!--ANTHROPIC-TEKST-->` (FR-40) kommer i 6-2. Mobilmenyen og resten av designet kommer i E07.
- Utviklermaskinen har Node 24.19. `engines` er `>=22.13 <23`, så npm advarer, men appen og testene virker. Docker og CI bruker Node 22 (1-2).
