---
id: 2
type: story
title: "Hele kjerneflyten med bare tastatur, sjekket manuelt"
parent: epic-design-og-universell-utforming
covers: ["FR-42"]
okrs: []
invariants: ["NFR-21"]
context:
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
after: [1]
refined: false
hitl: true
risk: low
---

# 7-2 Hele kjerneflyten med bare tastatur, sjekket manuelt

## Description

**Brukerhistorie:** Som bruker som ikke kan bruke mus vil jeg gjennomføre hele kjerneflyten med tastatur, fra innlogging til kopiert utkast.

Playwright går gjennom kjerneflyten med bare tastatur, og et gruppemedlem sjekker med skjermleser og Lighthouse og skriver resultatet i `docs/tilgjengelighet.md`.

## Requirements

- **FR-42 — Tastatur:** Brukeren skal komme fra innlogging til kopiert utkast med bare tastatur.
- **FR-42 — Fokus:** Alle interaktive elementer skal ha synlig fokus og logisk rekkefølge.
- **FR-42 — Dialoger:** NÅR en dialog åpnes, skal fokus gå inn i den, og Escape skal lukke den.
- **NFR-21 — Manuelt:** Et gruppemedlem skal sjekke kjerneflyten med en skjermleser (Windows Skjermleser eller VoiceOver) og Lighthouse i Chrome og dokumentere funnene.
- **UX — Sammenligning:** Et gruppemedlem skal sammenligne skjermbildene fra 7-1 med mockupen og wireframen og skrive avvikene og hva som ble rettet i `docs/skjermbilder/README.md`.

## Invariants & Boundaries

- Binding invariants: `NFR-21`
- Must not change: Den manuelle sjekken gjøres av et gruppemedlem, ikke av KI-en.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-42 | Kjerneflyten med bare `Tab`, `Enter`, `Space` og `Escape` | Kopiert utkast | Playwright |
| NFR-21 | Windows Skjermleser eller VoiceOver, og Lighthouse i Chrome | Funn og rettinger i `docs/tilgjengelighet.md` | Manuelt |
| UX | Skjermbildene i `docs/skjermbilder/` mot `kjerneflyt.html` og wireframen | Avvik og rettinger i `docs/skjermbilder/README.md` | Manuelt |

Verify: Kjør tastaturtesten i Playwright, og les `docs/tilgjengelighet.md` med resultatet av den manuelle sjekken.

## References

- parent — .docs/planning-artifacts/tickets/epic-design-og-universell-utforming/epic-design-og-universell-utforming.md, section Requirements
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#accessibility-floor
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#key-flows (Flow 2)

## Notes

- Decision: 2026-12-10 — `hitl = true`, fordi skjermleser og Lighthouse sjekkes manuelt.
- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 19: skjermbildene sammenlignes med mockup og wireframe her, fordi det er en manuell sjekk.
- Decision: 2026-12-11 — Mahad gjør den manuelle sjekken på Windows med Windows Skjermleser (Narrator) og Lighthouse i Chrome. Kravet er en skjermleser (PRD NFR-21). VoiceOver er ikke et krav i seg selv. EXPERIENCE.md er oppdatert med Windows Skjermleser.
