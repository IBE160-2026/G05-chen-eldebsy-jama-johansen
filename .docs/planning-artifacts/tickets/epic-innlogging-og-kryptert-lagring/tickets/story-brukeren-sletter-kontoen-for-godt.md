---
id: 3
type: story
title: "Brukeren sletter kontoen for godt"
parent: epic-innlogging-og-kryptert-lagring
covers: ["FR-11"]
okrs: []
invariants: ["NFR-4"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: [1, "1.2"]
refined: false
hitl: false
risk: low
---

# 2-3 Brukeren sletter kontoen for godt

## Description

**Brukerhistorie:** Som student vil jeg slette kontoen min med alle data for godt, så ingenting om meg blir liggende igjen.

«Slett konto» i «Dine data» med dialog D3 sletter brukeren, sesjonene og alle analysene for godt og logger ut.

## Requirements

- **FR-11 — Bekreftelse:** NÅR brukeren velger «Slett konto», skal appen vise dialog D3 før noe slettes.
- **FR-11 — Avbryt:** HVIS brukeren avbryter dialogen, SÅ skal appen ikke slette noe.
- **FR-11 — Sletting:** NÅR brukeren bekrefter, skal `DELETE /api/konto` slette brukeren, sesjonene og analysene og fjerne cookien.
- **FR-11 — Etterpå:** NÅR kontoen er slettet, skal appen vise «Logg inn» med M18.
- **NFR-4 — For godt:** Appen skal ha `PRAGMA secure_delete = ON` og `ON DELETE CASCADE` fra `brukere`.

## Invariants & Boundaries

- Binding invariants: `NFR-4`
- Must not change: Knappen står i «Dine data» på personvernsiden, som E06 fyller med resten av innholdet.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-11 | Avbryt i D3 | Brukeren og analysene finnes | Playwright |
| FR-11 | Bekreft i D3 | M18, ingen rader for brukeren | node:test, Playwright |
| FR-11 | Logg inn med samme e-post og passord | «Feil e-post eller passord» | node:test |

Verify: Logg inn, slett kontoen via personvernsiden, se M18, og se at innlogging med samme e-post feiler.

## References

- parent — .docs/planning-artifacts/tickets/epic-innlogging-og-kryptert-lagring/epic-innlogging-og-kryptert-lagring.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-15; API, DELETE /api/konto)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#key-flows (Flow 5)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster (D3, M18)
- design — .docs/planning-artifacts/ux-system-cv-assistent/decisions.md (UX-9)

## Notes

- Decision: 2026-12-10 — Trenger ikke 2-2. Testen av sletting legger inn analyserader direkte med SQL, så kryptering og seeding trengs ikke. Trenger 1-2 for Playwright (parallell sprintplan).
