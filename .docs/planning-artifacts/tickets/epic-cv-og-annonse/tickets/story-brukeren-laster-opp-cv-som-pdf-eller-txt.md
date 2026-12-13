---
id: 1
type: story
title: "Brukeren laster opp CV som PDF eller TXT"
parent: epic-cv-og-annonse
covers: ["FR-12", "FR-13", "FR-14", "FR-15", "FR-16"]
okrs: []
invariants: ["NFR-3", "NFR-17"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
  - testdata/README.md
after: ["1.3"]
refined: true
hitl: false
risk: medium
---

# 3-1 Brukeren laster opp CV som PDF eller TXT

## Description

**Brukerhistorie:** Som student vil jeg laste opp CV-en som PDF eller TXT og få beskjed hvis filen ikke kan brukes, så jeg vet hva jeg må rette.

`lib/cv-text.js` og filkontrollene henter teksten fra PDF eller TXT i minnet og avviser feil filtype, tom fil, for stor fil og PDF uten tekst. CV-feltet i skjemaet «Ny analyse» kommer også her. Ruten `POST /api/analyser`, som kobler dette til innlogging og lagring, bygges i 3-2.

## Requirements

- **FR-12 — Tekst:** NÅR brukeren laster opp en PDF eller TXT, skal `lib/cv-text.js` hente ut teksten i minnet.
- **FR-12 — Ingen fil lagret:** Filen skal leses i minnet og kastes. Bare teksten går videre.
- **FR-12 — Testsett i PDF:** NÅR teksten fra `cv.pdf` i sett 1–5 sendes til `analyze()` i demomodus, skal den gi mock-svaret for settet (FR-3).
- **FR-13 — Filtype:** HVIS innholdet ikke er PDF eller gyldig UTF-8-tekst, SÅ skal appen vise «Bare PDF og TXT støttes i denne versjonen.»
- **FR-14 — Tom fil:** HVIS filen er tom, SÅ skal appen vise M1.
- **FR-15 — For stor:** HVIS filen er større enn 5 MB, SÅ skal filkontrollen avvise den med M2. Ruten svarer 413 (3-2).
- **FR-16 — PDF uten tekst:** HVIS PDF-en ikke har tekst, SÅ skal appen vise meldingen fra FR-16.
- **UX — Samme tekst:** Nettleseren og serveren skal bruke samme meldingstekster fra `lib/messages.js`.
- **FR-16 — Skadet PDF:** HVIS filen begynner med `%PDF-` men ikke kan leses, SÅ skal appen vise meldingen fra FR-16 og ikke krasje (PRD 1.10, AD-11).
- **FR-13 — UTF-8:** TXT skal leses som UTF-8, og æøå i teksten skal komme ut uendret. En fil som ikke er gyldig UTF-8 (for eksempel Latin-1), skal gi FR-13-teksten.

## Invariants & Boundaries

- Binding invariants: `NFR-3`, `NFR-17`
- Must not change: Filen leses i minnet med multer `memoryStorage` og kastes etterpå (AD-11).
- Non-goal: ruten `POST /api/analyser` med innlogging, lagring og 413 (3-2).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-12 | `cv.txt` og `cv.pdf` i sett 1–5 | Alle linjene i `cv.txt` finnes i teksten | node:test |
| FR-12 | `cv.pdf` fra hvert av sett 1–5 | Samme tegnavtrykk som `cv.txt` i samme sett (AD-5) | node:test |
| FR-12 | Tekst fra `cv.pdf` + annonse fra hvert av sett 1–5, rett til `analyze()` | Mock-svaret for samme sett | node:test |
| FR-13 | `.docx` og `.png`, også med endelsen `.pdf` | FR-13-teksten | node:test |
| FR-14 | 0 byte | M1 | node:test |
| FR-15 | 5 MB + 1 byte | M2 | node:test |
| FR-16 | `test/fixtures/bilde.pdf` | FR-16-teksten | node:test |
| FR-16 | `test/fixtures/skadet.pdf` (`%PDF-` og så tilfeldige byte) | FR-16-teksten, ingen krasj | node:test |
| FR-13 | TXT i UTF-8 med «Ærlig, økonomi, Åse» | Teksten har æøå uendret | node:test |
| FR-13 | Samme TXT lagret som Latin-1 | FR-13-teksten | node:test |

Verify: Kjør `npm test`: `cv.pdf` og `cv.txt` fra sett 1–5 gir samme tegnavtrykk, og en `.png` gir «Bare PDF og TXT støttes i denne versjonen.»

## References

- parent — .docs/planning-artifacts/tickets/epic-cv-og-annonse/epic-cv-og-annonse.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-5, AD-11; API, POST /api/analyser)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#state-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#key-flows (Flow 4)
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html

## Notes

- Decision: 2026-12-10 — Trenger bare 1-3. Uttrekket og filkontrollene trenger ikke innlogging eller lagring. Ruten `POST /api/analyser` er flyttet til 3-2, som trenger 2-2 (parallell sprintplan).
- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 15: skadet PDF (PRD 1.10, samme melding som FR-16) og UTF-8 med æøå. Filnavn med æøå ligger i 3-2, fordi multer leser navnet.
