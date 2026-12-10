---
type: epic
title: "Innlogging og kryptert lagring"
parent: planning-artifacts
covers: ["E02", "CAP-2", "CAP-3"]
okrs: []
invariants: ["NFR-1", "NFR-2", "NFR-3", "NFR-4", "NFR-5", "NFR-6", "NFR-14"]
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

# Innlogging og kryptert lagring

## Description

Konto, sesjon, kryptering og sletting av konto, pluss testbrukeren med eksempelanalysen som sensor logger inn med ([PRD, E02](../../prd-cv-assistent/prd-cv-assistent.md#e02-innlogging-og-kryptert-lagring)).

## Outcome

En bruker kan registrere seg, logge inn og ut og slette kontoen, testbrukeren finnes alltid, og data lagres kryptert.

## Invariants

Fra initiativet ([planning-artifacts.md](../../planning-artifacts.md#invariants)): NFR-1, NFR-2, NFR-3, NFR-4, NFR-5, NFR-6, NFR-14.

## Requirements

Kravene er PRD-ens egne, med samme ID-er. Akseptkriteriene står i [PRD-en](../../prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) og i storyene.

- **FR-5 — Testbruker og eksempelanalyse:** NÅR appen starter og testbrukeren eller eksempelanalysen av sett 1 mangler, skal appen legge dem inn.
- **FR-6 — Registrering:** NÅR en ny bruker sender gyldig e-post og passord på minst 8 tegn, skal appen opprette kontoen.
- **FR-7 — Innlogget etter registrering:** NÅR registreringen lykkes, skal appen logge inn brukeren og vise «Ny analyse».
- **FR-8 — Innlogging:** NÅR en bruker sender riktig e-post og passord, skal appen logge brukeren inn.
- **FR-9 — Utlogging:** NÅR brukeren logger ut, skal appen avslutte sesjonen.
- **FR-10 — Krever innlogging:** HVIS en bruker uten sesjon åpner en beskyttet side eller rute, SÅ skal appen vise innloggingssiden eller svare 401.
- **FR-11 — Slette konto:** NÅR brukeren bekrefter sletting av kontoen, skal appen slette brukeren og alle analysene og logge brukeren ut.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **2-1** | Ny bruker registrerer seg, logger inn og ut | FR-6, FR-7, FR-8, FR-9, FR-10 | NFR-5, NFR-6, NFR-14 | — |
| **2-2** | Testbrukeren og eksempelanalysen finnes etter oppstart, kryptert | FR-5 | NFR-1, NFR-2, NFR-3 | — |
| **2-3** | Brukeren sletter kontoen for godt | FR-11 | NFR-4 | — |

## Done when

- En ny bruker registrerer seg, logger ut og inn igjen, og «tilbake» etter utlogging gir ingen tilgang (FR-6–FR-10).
- Testbrukeren fra README logger inn i en tom database og har eksempelanalysen (FR-5).
- `data/app.db` inneholder ingen CV-tekst, annonse eller resultat i klartekst (NFR-1).
- Etter sletting av konto finnes ingen rader for brukeren, og innloggingen feiler (FR-11, NFR-4).

## Boundaries

- Non-goal: glemt passord og e-postbekreftelse (arkitekturen, utsatte beslutninger). Sperren mot mange feilede innlogginger er med i FR-8 (PRD 1.10, story 2-1).
- Non-goal: sletting av analyser (E06). E02 eier sletting av hele kontoen.

## References

- parent — .docs/planning-artifacts/planning-artifacts.md, section Capabilities
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart (E02)
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md, section Capability map
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md

## Notes

- Decision: 2026-12-10 — FR-5 er flyttet hit fra E01 (PRD 1.7).
- Decision: 2026-12-10 — Parallell sprintplan: 2-3 trenger ikke 2-2, så 2-2 og 2-3 kan bygges samtidig. 2-2 og 2-3 trenger 1-2 for Playwright.
