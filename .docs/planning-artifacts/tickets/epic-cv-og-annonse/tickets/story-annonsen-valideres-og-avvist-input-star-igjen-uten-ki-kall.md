---
id: 2
type: story
title: "Annonsen valideres, og avvist input står igjen uten KI-kall"
parent: epic-cv-og-annonse
covers: ["FR-17", "FR-18", "FR-19", "FR-20"]
okrs: []
invariants: ["NFR-3"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: [1, "2.2"]
refined: true
hitl: false
risk: low
---

# 3-2 Annonsen valideres, og avvist input står igjen uten KI-kall

## Description

**Brukerhistorie:** Som student vil jeg få tydelig beskjed om annonsen er for kort eller for lang, uten å miste det jeg har skrevet.

Ruten `POST /api/analyser` krever innlogging, kjører filkontrollene fra 3-1 og sjekker annonsen mot 100–10 000 tegn. Lang CV kuttes med M5. Ved avvisning står annonsen og tonen igjen uten at `analyze()` blir kalt, og gyldig input gir en lagret analyse.

## Requirements

- **FR-17 — For kort:** HVIS annonsen har færre enn 100 tegn, SÅ skal appen avvise den med M3.
- **FR-17 — For lang:** HVIS annonsen har flere enn 10 000 tegn, SÅ skal appen avvise den med M4.
- **FR-18 — Lang CV:** HVIS CV-teksten har mer enn 15 000 tegn, SÅ skal appen sende de første 15 000 videre og lagre `cv_avkortet`.
- **FR-19 — Står igjen:** HVIS appen avviser input, SÅ skal annonsen og tonen stå igjen og fokus gå til første felt med feil.
- **FR-20 — Ingen kall:** HVIS noe av input er ugyldig, SÅ skal appen ikke kalle `analyze()`.
- **M12 — Mangler:** HVIS CV eller annonse mangler, SÅ skal appen vise M12 ved feltet.
- **Rute — Innlogging:** `POST /api/analyser` skal kreve sesjon og Origin (FR-10).
- **FR-15 — 413:** HVIS filen er større enn 5 MB, SÅ skal ruten svare 413 med M2.
- **Rute — Lagret:** NÅR input er gyldig, skal ruten kalle `analyze()`, lagre analysen kryptert og svare `201 { id }`, og nettleseren gå til `/analyse/:id`.
- **AD-11 — Filnavn med æøå:** Et filnavn med æøå (for eksempel `CV Åse Ødegård.pdf`) skal virke. Ruten gjør navnet om fra latin1 til UTF-8 før det brukes (krav fra vår steg-for-steg-guide, steg 15).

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
| FR-15 | 5 MB + 1 byte til ruten | 413 og M2 | node:test |
| FR-10 | `POST /api/analyser` uten cookie | 401 | node:test |
| Rute | Gyldig CV og annonse fra sett 1 | 201, og analysen finnes for brukeren | node:test |
| AD-11 | `cv.pdf` fra sett 1 sendt som `CV Åse Ødegård.pdf` | 201, og analysen er den samme som med det vanlige navnet | node:test |

Verify: Lim inn 99 tegn og se M3 med annonsen fortsatt i feltet, og se i testen at `analyze()` ikke ble kalt.

## References

- parent — .docs/planning-artifacts/tickets/epic-cv-og-annonse/epic-cv-og-annonse.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (API, POST /api/analyser; Consistency conventions, Validering)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#state-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster

## Notes

- Decision: 2026-12-10 — Ruten `POST /api/analyser` med innlogging, 413 og lagring er flyttet hit fra 3-1, så 3-1 kan bygges uten innlogging og lagring. Derfor trenger 3-2 også 2-2 (parallell sprintplan).
