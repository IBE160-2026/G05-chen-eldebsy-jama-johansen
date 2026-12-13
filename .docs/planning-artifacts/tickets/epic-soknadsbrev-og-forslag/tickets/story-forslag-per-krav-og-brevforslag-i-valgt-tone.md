---
id: 1
type: story
title: "Forslag per krav og brevforslag i valgt tone"
parent: epic-soknadsbrev-og-forslag
covers: ["FR-32", "FR-33"]
okrs: ["OKR-3", "OKR-4"]
invariants: ["NFR-11", "NFR-14"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: ["4.1"]
refined: true
hitl: false
risk: medium
---

# 5-1 Forslag per krav og brevforslag i valgt tone

## Description

**Brukerhistorie:** Som student vil jeg få forslag per krav og brevforslag i tonen jeg valgte, så jeg vet hva jeg kan skrive i søknaden.

Resultatsiden viser formuleringsforslag ved delvis, neste steg ved mangler og brevforslag i valgt tone, hvert med kravene det bygger på.

## Requirements

- **FR-32 — Delvis:** Ved hvert delvis krav skal appen vise et formuleringsforslag ved kravet.
- **FR-32 — Mangler:** Ved hvert krav som mangler, skal appen vise et neste steg ved kravet.
- **FR-32 — Uten KI-forslag:** HVIS KI-en ikke har gitt noe forslag ved et krav som er delvis eller mangler, SÅ skal appen vise M20 «KI-en ga ikke noe forslag for dette kravet.» i stedet for KI-boksen (code review E05, A2).
- **FR-33 — Brevforslag:** Appen skal vise ett brevforslag per dekket eller delvis krav, i tonen som ble valgt.
- **FR-33 — Demomodus (OQ-6):** I demomodus har bare sett 1 alle tre tonene. For sett 2–5 og eksempelsvaret skal resultatet vise nøytrale brevforslag og «Tone: nøytral», uansett valgt tone.
- **FR-33 — Kravnumre:** Hvert brevforslag skal vise hvilke krav det bygger på.
- **FR-33 — Rydding:** HVIS et brevforslag bygger på minst ett krav som mangler, SÅ skal `analyze()` fjerne det (PRD 1.11.0, code review E05, A3).
- **UX — Hopp:** Resultatsiden skal ha lenken «Hopp til brevutkast».
- **FR-33 — To testsett:** Brevforslagene skal testes med minst to testsett, sett 1 og sett 3.

## Invariants & Boundaries

- Binding invariants: `NFR-11`, `NFR-14`
- Must not change: Brevforslagene kommer i samme KI-kall som gap-analysen (arkitekturen).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-33 | Sett 1 i demomodus | 6 brevforslag med kravnumre | node:test, Playwright |
| FR-33 | Stub med brevforslag på bare krav som mangler, eller på et dekket og et manglende krav | Forslaget er fjernet | node:test |
| FR-32 | Krav satt ned fra dekket til delvis, uten KI-forslag | M20 i stedet for KI-boksen | Playwright |
| FR-32 | Sett 1 | Forslag ved delvis, neste steg ved de 2 som mangler, ingen ved dekket | node:test |
| FR-33 | Sett 3 i demomodus | Nøytrale brevforslag med kravnumre, bare på dekkede eller delvise krav, og ingen nevner truckførerbevis (NFR-11) | node:test |

Verify: Kjør sett 1 i demomodus og se 6 brevforslag med kravnumre, og et neste steg ved hvert krav som mangler.

## References

- parent — .docs/planning-artifacts/tickets/epic-soknadsbrev-og-forslag/epic-soknadsbrev-og-forslag.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-3; API, Analyse)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#component-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#key-flows (Flow 3)
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html

## Notes

- Decision: 2026-12-10 — Trenger 4-1 (resultatsiden og etterbehandlingen i `analyze()`), ikke 4-2. Forslagene bygges mot mock-svarene. NFR-11-regelen i prompten er flyttet til 4-2, som eier prompten. NFR-11 binder fortsatt denne storyen (parallell sprintplan).
- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 17: brevet testes med minst to testsett (sett 1 og sett 3).
