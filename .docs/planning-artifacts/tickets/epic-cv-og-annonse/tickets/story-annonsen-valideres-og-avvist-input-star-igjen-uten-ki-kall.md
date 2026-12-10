---
id: 2
type: story
title: "Annonsen valideres, og avvist input står igjen uten KI-kall"
parent: epic-cv-og-annonse
assignee: "David Chen"
covers: ["FR-17", "FR-18", "FR-19", "FR-20"]
okrs: []
invariants: ["NFR-3"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: [1]
refined: false
hitl: false
risk: low
---

# 3-2 Annonsen valideres, og avvist input står igjen uten KI-kall

## Description

**Brukerhistorie:** Som student vil jeg få tydelig beskjed om annonsen er for kort eller for lang, uten å miste det jeg har skrevet.

Annonsen sjekkes mot 100–10 000 tegn, lang CV kuttes med M5, og ved avvisning står annonsen og tonen igjen uten at `analyze()` blir kalt.

## Requirements

- **FR-17 — For kort:** HVIS annonsen har færre enn 100 tegn, SÅ skal appen avvise den med M3.
- **FR-17 — For lang:** HVIS annonsen har flere enn 10 000 tegn, SÅ skal appen avvise den med M4.
- **FR-18 — Lang CV:** HVIS CV-teksten har mer enn 15 000 tegn, SÅ skal appen sende de første 15 000 videre og lagre `cv_avkortet`.
- **FR-19 — Står igjen:** HVIS appen avviser input, SÅ skal annonsen og tonen stå igjen og fokus gå til første felt med feil.
- **FR-20 — Ingen kall:** HVIS noe av input er ugyldig, SÅ skal appen ikke kalle `analyze()`.
- **M12 — Mangler:** HVIS CV eller annonse mangler, SÅ skal appen vise M12 ved feltet.

## Invariants & Boundaries

- Binding invariants: `NFR-3`
- Must not change: CV-feltet må velges på nytt etter avvisning, fordi nettleseren ikke beholder filen (UX).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-17 | 99, 100, 10 000 og 10 001 tegn | M3 / godtatt / godtatt / M4 | node:test |
| FR-18 | CV på 15 001 tegn | 15 000 tegn analysert, `cvAvkortet: true` | node:test |
| FR-19 | Avvist fil med annonse og tone «formell» | Annonse og tone står igjen | Playwright |
| FR-20 | Hvert avvisningstilfelle i FR-13–FR-17 | Spionen på `analyze()` er ikke kalt | node:test |

Verify: Lim inn 99 tegn og se M3 med annonsen fortsatt i feltet, og se i testen at `analyze()` ikke ble kalt.

## References

- parent — .docs/planning-artifacts/tickets/epic-cv-og-annonse/epic-cv-og-annonse.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (API, POST /api/analyser; Consistency conventions, Validering)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#state-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster
