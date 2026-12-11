---
id: 2
type: story
title: "Brukeren setter sammen og kopierer et brevutkast"
parent: epic-soknadsbrev-og-forslag
covers: ["FR-34", "FR-35"]
okrs: []
invariants: ["NFR-11"]
context:
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: [1]
refined: true
hitl: false
risk: low
---

# 5-2 Brukeren setter sammen og kopierer et brevutkast

## Description

**Brukerhistorie:** Som student vil jeg velge forslagene jeg liker og kopiere dem som et utkast, så jeg kan lime dem inn i søknaden min.

Brukeren huker av brevforslag, får et utkast med bare den valgte teksten i rekkefølge og kopierer det med «Kopier utkast».

## Requirements

- **FR-34 — Utkast:** NÅR brukeren huker av brevforslag, skal `utkast.js` sette dem sammen i rekkefølgen de står.
- **FR-34 — Ingen ny tekst:** Utkastet skal bare bestå av teksten i de avhukede forslagene.
- **FR-34 — Ikke lagret:** NÅR analysen åpnes på nytt, skal ingen forslag være huket av.
- **FR-34 — Ingen valgt:** HVIS ingen forslag er huket av, SÅ skal appen vise «Huk av minst ett forslag for å lage et utkast.»
- **FR-34 — Merking:** Under «Utkast» skal det stå «Bare teksten i forslagene fra KI som du har huket av.» (code review E05, A5).
- **FR-4 — Eksempelsvar:** HVIS analysen er et eksempelsvar, SÅ skal M11 også stå over brevforslagene (PRD 1.11.0, code review E05, A1).
- **FR-34 — Ingen brevforslag:** HVIS analysen ikke har noen brevforslag, SÅ skal M21 «Ingen brevforslag. Ingen av kravene i annonsen er dekket i CV-en.» stå i stedet for lista, og «Utkast» skal ikke vises (PRD 1.11.0, code review E05, A4).
- **FR-35 — Kopier:** NÅR brukeren trykker «Kopier utkast», skal appen kopiere utkastet og vise M13a.
- **FR-35 — Feil:** HVIS kopieringen feiler, SÅ skal appen vise M13b.

## Invariants & Boundaries

- Binding invariants: `NFR-11`
- Must not change: Avhuking og utkast lagres verken på serveren eller i `localStorage`.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-34 | Forslag 3 og 1 huket av | Utkast = forslag 1 + forslag 3 | node:test |
| FR-34 | Åpne analysen på nytt | Ingen avhuket | Playwright |
| FR-35 | «Kopier utkast» | Utklippstavlen har utkastet, M13a | Playwright |
| FR-4 | Eksempelsvar | M11 over brevforslagene | Playwright |
| FR-34 | Ingen brevforslag | M21, og «Utkast» vises ikke | Playwright |

Verify: Huk av forslag 1 og 3 i sett 1, trykk «Kopier utkast» og lim inn teksten: den er forslag 1 og 3 i rekkefølge.

## References

- parent — .docs/planning-artifacts/tickets/epic-soknadsbrev-og-forslag/epic-soknadsbrev-og-forslag.md, section Requirements
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#component-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster (M13)
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
