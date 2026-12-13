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
refined: true
hitl: false
risk: medium
---

# 7-1 Alle skjermer består axe og virker på 360 px

## Description

**Brukerhistorie:** Som bruker med skjermleser eller mobil vil jeg at alle skjermene virker for meg, så jeg kan bruke appen som andre.

Playwright kjører axe på alle seks sider og tilstandene deres, sjekker 360 px, etiketter, feil i felt, statusmeldinger og trykkflater, og tar skjermbilder i 1280, 375 og 360 px. Avvik fra DESIGN.md rettes.

## Requirements

- **NFR-21 — axe:** Alle sider og tilstander skal bestå `@axe-core/playwright` med reglene for WCAG 2.1 AA uten brudd.
- **NFR-21 — Tilstander:** axe-sjekken skal dekke laster, feil i input, KI-feil, eksempelsvar, tom historikk, dialogene og «Fant ikke analysen».
- **NFR-22 — 360 px:** Alle sider skal vises uten vannrett rulling på 360 px bredde.
- **NFR-22 — Meny:** Under 600 px skal toppmenyen bli knappen «☰ Meny».
- **NFR-21 — Overskrifter:** axe-sjekken skal også kjøre regelen `heading-order`, og hver side skal ha nøyaktig én `h1`.
- **NFR-21 — Etiketter:** Hvert skjemafelt skal ha en synlig `<label>`.
- **NFR-21 — Feil i felt:** Hvert felt med feil skal ha `aria-invalid="true"` og `aria-describedby` som peker på feilmeldingen.
- **NFR-21 — Statusmeldinger:** Venting, kopiering, filter og sletting skal stå i en region med `role="status"`, og feilboksen skal ha `role="alert"`.
- **UX — Trykkflater:** Knapper, menylenker og avkrysningsbokser skal ha en trykkflate på minst 44 × 44 px på 360 px.
- **UX — Skjermbilder:** Playwright skal lagre skjermbilder av alle sider og tilstander i 1280, 375 og 360 px i `docs/skjermbilder/`. Sammenligningen med mockup og wireframe gjøres i 7-2.

## Invariants & Boundaries

- Binding invariants: `NFR-21`, `NFR-22`
- Must not change: Ingen nye funksjoner. Bare avvik fra UX og WCAG rettes.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| NFR-21 | Hver side og tilstand | 0 brudd | Playwright + axe |
| NFR-22 | Hver side på 360 px | `scrollWidth` ≤ 360 | Playwright |
| NFR-21 | Hver side | axe med `heading-order` gir 0 brudd, og det er én `h1` | Playwright + axe |
| NFR-21 | Hvert skjema | Hvert felt har en `<label>` | Playwright |
| NFR-21 | Send skjemaene med feil | Feltet har `aria-invalid` og `aria-describedby` til meldingen | Playwright |
| NFR-21 | Kopier, filtrer og slett | Meldingen står i `role="status"` | Playwright |
| UX | Knapper og avkrysningsbokser på 360 px | Minst 44 × 44 px | Playwright |
| UX | Skjermbildetesten | Ett bilde per side og tilstand i 1280, 375 og 360 px i `docs/skjermbilder/` | Playwright |

Verify: Kjør `npm run test:e2e`: axe-testene og 360 px-testene er grønne for alle skjermer og tilstander.

## References

- parent — .docs/planning-artifacts/tickets/epic-design-og-universell-utforming/epic-design-og-universell-utforming.md, section Requirements
- design — .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#accessibility-floor
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#responsive--platform
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html

## Notes

- Decision: 2026-12-10 — Alle storyene som lager eller endrer en skjerm, står nå direkte i `after`, fordi kjeden ikke lenger er én rekke (parallell sprintplan).
- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 19 og 20: skjermbilder, overskrifter, etiketter, feil koblet til feltet, statusmeldinger og trykkflater.
- Decision: 2026-12-11 — Skjermbildene lagres også i 375 px, som er guidens bredde (steg 19). Rulling og trykkflater testes fortsatt på 360 px (NFR-22). Avgjort av David.
