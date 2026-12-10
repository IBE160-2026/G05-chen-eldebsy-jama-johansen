---
type: epic
title: "Design og universell utforming"
parent: planning-artifacts
covers: ["E07", "CAP-9"]
okrs: []
invariants: ["NFR-21", "NFR-22"]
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

# Design og universell utforming

## Description

Sluttsjekken av alle skjermer mot UX-dokumentet, 360 px og WCAG 2.1 AA ([PRD, E07](../../prd-cv-assistent/prd-cv-assistent.md#e07-design-og-universell-utforming)). Hver story i E01–E06 bygger inn tilgjengelighet underveis, så E07 retter bare det som gjenstår.

## Outcome

Sensor og brukere med tastatur, skjermleser eller mobil kan gjennomføre hele kjerneflyten.

## Invariants

Fra initiativet ([planning-artifacts.md](../../planning-artifacts.md#invariants)): NFR-21, NFR-22.

## Requirements

Kravene er PRD-ens egne, med samme ID-er. Akseptkriteriene står i [PRD-en](../../prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) og i storyene.

- **FR-42 — Bare tastatur:** Appen skal la brukeren gjennomføre kjerneflyten med bare tastatur, fra innlogging til kopiert utkast.
- **NFR-21 — WCAG 2.1 AA:** Alle skjermer og tilstander i kjerneflyten skal bestå axe-sjekken for WCAG 2.1 AA uten brudd.
- **NFR-22 — Mobil:** Alle skjermer i kjerneflyten skal virke uten vannrett rulling på 360 px bredde.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **7-1** | Alle skjermer består axe og virker på 360 px | NFR-21, NFR-22 | NFR-21, NFR-22 | — |
| **7-2** | Hele kjerneflyten med bare tastatur, sjekket manuelt | FR-42 | NFR-21 | — |

## Done when

- axe-testene i Playwright er grønne for alle skjermer og tilstander i kjerneflyten (NFR-21).
- Playwright går gjennom kjerneflyten med bare tastatur, og den manuelle sjekken er dokumentert (FR-42).
- Alle skjermer er sjekket på 360 px uten vannrett rulling (NFR-22).

## Boundaries

- Non-goal: nye funksjoner. E07 retter bare avvik fra UX-dokumentet og WCAG.

## References

- parent — .docs/planning-artifacts/planning-artifacts.md, section Capabilities
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart (E07)
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md, section Capability map
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md

## Notes

- Decision: 2026-12-10 — Parallell sprintplan: 7-1 har alle storyene som lager eller endrer en skjerm direkte i `after` (3-3, 4-2, 5-2, 6-1, 6-2). 7-2 venter på 7-1, så den manuelle sjekken gjøres på den ferdige versjonen.
