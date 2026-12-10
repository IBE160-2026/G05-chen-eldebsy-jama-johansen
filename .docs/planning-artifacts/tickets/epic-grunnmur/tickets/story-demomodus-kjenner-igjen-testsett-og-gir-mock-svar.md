---
id: 3
type: story
title: "Demomodus kjenner igjen testsett og gir mock-svar"
parent: epic-grunnmur
covers: ["FR-3", "FR-4"]
okrs: []
invariants: ["NFR-9", "NFR-12", "NFR-18", "NFR-19"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - testdata/README.md
  - testdata/sett-1-utvikler/fasit.md
after: [1]
refined: true
hitl: false
risk: medium
---

# 1-3 Demomodus kjenner igjen testsett og gir mock-svar

## Description

**Brukerhistorie:** Som sensor vil jeg få riktig svar for testsettene uten API-nøkkel, så jeg kan sjekke gap-analysen mot fasiten.

`analyze()` er eneste inngang til KI-en og får klienten utenfra. I demomodus kjenner den igjen testsett 1–5 med et strengt tegnavtrykk og gir fasit-svaret, ellers det merkede eksempelsvaret.

## Requirements

- **FR-3 — Treff:** NÅR CV og annonse har samme tegnavtrykk som ett testsett, skal `analyze()` returnere `mock-svar/sett-N.json`.
- **FR-3 — Streng:** HVIS CV-en avviker med ett tegn fra testsettet, SÅ skal `lib/testset.js` ikke gi treff.
- **FR-3 — Samme sett:** HVIS CV og annonse er fra to ulike sett, SÅ skal `lib/testset.js` ikke gi treff.
- **FR-3 — Normalisert avtrykk:** `lib/testset.js` skal regne ut tegnavtrykket først etter normaliseringen i AD-5 (NFKC, små bokstaver, bare bokstaver og tall), så mellomrom, tabulatorer og linjeskift (også `\r\n`) ikke endrer avtrykket. Ellers kan teksten fra en PDF gi et annet avtrykk enn `cv.txt`.
- **FR-3 — TXT og PDF:** `cv.txt` fra hvert av sett 1–5 skal gi treff her. At `cv.pdf` fra alle fem settene gir samme avtrykk som `cv.txt`, sjekkes i story 3-1, der PDF-uttrekket lages (beslutning i epicen).
- **FR-3 — Mot fasit:** Hver `mock-svar/sett-N.json` skal ha samme krav og statuser som `testdata/sett-N-*/fasit.md`.
- **FR-3 — Toner (OQ-6):** `mock-svar/sett-1.json` skal ha brevforslag i alle tre tonene (formell, nøytral, personlig). `sett-2.json` til `sett-5.json` skal bare ha nøytral, og da skal `analyze()` returnere `tone: "noytral"` uansett valgt tone, så resultatet viser «Tone: nøytral».
- **FR-4 — Eksempelsvar:** HVIS CV eller annonse ikke er fra et testsett, SÅ skal `analyze()` returnere `mock-svar/eksempel.json` med `eksempelsvar: true`.
- **FR-4 — Uten sitatsjekk:** `analyze()` skal ikke kjøre sitatsjekken på eksempelsvaret (NFR-12).
- **FR-4 — Tone (OQ-6):** `mock-svar/eksempel.json` skal bare ha brevforslag i nøytral tone, og `analyze()` skal returnere `tone: "noytral"` uansett valgt tone.
- **NFR-18 — Én inngang:** Appen skal kalle språkmodellen bare via `analyze()`, med klienten sendt inn i `createApp({ aiClient })`.
- **NFR-19 — Svartid:** I demomodus skal `analyze()` svare på under 2 sekunder.

## Invariants & Boundaries

- Binding invariants: `NFR-9`, `NFR-12`, `NFR-18`, `NFR-19`
- Must not change: Ingen import av `@anthropic-ai/sdk` utenfor `lib/ai/claude-client.js` (AD-2).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-3 | `cv.txt` + `annonse.txt` fra sett 1–5 | Svaret for samme sett | node:test |
| FR-3 | `cv.txt` fra sett 1–5 med `\r\n`, doble mellomrom, linjene brutt på nytt og i annen rekkefølge | Samme avtrykk og svaret for samme sett | node:test |
| FR-3 | Sett 1 med tone formell, nøytral og personlig | Brevforslag i valgt tone, og `tone` er den valgte | node:test |
| FR-3 | Sett 3 med tone formell | Nøytrale brevforslag og `tone: "noytral"` | node:test |
| FR-3 | Sett 1 med annet navn, én linje fjernet, ett ord lagt til, ett årstall endret | Eksempelsvaret | node:test |
| FR-3 | CV fra sett 2 + annonse fra sett 1 | Eksempelsvaret | node:test |
| FR-3 | `mock-svar/sett-N.json` mot `fasit.md` | Samme krav og statuser | node:test |
| FR-4 | `test/fixtures/ikke-testsett-cv.txt` | `eksempelsvar: true` og sitatene urørt | node:test |
| FR-4 | `test/fixtures/ikke-testsett-cv.txt` med tone personlig | `tone: "noytral"` | node:test |
| NFR-19 | Sett 1 i demomodus | < 2 s | node:test |

Verify: Kjør `npm test`: sett 1–5 gir sitt mock-svar, og en CV som ligner sett 1 med ett tegn endret gir eksempelsvaret.

## References

- parent — .docs/planning-artifacts/tickets/epic-grunnmur/epic-grunnmur.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-2, AD-3, AD-5; AI and probabilistic boundaries)
- testdata — testdata/README.md

## Notes

- Decision: 2026-12-10 — OQ-6 er avgjort: bare sett 1 har brevforslag i alle tre tonene. Sett 2–5 og eksempelsvaret har bare nøytral og viser «Tone: nøytral» (PRD 1.8).
- Decision: 2026-12-10 — `cv.pdf` for alle fem settene sjekkes i story 3-1, ikke her, fordi PDF-uttrekket først finnes der.
- Decision: 2026-12-10 — Tone-verdien i koden er `noytral` (uten æøå), som i arkitekturens API og datamodell. Visningsteksten er fortsatt «Tone: nøytral». Godkjent av Mahad H Jama i planen for 1-3.
