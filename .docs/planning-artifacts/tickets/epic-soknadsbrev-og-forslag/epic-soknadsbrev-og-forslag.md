---
type: epic
title: "Søknadsbrev og CV-forslag i forslagsmodus"
parent: planning-artifacts
covers: ["E05", "CAP-6"]
okrs: ["OKR-3", "OKR-4"]
invariants: ["NFR-11", "NFR-14"]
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

# Søknadsbrev og CV-forslag i forslagsmodus

## Description

Formuleringsforslag og neste steg per krav, brevforslag i valgt tone, avhuking, utkast og «Kopier» ([PRD, E05](../../prd-cv-assistent/prd-cv-assistent.md#e05-søknadsbrev-og-cv-forslag-i-forslagsmodus)). CV-forslag betyr formuleringsforslag per krav. Appen skriver ikke om CV-en.

## Outcome

Studenten får forslag hun selv velger fra, og et brevutkast som bare består av de valgte forslagene.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-3 | Svartid i Claude-modus | Ikke målt | < 30 s | < 15 s | < 8 s | Tid per kjøring i evalueringen | 5-1 |
| OKR-4 | Kostnad per analyse | Ikke målt | < 1 kr | < 0,25 kr | < 0,05 kr | Tokenbruk × modellpris | 5-1 |

## Invariants

Fra initiativet ([planning-artifacts.md](../../planning-artifacts.md#invariants)): NFR-11, NFR-14.

## Requirements

Kravene er PRD-ens egne, med samme ID-er. Akseptkriteriene står i [PRD-en](../../prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) og i storyene.

- **FR-32 — Formuleringsforslag og neste steg:** Appen skal vise et formuleringsforslag ved hvert delvis krav og et neste steg ved hvert krav som mangler.
- **FR-33 (OKR-3, OKR-4) — Brevforslag:** NÅR gap-analysen er ferdig, skal appen vise ett brevforslag per dekket eller delvis krav, i valgt tone, i samme KI-kall.
- **FR-34 — Utkast av valgte forslag:** NÅR brukeren huker av brevforslag, skal appen sette dem sammen til ett utkast uten ny tekst.
- **FR-35 — Kopier utkastet:** Appen skal la brukeren kopiere utkastet med en «Kopier»-knapp.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **5-1** | Forslag per krav og brevforslag i valgt tone | FR-32, FR-33 | NFR-11, NFR-14 | OKR-3, OKR-4 |
| **5-2** | Brukeren setter sammen og kopierer et brevutkast | FR-34, FR-35 | NFR-11 | — |

## Done when

- Sett 1 gir 6 brevforslag, hvert med kravene det bygger på (FR-33).
- Utkastet inneholder bare teksten i de avhukede forslagene, i rekkefølge, og avhukingen er borte etter ny åpning (FR-34).
- Ingen forslag for sett 3 nevner truckførerbevis (NFR-11, sjekket i evalueringen).

## Boundaries

- Non-goal: full omskriving av CV-en og ferdig søknadsbrev (PRD, Omfang og ikke-mål).
- Non-goal: lagring av avhuking eller utkast.

## References

- parent — .docs/planning-artifacts/planning-artifacts.md, section Capabilities
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart (E05)
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md, section Capability map
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md

## Notes

- Decision: 2026-12-10 — Parallell sprintplan: 5-1 trenger 4-1 (resultatsiden), ikke 4-2, og bygges mot mock-svarene. NFR-11-regelen i prompten ligger i 4-2. NFR-11 binder fortsatt forslagene i E05.
