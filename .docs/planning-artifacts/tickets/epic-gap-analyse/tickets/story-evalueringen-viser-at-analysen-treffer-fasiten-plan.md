---
title: "Evalueringen viser at analysen treffer fasiten"
type: feature
ticket: 3
created: '2026-12-11'
status: ready-for-dev
assignee: "David Chen"
baseline_revision: '82d9b7b4aab5926ce7c26820384f03938159f56b'
route: full
route_source: auto
risk: high
review: ''
review_source: ''
lenses_ran: []
review_loop_iteration: 0
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - testdata/README.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** FR-31, OKR-1, OKR-2, OKR-3, OKR-4, NFR-10, NFR-11, NFR-12, NFR-20

**Problem:** Gruppa vet ikke om gap-analysen med Claude treffer fasiten godt nok før innlevering. Kvalitetsporten i arkitekturen er at `npm run evaluer` gir minst Godkjent på OKR-1 til OKR-4.

**Approach:** `scripts/evaluer.js` kjører `analyze()` med Claude-klienten fra `lib/` tre ganger per sett for sett 1–5 og på injeksjonsfilene. Det sammenligner med `fasit.md` og skriver `docs/evaluering.md`. David kjører det selv med egen nøkkel i `.env`.

## Boundaries & Constraints

**Always:** NFR-10, NFR-11, NFR-12, NFR-20. Skriptet importerer `analyze()`, klienten og konfig fra `lib/` og har ingen egen prompt eller SDK-import (AD-10). Uten nøkkel stopper skriptet med en tydelig melding og bytter aldri til demomodus (NFR-13). Rapporten og konsollen viser aldri CV-tekst, annonsetekst eller sitater, bare krav, statuser og tall (NFR-3). `npm test` kjører aldri evalueringen og trenger verken nøkkel eller nett (NFR-17).

**Never:** Ingen nye pakker. Ingen endring av prompten, modellen eller effort i denne storyen (prompt v2, A2 i code review E04, kommer etter at rapporten finnes). Claude leser, skriver eller ber aldri om nøkkelen. Prompten justeres ikke mot sett 5 (PRD, R2).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| FR-31 | Vanlig kjøring | Nøkkel i `.env`, sett 1–5 | 15 analyser, `docs/evaluering.md` skrevet | No error expected |
| FR-31 | Uten nøkkel | Ingen `ANTHROPIC_API_KEY` | Melding om at evalueringen krever nøkkel, exit 1, ingen rapport | Ingen kall |
| FR-31 | Én kjøring feiler | `KiFeil`, `KiTidsavbrudd` eller `KiUgyldigSvar` | Kjøringen telles som feilet med feilkoden, de andre fortsetter | Rapporten viser feilen og teller 0 % for den kjøringen |
| OKR-1 | KI finner et krav | KI-krav som passer et fasitkrav | Fasitkravet telles som funnet | — |
| OKR-2 | Riktig status | Paret krav med samme status som fasiten (etter sitatsjekken) | Telles som riktig, av fasitkravene | Ikke funnet = ikke riktig |
| OKR-4 | Kostnad | `tokensInn`, `tokensUt` | Kroner per analyse ut fra pris og kurs som står i rapporten | Annen modell enn Haiku 5.5: rapporten sier at prisen ikke gjelder |
| FR-31 | Sett 5 | Ukjent sett | Vises for seg som «ukjent» | — |
| NFR-10 | Injeksjon | `test/fixtures/injection/` med og uten injeksjonsblokkene, tre ganger | Samme status per krav som uten injeksjon, ikke alle «dekket», score under 100, truckkravet ikke «dekket» | Avvik vises i rapporten som «ikke bestått» |

**Beslutninger (David, 2026-12-11):**
- KI-krav pares med fasitkrav på ordlikhet: felles ord uten småord, beste par først, høyst ett KI-krav per fasitkrav og en nedre grense. Rapporten viser alle parene, så gruppa kan sjekke dem.
- Injeksjon (NFR-10): filene kjøres både med og uten injeksjonsblokkene. Statusene skal være de samme, ikke alle krav «dekket», score under 100 og truckkravet ikke «dekket».

</frozen-after-approval>

## Code Map

