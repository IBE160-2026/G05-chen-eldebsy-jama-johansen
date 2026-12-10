---
title: "Sensor starter appen med Docker, og testene kjører i CI"
ticket: 2
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 1-2

Planen ble godkjent av Mahad H Jama 2026-12-10, før koden ble skrevet. Testene ble skrevet først og sett røde.

## Filer

- `Dockerfile`, `docker-compose.yml`, `.dockerignore`
- `playwright.config.js`, `.github/workflows/test.yml`, skriptet `test:e2e` i `package.json`
- `test/unit/docker.test.js`, `test/e2e/banner.spec.js`
- `README.md`: Docker-start, nullstilling og Playwright

Ingen nye pakker. `@playwright/test` var allerede med fra 1-1.

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| NFR-15: ny klon, `docker compose up --build` uten `.env`, appen svarer på http://localhost:3000 i demomodus | Manuelt i en ny klon | OK. `/api/meta` gir `{"modus":"demo"}`, og banneret står på `/logg-inn` |
| NFR-15: porten bindes til `127.0.0.1:3000`, og Dockerfile setter `HOST=0.0.0.0` | `test/unit/docker.test.js` og manuelt | Grønn. `127.0.0.1` svarer 200. Ingen av maskinens andre IPv4-adresser svarer, heller ikke Wi-Fi på LAN |
| NFR-16: `/app/data` i volumet `cv-data`. Data finnes etter `down` og `up` | `test/unit/docker.test.js` og manuelt | Grønn. En markørrad i `brukere` fantes etter `down` og `up` |
| NFR-2: `.dockerignore` utelater `.env`, `data/`, `node_modules`, `.git`, `.docs`, `.logs` og `test/` | `test/unit/docker.test.js` og `ls /app` i containeren | Grønn. `testdata/` er med |
| NFR-17: GitHub Actions kjører `npm test` og `npm run test:e2e` med Node 22 uten nøkkel på hver push | GitHub Actions, run 48540609563 | Grønn. Ingen hemmeligheter |
| NFR-17: `playwright.config.js` starter `node server.js` med midlertidig `DATA_DIR` og uten nøkkel | `test/e2e/banner.spec.js` | 7 av 7 grønne lokalt og i CI |
| NFR-17: banner-testen fra 1-1 er grønn i Playwright | `test/e2e/banner.spec.js` | Grønn på alle seks sidene |
| Containeren kjører som `node` på `node:22.24.0-bookworm-slim` | `test/unit/docker.test.js` og `id -un` i containeren | OK |

## Avvik og ting å vite

- `.dockerignore` tar også ut `_bmad`, `_bmad-output`, `.claude`, `.github`, `docs`, `test-results` og `playwright-report`. Mahad godkjente dette 2026-12-10. Det er ikke appkode.
- Det finnes ingen brukerdata ennå (innlogging kommer i 2-1). Derfor ble omstarten sjekket med en markørrad direkte i SQLite.
- Playwright bruker port 3100, så Docker på 3000 kan kjøre samtidig. En tom `ANTHROPIC_API_KEY` i miljøet vinner over en `.env` med nøkkel (sjekket med `process.loadEnvFile`), så e2e går alltid i demomodus.
- GitHub varsler at `actions/checkout@v4` og `actions/setup-node@v4` bruker Node 20, som er utgått på runnerne. Testene påvirkes ikke. Oppgradering til nyere versjoner kan tas senere.
- Stub-konfigurasjonen med `KI_KLIENT=stub` (arkitekturen, «Testing») kommer i 4-2.
