---
type: epic
title: "Grunnmur"
parent: planning-artifacts
covers: ["E01", "CAP-1"]
okrs: []
invariants: ["NFR-2", "NFR-3", "NFR-9", "NFR-12", "NFR-15", "NFR-16", "NFR-17", "NFR-18", "NFR-19"]
sources:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
companions:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
after: []
refined: true
risk: medium
---

# Grunnmur

## Description

Prosjektet får Express, SQLite, sider med demobanner, KI-modulen med mock-svar, Docker og CI. Alle andre epics bygger på dette ([PRD, E01](../../prd-cv-assistent/prd-cv-assistent.md#e01-grunnmur)).

## Outcome

Sensor kan starte en ny klon uten nøkkel og se appen i demomodus, og gruppa får grønne tester i CI fra første dag.

## Invariants

Fra initiativet ([planning-artifacts.md](../../planning-artifacts.md#invariants)): NFR-2, NFR-3, NFR-9, NFR-12, NFR-15, NFR-16, NFR-17, NFR-18, NFR-19.

## Requirements

Kravene er PRD-ens egne, med samme ID-er. Akseptkriteriene står i [PRD-en](../../prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) og i storyene.

- **FR-1 — Demomodus uten nøkkel:** NÅR appen starter uten `ANTHROPIC_API_KEY`, skal den kjøre i demomodus, og med nøkkel i Claude-modus.
- **FR-2 — Demobanner:** I demomodus skal appen vise demobanneret på alle sider, og i Claude-modus skal banneret ikke finnes i HTML-en.
- **FR-3 — Mock-svar for testsett:** NÅR CV og annonse er fra testsett 1–5, skal appen i demomodus vise det lagrede svaret for settet.
- **FR-4 — Eksempelsvar for annen tekst:** HVIS CV eller annonse ikke er fra et testsett, SÅ skal appen i demomodus vise eksempelsvaret med M11.
- **NFR-15 — Starter fra ny klon:** Appen skal starte med `docker compose up --build` fra en ny klon uten `.env`, i demomodus.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **1-1** | Appen starter lokalt i demomodus med database og sider | FR-1, FR-2 | NFR-2, NFR-3, NFR-9, NFR-16, NFR-17 | — |
| **1-2** | Sensor starter appen med Docker, og testene kjører i CI | NFR-15 | NFR-2, NFR-9, NFR-15, NFR-17 | — |
| **1-3** | Demomodus kjenner igjen testsett og gir mock-svar | FR-3, FR-4 | NFR-9, NFR-12, NFR-18, NFR-19 | — |

## Done when

- `docker compose up --build` fra en ny klon uten `.env` gir appen på http://localhost:3000 med demobanner (NFR-15, FR-2).
- `npm test` og `npm run test:e2e` er grønne i GitHub Actions uten nøkkel og uten hemmeligheter (NFR-17).
- Sett 1–5 gir sitt mock-svar, og en CV som bare ligner et testsett gir eksempelsvaret (FR-3, FR-4).
- `npm audit` gir 0 funn med pakkene låst til versjonene i arkitekturen.

## Boundaries

- Non-goal: innlogging og kryptering (E02). Sidene finnes, men er tomme skall til epicene som eier dem fyller dem.
- Non-goal: Claude-klienten og prompten (E04). E01 lager bare inngangspunktet `analyze()` og mock-klienten.
- Touch point: `testdata/` — avtrykk av testsettene og mock-svar sjekket mot fasit; owner: epic-grunnmur.

## References

- parent — .docs/planning-artifacts/planning-artifacts.md, section Capabilities
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart (E01)
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md, section Capability map
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md

## Notes

- Decision: 2026-12-10 — FR-5 (testbruker og eksempelanalyse) er flyttet til E02, fordi den trenger scrypt og kryptering derfra.
- Decision: 2026-12-10 — Kontrollen av at `cv.pdf` gir samme avtrykk (FR-3) ligger i story 3.1, der PDF-uttrekket lages.
- Decision: 2026-12-10 — OQ-6, tonene: bare sett 1 har brevforslag i alle tre tonene. Sett 2–5 og eksempelsvaret har bare nøytral og viser «Tone: nøytral» (PRD 1.8, story 1-3).
- Decision: 2026-12-10 — Story 1-1 er delt i «app og database» (1-1) og «Docker og CI» (1-2) etter valideringen, fordi den var for stor for én økt.
