---
type: epic
title: "Gap-analyse"
parent: planning-artifacts
covers: ["E04", "CAP-5", "CAP-10"]
okrs: ["OKR-1", "OKR-2", "OKR-3", "OKR-4"]
invariants: ["NFR-3", "NFR-7", "NFR-10", "NFR-11", "NFR-12", "NFR-13", "NFR-14", "NFR-18", "NFR-20"]
sources:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
companions:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
after: []
refined: true
risk: high
---

# Gap-analyse

## Description

Resultatsiden med krav, status, sitat, begrunnelse, ATS-relevans og match-score, Claude-klienten med prompt og feilhåndtering, og evalueringen mot fasit ([PRD, E04](../../prd-cv-assistent/prd-cv-assistent.md#e04-gap-analyse)). Gruppa er minst sikker på denne epicen.

## Outcome

Studenten ser hvilke krav CV-en dekker og hvorfor, med ordrette sitater, og evalueringen viser minst Godkjent på OKR-1 til OKR-4.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Krav funnet | Ikke målt | ≥ 80 % | ≥ 90 % | 100 % | Evalueringsskriptet | 4-3 |
| OKR-2 | Riktig status | Ikke målt | ≥ 80 % | ≥ 90 % | ≥ 95 % | Evalueringsskriptet | 4-1, 4-3 |
| OKR-3 | Svartid i Claude-modus | Ikke målt | < 30 s | < 15 s | < 8 s | Tid per kjøring i evalueringen | 4-2, 4-3 |
| OKR-4 | Kostnad per analyse | Ikke målt | < 1 kr | < 0,25 kr | < 0,05 kr | Tokenbruk × modellpris | 4-3 |

## Invariants

Fra initiativet ([planning-artifacts.md](../../planning-artifacts.md#invariants)): NFR-3, NFR-7, NFR-10, NFR-11, NFR-12, NFR-13, NFR-14, NFR-18, NFR-20.

## Requirements

Kravene er PRD-ens egne, med samme ID-er. Akseptkriteriene står i [PRD-en](../../prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) og i storyene.

- **FR-23 — Krav med vurdering:** NÅR analysen er ferdig, skal appen vise hvert krav med status, begrunnelse og ATS-relevans med forklaring.
- **FR-24 — Sitat eller ingen dekning:** Appen skal vise et sitat ved dekket og delvis, og «Ingen dekning i CV-en» ved mangler.
- **FR-25 — Sitatsjekk:** HVIS et sitat ikke står ordrett i CV-teksten etter normalisering, SÅ skal appen fjerne det og senke statusen ett nivå.
- **FR-26 — Match-score:** Appen skal regne match-scoren fra statusene etter formelen i PRD-en og vise den i hele prosent.
- **FR-27 — Stillingstittel:** Appen skal lagre stillingstittelen fra annonsen og bruke «Uten tittel» når ingen blir funnet.
- **FR-28 — Feil struktur fra KI-en:** HVIS KI-svaret ikke passer til skjemaet, SÅ skal appen prøve én gang til og deretter vise M8.
- **FR-29 — KI-feil og tidsavbrudd:** HVIS KI-kallet feiler eller tar over 60 sekunder, SÅ skal appen vise M6 eller M7 og beholde input.
- **FR-30 — Venting:** Mens analysen pågår, skal appen vise en indikator og «Analyserer … dette kan ta opptil 30 sekunder».
- **FR-31 — Evalueringsskript (OKR-1, OKR-2, OKR-3, OKR-4):** Evalueringsskriptet skal kjøre sett 1–5 tre ganger i Claude-modus og skrive resultatet til `docs/evaluering.md`.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **4-1** | Resultatsiden viser gap-analysen med sitatsjekk og match-score | FR-23, FR-24, FR-25, FR-26, FR-27 | NFR-7, NFR-12, NFR-14 | OKR-2 |
| **4-2** | Gap-analyse med Claude, med feilhåndtering og vern mot prompt injection | FR-28, FR-29, FR-30 | NFR-3, NFR-10, NFR-11, NFR-13, NFR-14, NFR-18, NFR-20 | OKR-3 |
| **4-3** | Evalueringen viser at analysen treffer fasiten | FR-31 | NFR-10, NFR-11, NFR-12, NFR-20 | OKR-1, OKR-2, OKR-3, OKR-4 |

## Done when

- Demomodus viser fasiten for sett 1–5 med match-score 69, 69, 63, 63 og 38 % (FR-26).
- En stub med oppdiktet sitat gir delvis uten sitat og med meldingen fra FR-25 (NFR-12).
- Stubbene for feil struktur, KI-feil og tidsavbrudd gir M8, M6 og M7, uten lagret analyse og uten mock-svar (NFR-13).
- `docs/evaluering.md` viser minst Godkjent på OKR-1 til OKR-4, med sett 5 for seg.

## Boundaries

- Non-goal: brevforslag og forslag per krav i grensesnittet (E05). Prompten og skjemaet ber likevel om dem i samme kall (arkitekturen).
- Non-goal: endring av analysen (rette status, legge til krav).
- Touch point: Anthropics API — ett kall per analyse, høyst ett nytt forsøk; owner: epic-gap-analyse.

## References

- parent — .docs/planning-artifacts/planning-artifacts.md, section Capabilities
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart (E04)
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md, section Capability map
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md

## Notes

- Decision: 2026-12-10 — Prompten justeres bare mot sett 1–4. Sett 5 er «ukjent» og brukes bare til måling (PRD, R2).
- Decision: 2026-12-10 — Parallell sprintplan: 4-1 og 4-2 kan bygges samtidig. 4-1 trenger 1-3, 2-2 og 3-1, og 4-2 trenger 1-3 og 3-2. 4-3 trenger begge. NFR-11-regelen i prompten er flyttet hit (4-2) fra 5-1, fordi 4-2 eier prompten.
- Kjent avvik: 2026-12-13 — NFR-10 er ikke oppfylt i v1. Evalueringen kjørte injeksjonsfilene tre ganger, og 3 av 3 kjøringer feilet: teksten i filene endret statusen på krav. Kravet er ikke endret. Samme merknad står i story 4-2 og 4-3. Se [PRD, NFR-10](../../prd-cv-assistent/prd-cv-assistent.md#ikke-funksjonelle-krav-invarianter), [README, Evaluering mot fasiten](../../../../README.md#evaluering-mot-fasiten) og [docs/evaluering.md](../../../../docs/evaluering.md#nfr-10-prompt-injection).
