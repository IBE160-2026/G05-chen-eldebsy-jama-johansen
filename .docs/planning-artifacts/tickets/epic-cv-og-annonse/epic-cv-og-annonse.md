---
type: epic
title: "CV og annonse"
parent: planning-artifacts
covers: ["E03", "CAP-4"]
okrs: []
invariants: ["NFR-3", "NFR-14", "NFR-17"]
sources:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
companions:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
after: []
refined: true
risk: medium
---

# CV og annonse

## Description

Skjemaet «Ny analyse» med opplasting av PDF/TXT, innlimt annonse, tone, «Prøv med eksempel» og alle feilmeldingene fra UJ-4 ([PRD, E03](../../prd-cv-assistent/prd-cv-assistent.md#e03-cv-og-annonse)).

## Outcome

En student kommer seg fra CV-fil og annonse til en innsendt analyse, og ugyldig input blir stoppet med en tydelig melding før noe sendes til KI-en.

## Invariants

Fra initiativet ([planning-artifacts.md](../../planning-artifacts.md#invariants)): NFR-3, NFR-14, NFR-17.

## Requirements

Kravene er PRD-ens egne, med samme ID-er. Akseptkriteriene står i [PRD-en](../../prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) og i storyene.

- **FR-12 — Opplasting av CV:** NÅR brukeren laster opp en CV som PDF eller TXT, skal appen hente ut teksten og ikke lagre filen.
- **FR-13 — Feil filformat:** HVIS filen ikke er PDF eller TXT, SÅ skal appen vise «Bare PDF og TXT støttes i denne versjonen.»
- **FR-14 — Tom fil:** HVIS CV-filen er tom, SÅ skal appen vise M1.
- **FR-15 — For stor fil:** HVIS CV-filen er større enn 5 MB, SÅ skal appen avvise den med M2.
- **FR-16 — PDF uten tekst:** HVIS appen ikke finner tekst i en PDF, SÅ skal den vise meldingen fra FR-16.
- **FR-17 — Lengde på annonsen:** HVIS annonsen har færre enn 100 eller flere enn 10 000 tegn, SÅ skal appen avvise den med M3 eller M4.
- **FR-18 — Lang CV:** HVIS CV-teksten har mer enn 15 000 tegn, SÅ skal appen analysere de første 15 000 og vise M5.
- **FR-19 — Input står igjen:** HVIS appen avviser CV-filen eller annonsen, SÅ skal annonsen og tonen stå igjen i skjemaet.
- **FR-20 — Ingen KI-kall ved ugyldig input:** HVIS noe av input er ugyldig, SÅ skal appen ikke kalle `analyze()`.
- **FR-21 — Prøv med eksempel:** NÅR brukeren trykker «Prøv med eksempel», skal appen fylle inn CV og annonse fra testsett 1.
- **FR-22 — Tone:** Appen skal la brukeren velge formell, nøytral eller personlig tone, med nøytral valgt fra før.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **3-1** | Brukeren laster opp CV som PDF eller TXT | FR-12, FR-13, FR-14, FR-15, FR-16 | NFR-3, NFR-17 | — |
| **3-2** | Annonsen valideres, og avvist input står igjen uten KI-kall | FR-17, FR-18, FR-19, FR-20 | NFR-3 | — |
| **3-3** | Prøv med eksempel og valg av tone | FR-21, FR-22 | NFR-14 | — |

## Done when

- Alle CV-ene i sett 1–5 gir tekst både fra PDF og TXT (FR-12).
- Alle avvisningene i UJ-4 gir riktig melding fra EXPERIENCE.md uten kall til `analyze()` (FR-13–FR-20).
- «Prøv med eksempel» og «Analyser» gir en lagret analyse av sett 1 i demomodus (FR-21).

## Boundaries

- Non-goal: DOC/DOCX, annonse som lenke og nøkkelord som input (PRD, Omfang og ikke-mål).
- Non-goal: resultatsiden (E04). E03 slutter når analysen er lagret og brukeren sendes til `/analyse/{id}`.

## References

- parent — .docs/planning-artifacts/planning-artifacts.md, section Capabilities
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart (E03)
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md, section Capability map
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md

## Notes

- Decision: 2026-12-10 — Nøkkelord fra gruppas forslag er ikke med, fordi PRD-en legger det til et senere trinn.
- Decision: 2026-12-10 — Parallell sprintplan: 3-1 (uttrekk og filkontroller) trenger bare 1-3 og kan bygges uten innlogging og lagring. Ruten `POST /api/analyser` med innlogging, 413 og lagring er flyttet til 3-2, som trenger 2-2. 3-3 trenger 3-2.