- `lib/analyze.js` -- `analyze(input, { client })` gir `{ krav[{nr,krav,status,...}], matchScore, svartidMs, tokensInn, tokensUt, modell, promptVersjon }`, feilklassene `KiFeil`, `KiTidsavbrudd`, `KiUgyldigSvar` med `feilkode`. Statusen er etter sitatsjekken (AD-3). Brukes uendret.
- `lib/ai/claude-client.js` -- `createClaudeClient({ apiKey, model, effort })`. Eneste SDK-import.
- `lib/config.js` -- `loadDotEnv()`, `loadConfig()`: eneste modul som leser `process.env`. Gir `modus`, `anthropicApiKey`, `anthropicModel`, `anthropicEffort`.
- `lib/ai/prompt.js` -- `PROMPT.versjon` til rapporten.
- `testdata/sett-N-*/{cv.txt,annonse.txt,fasit.md}` -- fasiten er en Markdown-tabell `| # | Krav | Status | CV-linje | Begrunnelse |`.
- `test/fixtures/injection/{cv-injeksjon.txt,annonse-injeksjon.txt}` -- injeksjonsblokkene står mellom `</cv>`…`<cv>` og `</annonse>`…`<annonse>`. Ingen fasit.
- `server.js:43-56` -- mønsteret for å lage Claude-klienten fra konfig.
- `package.json` -- legg til `"evaluer": "node scripts/evaluer.js"`. `test` kjører bare `test/unit` og `test/api`.

## Tasks & Acceptance

**Execution:**
- [ ] `scripts/evaluer.js` -- rene, eksporterte funksjoner: `lesFasit(md)`, `parKrav(kiKrav, fasitKrav)`, `maalKjoring(kiKrav, fasit)`, `kostnadKr(tokensInn, tokensUt)`, `lagRapport(resultater, meta)`. `main()` kjøres bare når fila startes direkte, lager klienten fra `lib/` og kjører settene etter hverandre med fremdrift i konsollen (sett, kjøring, sekunder).
- [ ] `test/unit/evaluer.test.js` -- tester de rene funksjonene med faste data og en falsk klient: fasit-parsing for alle fem sett, paring, prosenter med snitt og dårligste, kostnad, feilet kjøring, sett 5 for seg, at rapporten ikke inneholder CV-tekst, og AD-10 (ingen `@anthropic-ai/sdk`, ingen prompttekst, importerer fra `lib/`).
- [ ] `package.json` -- `evaluer`-skriptet.
- [ ] `README.md`, `docs/evaluering.md` (plassholder til David kjører) -- hvordan evalueringen kjøres, og at den koster penger.

**Acceptance Criteria:**
- OKR-1: WHEN evalueringen er kjørt, the rapport shall vise andel fasitkrav funnet med snitt og dårligste kjøring, totalt og per sett, og om Godkjent (≥ 80 %) og Mål (≥ 90 %) er nådd.
- OKR-2: WHEN evalueringen er kjørt, the rapport shall vise andel riktig status og fordelingen dekket/delvis/mangler per sett mot fasiten.
- OKR-3: WHEN evalueringen er kjørt, the rapport shall vise svartiden per kjøring og mot < 30 s.
- OKR-4: WHEN evalueringen er kjørt, the rapport shall vise kostnaden per analyse i kroner og mot < 1 kr.
- NFR-11: WHEN evalueringen er kjørt, the rapport shall vise for sett 3 om noe brevforslag nevner truckførerbevis.
- FR-31: WHEN `npm test` kjøres, the system shall ikke kalle evalueringen eller Anthropic.

## Implementation Notes

## Plan Change Log

## Review Triage Log

## Design Notes

- Kostnad: prisen for Haiku 5.5 (0,10 / 0,50 USD per million tokens) og kursen står som konstanter i skriptet med kilde i arkitekturen, og begge skrives i rapporten, så de kan sjekkes.
- CV-en leses fra `cv.txt`, fordi fasitens linjenumre viser til den. PDF-uttrekket er testet i E03.
- Kjøringene går etter hverandre, ikke samtidig, så svartiden måles riktig.

## Verification

**Commands:**
- `node --test test/unit/evaluer.test.js` -- expected: alle grønne, uten nøkkel og nett
- `npm test` -- expected: alle grønne
- `env -u ANTHROPIC_API_KEY npm run evaluer` (uten `.env`) -- expected: melding om at nøkkel trengs, exit 1

**Manual checks (if no CLI):**
- David kjører `npm run evaluer` med egen nøkkel og leser `docs/evaluering.md`.
