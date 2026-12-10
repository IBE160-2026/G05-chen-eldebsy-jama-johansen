---
id: 1
type: story
title: "Resultatsiden viser gap-analysen med sitatsjekk og match-score"
parent: epic-gap-analyse
covers: ["FR-23", "FR-24", "FR-25", "FR-26", "FR-27"]
okrs: ["OKR-2"]
invariants: ["NFR-7", "NFR-12", "NFR-14"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: ["1.3", "2.2", "3.1"]
refined: false
hitl: false
risk: medium
---

# 4-1 Resultatsiden viser gap-analysen med sitatsjekk og match-score

## Description

**Brukerhistorie:** Som student vil jeg se hvilke krav CV-en dekker, med ordrette sitater og begrunnelse, så jeg kan stole på vurderingen.

Resultatsiden viser score og hvert krav med status, sitat, begrunnelse og ATS-relevans, med filter, og koden sjekker sitater og regner scoren.

## Requirements

- **FR-23 — Felter:** NÅR analysen vises, skal hvert krav ha status, begrunnelse og ATS-relevans med forklaring.
- **FR-23 — Ønskelig:** Ønskelige krav skal være merket «ønskelig».
- **FR-24 — Sitat:** Appen skal vise sitatet ved dekket og delvis, og «Ingen dekning i CV-en» ved mangler.
- **FR-25 — Sitatsjekk:** HVIS sitatet ikke finnes i CV-teksten etter normalisering, SÅ skal `lib/quotes.js` fjerne det, vise meldingen og senke statusen.
- **FR-25 — Linjeskift:** Et ekte sitat med andre mellomrom eller linjeskift enn CV-teksten skal bli godtatt.
- **FR-26 — Score:** `lib/score.js` skal regne (dekket + delvis × 0,5) / antall × 100, avrundet til hele prosent.
- **FR-27 — Tittel:** HVIS stillingstittelen er tom, SÅ skal appen lagre og vise «Uten tittel».
- **NFR-7 — Andres:** HVIS id-en er ukjent eller tilhører en annen bruker, SÅ skal appen svare 404 «Fant ikke analysen».
- **FR-4 — Merke:** HVIS analysen er et eksempelsvar, SÅ skal resultatsiden vise M11 over scoren.
- **FR-18 — M5:** HVIS analysen har `cvAvkortet`, SÅ skal resultatsiden vise M5 over scoren.
- **UX-2 — Filter:** Filteret Alle/Mangler/Delvis/Dekket skal vise bare krav med valgt status, og M19 når ingen treffer.

## Invariants & Boundaries

- Binding invariants: `NFR-7`, `NFR-12`, `NFR-14`
- Must not change: KI-svaret har ingen score som appen bruker (FR-26).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-26 | Fasitene for sett 1–5 | 69, 69, 63, 63, 38 | node:test |
| FR-25 | Stub med oppdiktet sitat på dekket krav | Delvis, uten sitat, med meldingen | node:test |
| FR-25 | Sitat fra `cv.pdf` med andre linjeskift | Godtatt | node:test |
| FR-23 | Mock-svaret for sett 1 | Alle felt finnes på alle krav | node:test |
| NFR-7 | Bruker B åpner A sin analyse | 404 «Fant ikke analysen» | node:test |
| FR-24 | Sett 1 i nettleseren | 2 krav med «Ingen dekning i CV-en» | Playwright |

Verify: Kjør sett 1 i demomodus og se 69 %, 8 krav med sitat eller «Ingen dekning i CV-en», og filteret «Mangler» med 2 krav.

## References

- parent — .docs/planning-artifacts/tickets/epic-gap-analyse/epic-gap-analyse.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-3, AD-8; API, Analyse)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#component-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#state-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html

## Notes

- Decision: 2026-12-10 — Trenger 2-2 direkte (lagrede analyser og NFR-7). Før gikk den via 3-1. 3-1 trengs for sitattesten med `cv.pdf`. Resultatsiden kan bygges før skjemaet sender inn (3-2) ved å åpne testbrukerens eksempelanalyse av sett 1 (parallell sprintplan).
