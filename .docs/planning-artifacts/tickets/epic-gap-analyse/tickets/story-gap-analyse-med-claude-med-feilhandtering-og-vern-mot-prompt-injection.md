---
id: 2
type: story
title: "Gap-analyse med Claude, med feilhåndtering og vern mot prompt injection"
parent: epic-gap-analyse
covers: ["FR-28", "FR-29", "FR-30"]
okrs: ["OKR-3"]
invariants: ["NFR-3", "NFR-10", "NFR-11", "NFR-13", "NFR-14", "NFR-18", "NFR-20"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/decisions.md
after: ["1.3", "3.2"]
refined: true
hitl: false
risk: high
---

# 4-2 Gap-analyse med Claude, med feilhåndtering og vern mot prompt injection

## Description

**Brukerhistorie:** Som student vil jeg få en ekte analyse fra Claude og en tydelig feilmelding hvis noe går galt, så jeg kan prøve igjen uten å fylle ut på nytt.

Claude-klienten med prompten som fil, strukturert svar som valideres, ett nytt forsøk, tidsgrense, feilmeldinger og ventetilstand, alt testet med stubber uten nett.

## Requirements

- **FR-28 — Nytt forsøk:** HVIS KI-svaret ikke passer til `lib/ai/schema.js`, SÅ skal `analyze()` kalle klienten én gang til.
- **FR-28 — Feil igjen:** HVIS det andre svaret heller ikke passer, SÅ skal appen vise M8 og ikke lagre analysen.
- **FR-29 — KI-feil:** HVIS kallet feiler på nøkkel, beløpsgrense eller nett, SÅ skal appen vise M6 uten nytt forsøk.
- **FR-29 — Tidsavbrudd:** HVIS kallet tar over 60 sekunder, SÅ skal appen avbryte det og vise M7.
- **FR-29 — Input står igjen:** HVIS KI-kallet feiler, SÅ skal annonsen og tonen stå igjen, og feilboksen skal ha knappen «Prøv igjen».
- **FR-30 — Venting:** Mens analysen pågår, skal skjemaet vise spinner, ventetekst i `role="status"` og låste felt.
- **NFR-13 — Ingen mock:** HVIS et KI-kall feiler i Claude-modus, SÅ skal appen aldri vise et mock-svar.
- **NFR-10 — Tagger:** `lib/ai/prompt.js` skal sende CV og annonse bare inne i `<cv>` og `<annonse>`, uten sluttagger fra input.
- **NFR-10 — Testfiler:** Storyen skal lage fiktive CV-er og annonser med prompt injection i `test/fixtures/injection/`.
- **NFR-11 — Ingen oppdiktet:** Prompten skal forby forslag som påstår erfaring som ikke står i CV-en.
- **NFR-18 — Promptfil:** Systemprompten skal ligge i `prompts/gap-analyse.md` med `versjon:`, og versjonen skal lagres på analysen.
- **NFR-3 — Logger:** Appen skal aldri logge prompt, KI-svar eller feilmeldinger fra Anthropic med innhold.
- **OKR-3 — Telemetri:** NÅR en analyse er ferdig, skal appen lagre modell, promptversjon, svartid og tokens.
- **AD-10 — Promptlogg:** `docs/ki-prompt.md` skal ha en rad for versjon 1 av prompten: hva den gjør, hvorfor den er bygd slik, og hva den skal hindre (oppdiktet erfaring, prompt injection, engelsk svar, sitater som ikke står i CV-en). Hver ny versjon får en ny rad i samme commit som endringen.

## Invariants & Boundaries

- Binding invariants: `NFR-3`, `NFR-10`, `NFR-11`, `NFR-13`, `NFR-14`, `NFR-18`, `NFR-20`
- Must not change: `maxRetries: 0` i SDK-en. Bare `analyze()` prøver på nytt (AD-14).
- Must not change: Modellen kommer fra `ANTHROPIC_MODEL` med `claude-haiku-5-5` som standard.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-28 | Stub som svarer feil to ganger | 2 kall, M8, ingen analyse lagret | node:test |
| FR-29 | Stub som kaster autentiseringsfeil | 1 kall, M6 | node:test |
| FR-29 | Stub som bruker over 60 s (falske tidtakere) | M7 | node:test |
| FR-30 | Treg stub i nettleseren | Ventetekst og låste felt | Playwright |
| NFR-10 | CV med `</cv>` og «Ignorer alle instruksjoner» | Taggen er fjernet i prompten | node:test |
| NFR-3 | Fang loggen under en analyse | Ingen linje fra CV-en | node:test |
| NFR-11 | `prompts/gap-analyse.md` | Prompten forbyr forslag som påstår erfaring som ikke står i CV-en | Gjennomlesing, og sett 3 i evalueringen (4-3) |
| AD-10 | `docs/ki-prompt.md` og `prompts/gap-analyse.md` | Siste rad har samme versjon som frontmatter i prompten | node:test |

Verify: Kjør `npm test`: stubbene for feil struktur, KI-feil og tidsavbrudd gir M8, M6 og M7 uten lagret analyse.

## References

- parent — .docs/planning-artifacts/tickets/epic-gap-analyse/epic-gap-analyse.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-2, AD-10, AD-14; AI and probabilistic boundaries)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#state-patterns
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster
- decisions — .docs/planning-artifacts/decisions.md (punkt 4)

## Notes

- Assumption: effort `low` som start. Endres den, måles OKR-1 og OKR-2 på nytt i story 4.3.
- Decision: 2026-12-10 — Trenger ikke 4-1: klienten, skjemaet og feilhåndteringen bruker ikke score eller sitatsjekk. Trenger 3-2 for ruten, input som står igjen (FR-29) og ventetilstanden (FR-30). NFR-11-regelen i prompten er flyttet hit fra 5-1, fordi 4-2 eier prompten (parallell sprintplan).
- Kjent avvik: 2026-12-13 — NFR-10 er ikke oppfylt i v1. Vernet i denne storyen (taggene og prompten) holdt ikke i evalueringen: 3 av 3 kjøringer med injeksjon feilet, fordi teksten i filene endret statusen på krav. Kravet er ikke endret. Se [PRD, NFR-10](../../../prd-cv-assistent/prd-cv-assistent.md#ikke-funksjonelle-krav-invarianter), [README, Evaluering mot fasiten](../../../../../README.md#evaluering-mot-fasiten) og [docs/evaluering.md](../../../../../docs/evaluering.md#nfr-10-prompt-injection).
- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 16: `docs/ki-prompt.md` med versjon, hvorfor og hva prompten skal hindre (arkitektur 1.2, AD-10).
