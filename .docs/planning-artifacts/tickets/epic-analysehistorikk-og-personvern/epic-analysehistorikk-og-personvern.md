---
type: epic
title: "Analysehistorikk og personvern"
parent: planning-artifacts
covers: ["E06", "CAP-7", "CAP-8"]
okrs: []
invariants: ["NFR-4", "NFR-7", "NFR-8", "NFR-9"]
sources:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
companions:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
after: []
refined: true
risk: low
---

# Analysehistorikk og personvern

## Description

Analysehistorikk med åpning og sletting, teksten om Anthropic ved skjemaet og personvernsiden ([PRD, E06](../../prd-cv-assistent/prd-cv-assistent.md#e06-analysehistorikk-og-personvern)). Kalles «analysehistorikk», ikke «tidligere søknader».

## Outcome

Brukeren har kontroll over egne data: hun ser dem, åpner dem og sletter dem for godt, og vet hva som sendes hvor.

## Invariants

Fra initiativet ([planning-artifacts.md](../../planning-artifacts.md#invariants)): NFR-4, NFR-7, NFR-8, NFR-9.

## Requirements

Kravene er PRD-ens egne, med samme ID-er. Akseptkriteriene står i [PRD-en](../../prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) og i storyene.

- **FR-36 — Analysehistorikk:** Appen skal vise brukerens egne analyser med dato, stillingstittel og match-score, nyeste først.
- **FR-37 — Åpne analyse:** NÅR brukeren åpner en analyse fra historikken, skal appen vise den slik den ble lagret, uten nytt KI-kall.
- **FR-38 — Slette én analyse:** NÅR brukeren bekrefter sletting av en analyse, skal appen slette analysen med all tekst og alle resultater.
- **FR-39 — Slette alle analyser:** NÅR brukeren bekrefter sletting av alle analyser, skal appen slette dem og beholde kontoen.
- **FR-40 — Tekst om Anthropic:** Appen skal vise teksten fra NFR-8 ved skjemaet, med riktig innhold for Claude-modus og demomodus.
- **FR-41 — Personvernside:** Appen skal ha en personvernside med alle punktene i FR-41.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **6-1** | Brukeren ser, åpner og sletter egne analyser | FR-36, FR-37, FR-38, FR-39 | NFR-4, NFR-7 | — |
| **6-2** | Appen er åpen om Anthropic og personvern | FR-40, FR-41 | NFR-8, NFR-9 | — |

## Done when

- En bruker åpner og sletter egne analyser, og slettede analyser finnes ikke i databasen (FR-37–FR-39, NFR-4).
- En annen brukers analyser vises aldri og gir «Fant ikke analysen» (NFR-7).
- Teksten om Anthropic er riktig i begge moduser, og personvernsiden har alle punktene (FR-40, FR-41).

## Boundaries

- Non-goal: «tidligere søknader», eksport av data og deling av analyser (senere trinn).
- Touch point: sletting av konto — knappen står i «Dine data» på personvernsiden; owner: epic-innlogging-og-kryptert-lagring.

## References

- parent — .docs/planning-artifacts/planning-artifacts.md, section Capabilities
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart (E06)
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md, section Capability map
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md

## Notes

- Decision: 2026-12-10 — Parallell sprintplan: E06 trenger ikke E05. 6-1 trenger 4-1 og 2-3, og 6-2 trenger bare 2-3. «Slett alle analyser» i «Dine data» (FR-39) er flyttet fra 6-2 til 6-1, som eier FR-39.
