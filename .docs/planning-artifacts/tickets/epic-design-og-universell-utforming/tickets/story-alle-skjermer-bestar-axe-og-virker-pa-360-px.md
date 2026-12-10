---
id: 1
type: story
title: "Alle skjermer består axe og virker på 360 px"
parent: epic-design-og-universell-utforming
covers: ["NFR-21", "NFR-22"]
okrs: []
invariants: ["NFR-21", "NFR-22"]
context:
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: ["3.3", "4.2", "5.2", "6.1", "6.2"]
refined: false
hitl: false
risk: medium
---

# 7-1 Alle skjermer består axe og virker på 360 px

## Description

**Brukerhistorie:** Som bruker med skjermleser eller mobil vil jeg at alle skjermene virker for meg, så jeg kan bruke appen som andre.

Playwright kjører axe på alle seks sider og tilstandene deres og sjekker 360 px, og avvik fra DESIGN.md rettes.

## Requirements

- **NFR-21 — axe:** Alle sider og tilstander skal bestå `@axe-core/playwright` med reglene for WCAG 2.1 AA uten brudd.
- **NFR-21 — Tilstander:** axe-sjekken skal dekke laster, feil i input, KI-feil, eksempelsvar, tom historikk, dialogene og «Fant ikke analysen».
- **NFR-22 — 360 px:** Alle sider skal vises uten vannrett rulling på 360 px bredde.
- **NFR-22 — Meny:** Under 600 px skal toppmenyen bli knappen «☰ Meny».

## Invariants & Boundaries

- Binding invariants: `NFR-21`, `NFR-22`
- Must not change: Ingen nye funksjoner. Bare avvik fra UX og WCAG rettes.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| NFR-21 | Hver side og tilstand | 0 brudd | Playwright + axe |
| NFR-22 | Hver side på 360 px | `scrollWidth` ≤ 360 | Playwright |

Verify: Kjør `npm run test:e2e`: axe-testene og 360 px-testene er grønne for alle skjermer og tilstander.

## References

- parent — .docs/planning-artifacts/tickets/epic-design-og-universell-utforming/epic-design-og-universell-utforming.md, section Requirements
- design — .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#accessibility-floor
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#responsive--platform
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html

## Notes

- Decision: 2026-12-10 — Alle storyene som lager eller endrer en skjerm, står nå direkte i `after`, fordi kjeden ikke lenger er én rekke (parallell sprintplan).
