---
id: 3
type: story
title: "Prøv med eksempel og valg av tone"
parent: epic-cv-og-annonse
covers: ["FR-21", "FR-22"]
okrs: []
invariants: ["NFR-14"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/decisions.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: [2]
refined: false
hitl: false
risk: low
---

# 3-3 Prøv med eksempel og valg av tone

## Description

**Brukerhistorie:** Som sensor eller ny bruker vil jeg prøve appen med et ferdig eksempel og velge tone, så jeg ser hva den gjør uten egne filer.

«Prøv med eksempel» fyller inn CV og annonse fra testsett 1, og brukeren velger tone for brevforslagene.

## Requirements

- **FR-21 — Eksempel:** NÅR brukeren trykker «Prøv med eksempel», skal appen fylle inn annonsen og CV-en fra testsett 1.
- **FR-21 — Send:** NÅR eksempelet er fylt inn, skal brukeren kunne sende skjemaet uten å laste opp noe.
- **FR-22 — Tone:** Skjemaet skal tilby formell, nøytral og personlig tone, med nøytral valgt fra før.
- **FR-22 — Gyldig tone:** HVIS tonen ikke er en av de tre, SÅ skal serveren avvise innsendingen.

## Invariants & Boundaries

- Binding invariants: `NFR-14`
- Must not change: «Prøv med eksempel» fyller alltid inn sett 1 (UX-5).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-21 | «Prøv med eksempel» + «Analyser» | 201 og ny analyse av sett 1 | Playwright |
| FR-22 | Skjemaet åpnes | Nøytral er valgt | Playwright |
| FR-22 | `tone=sint` | 400 | node:test |

Verify: Logg inn som testbrukeren, trykk «Prøv med eksempel» og «Analyser», og se at en ny analyse lagres.

## References

- parent — .docs/planning-artifacts/tickets/epic-cv-og-annonse/epic-cv-og-annonse.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (API, GET /api/eksempel)
- design — .docs/planning-artifacts/ux-system-cv-assistent/decisions.md (UX-5)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#key-flows (Flow 2)

## Notes

- Decision: 2026-12-10 — Trenger 3-2 i stedet for 3-1, fordi «Analyser» trenger ruten `POST /api/analyser` (parallell sprintplan).
