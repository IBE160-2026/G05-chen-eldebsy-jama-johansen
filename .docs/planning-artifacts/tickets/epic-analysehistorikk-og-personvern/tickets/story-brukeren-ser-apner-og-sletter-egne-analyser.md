---
id: 1
type: story
title: "Brukeren ser, åpner og sletter egne analyser"
parent: epic-analysehistorikk-og-personvern
covers: ["FR-36", "FR-37", "FR-38", "FR-39"]
okrs: []
invariants: ["NFR-4", "NFR-7"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: ["4.1", "2.3"]
refined: true
hitl: false
risk: medium
---

# 6-1 Brukeren ser, åpner og sletter egne analyser

## Description

**Brukerhistorie:** Som student vil jeg se, åpne og slette analysene mine, så jeg har kontroll over egne data.

Analysehistorikken viser egne analyser nyeste først, åpner dem uten nytt KI-kall og sletter én eller alle for godt etter bekreftelse.

## Requirements

- **FR-36 — Liste:** `/historikk` skal vise brukerens analyser med dato, stillingstittel og match-score, nyeste først.
- **FR-36 — Tom:** HVIS brukeren ikke har analyser, SÅ skal appen vise M14 og skjule «Slett alle analyser».
- **FR-37 — Åpne:** NÅR brukeren åpner en analyse, skal appen vise den lagrede gap-analysen og brevforslagene uten KI-kall.
- **FR-38 — Slett én:** NÅR brukeren bekrefter D1, skal `DELETE /api/analyser/:id` slette analysen og appen vise M16.
- **FR-39 — Dine data:** NÅR brukeren velger «Slett alle analyser» i «Dine data» på personvernsiden, skal appen åpne dialog D2.
- **FR-39 — Dine data uten analyser:** HVIS brukeren ikke har analyser, SÅ skal «Slett alle analyser» ikke vises i «Dine data», heller ikke etter M17.
- **FR-39 — Slett alle:** NÅR brukeren bekrefter D2, skal `DELETE /api/analyser` slette alle analysene, beholde kontoen og vise M17.
- **FR-38 — Avbryt:** HVIS brukeren avbryter D1 eller D2, SÅ skal appen ikke slette noe.
- **NFR-7 — Egne:** Historikken skal aldri vise en annen brukers analyser.

## Invariants & Boundaries

- Binding invariants: `NFR-4`, `NFR-7`
- Must not change: Under 600 px blir tabellen blokker (UX).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-36 | To brukere med analyser | Hver ser bare egne, nyeste først | node:test |
| FR-37 | Åpne analyse, spion på klienten | 0 KI-kall | node:test |
| FR-38 | Bekreft D1 | Ingen rad for analysen | node:test |
| FR-39 | Bekreft D2 | Historikken er tom, kontoen finnes | node:test, Playwright |
| FR-38 | Avbryt D1 | Analysen finnes | Playwright |

Verify: Logg inn som testbrukeren, åpne eksempelanalysen fra historikken, slett alle analyser via D2 og se M17 og M14.

## References

- parent — .docs/planning-artifacts/tickets/epic-analysehistorikk-og-personvern/epic-analysehistorikk-og-personvern.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-8, AD-15; API)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#key-flows (Flow 5)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster (D1, D2, M14, M16, M17)
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html

## Notes

- Decision: 2026-12-10 — Trenger ikke 5-1. En åpnet analyse vises på resultatsiden, og brevforslagene kommer der når 5-1 er ferdig. «Slett alle analyser» i «Dine data» er flyttet hit fra 6-2, og derfor trengs 2-3, som lager «Dine data» (parallell sprintplan).
- Decision: 2026-12-11 — «Slett alle analyser» i «Dine data» vises bare når brukeren har analyser (code review 6-1 og 7-1, A1). EXPERIENCE.md ble oppdatert først.
