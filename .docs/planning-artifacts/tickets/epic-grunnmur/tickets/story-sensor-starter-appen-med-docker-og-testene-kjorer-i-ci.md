---
id: 2
type: story
title: "Sensor starter appen med Docker, og testene kjører i CI"
parent: epic-grunnmur
covers: ["NFR-15"]
okrs: []
invariants: ["NFR-2", "NFR-9", "NFR-15", "NFR-17"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/decisions.md
after: [1]
refined: true
hitl: false
risk: medium
---

# 1-2 Sensor starter appen med Docker, og testene kjører i CI

## Description

**Brukerhistorie:** Som sensor vil jeg starte appen med én kommando uten nøkkel, så jeg kan vurdere den uten oppsett.

Dockerfile, `docker-compose.yml` med volum og port på 127.0.0.1, Playwright-oppsettet og GitHub Actions, så en ny klon starter med én kommando og testene kjører på hver push.

## Requirements

- **NFR-15 — Ny klon:** NÅR `docker compose up --build` kjøres uten `.env`, skal appen svare på http://localhost:3000 i demomodus.
- **NFR-15 — Bare lokalt:** `docker-compose.yml` skal binde porten til `127.0.0.1:3000`, og Dockerfile skal sette `HOST=0.0.0.0`.
- **NFR-16 — Volum:** `docker-compose.yml` skal lagre `/app/data` i det navngitte volumet `cv-data`.
- **NFR-2 — Utenfor bildet:** `.dockerignore` skal utelate `.env`, `data/`, `node_modules`, `.git`, `.docs`, `.logs` og `test/`.
- **NFR-17 — CI:** GitHub Actions skal kjøre `npm test` og `npm run test:e2e` med Node 22 uten nøkkel på hver push.
- **NFR-15 — Healthcheck:** `docker-compose.yml` skal ha en healthcheck mot `/api/meta` med `node`, fordi imaget ikke har curl.
- **NFR-17 — Playwright:** `playwright.config.js` skal starte `node server.js` med midlertidig `DATA_DIR` og uten nøkkel.

## Invariants & Boundaries

- Binding invariants: `NFR-2`, `NFR-9`, `NFR-15`, `NFR-17`
- Must not change: Containeren kjører som brukeren `node`, basert på `node:22.24.0-bookworm-slim` (arkitekturen).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| NFR-15 | Ny klon, `docker compose up --build` | http://localhost:3000 svarer, LAN-IP svarer ikke | Manuelt, før merge |
| NFR-16 | `docker compose down` og `up` igjen | Data finnes fortsatt | Manuelt |
| NFR-17 | Push til GitHub | CI er grønn uten hemmeligheter | GitHub Actions |
| NFR-17 | `npm run test:e2e` | Banner-testen fra 1-1 er grønn i Playwright | Playwright |
| NFR-15 | `docker compose up --build`, så `docker inspect` | Helsestatus `healthy` | Manuelt, og tekstsjekk i `test/unit/docker.test.js` |

Verify: Kjør `docker compose up --build` i en ny klon uten `.env`, åpne http://localhost:3000 og se demobanneret, og se grønn CI på GitHub.

## References

- parent — .docs/planning-artifacts/tickets/epic-grunnmur/epic-grunnmur.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-13; Structural seed and operations; Testing, CI)
- decisions — .docs/planning-artifacts/decisions.md (punkt 3 og 5)

## Notes

- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 13: healthcheck lagt til etter at storyen var ferdig, i commiten «Fiks: Healthcheck i docker-compose mot /api/meta». Prøvd med `docker inspect`: `healthy`.
