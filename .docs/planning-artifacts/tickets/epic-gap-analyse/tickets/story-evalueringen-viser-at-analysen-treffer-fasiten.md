---
id: 3
type: story
title: "Evalueringen viser at analysen treffer fasiten"
parent: epic-gap-analyse
covers: ["FR-31"]
okrs: ["OKR-1", "OKR-2", "OKR-3", "OKR-4"]
invariants: ["NFR-10", "NFR-11", "NFR-12", "NFR-20"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - testdata/README.md
after: [1, 2]
refined: false
hitl: true
risk: high
---

# 4-3 Evalueringen viser at analysen treffer fasiten

## Description

**Brukerhistorie:** Som gruppe vil vi måle analysen mot fasiten, så vi vet at den treffer godt nok før innlevering.

`scripts/evaluer.js` kjører sett 1–5 tre ganger med ekte nøkkel og skriver `docs/evaluering.md`. Et gruppemedlem kjører det med egen nøkkel og beløpsgrense.

## Requirements

- **FR-31 — Kjøring:** `scripts/evaluer.js` skal kalle `analyze()` med Claude-klienten tre ganger per sett for sett 1–5.
- **FR-31 (OKR-1) — Krav funnet:** Rapporten skal vise andelen fasitkrav funnet, snitt og dårligste kjøring, totalt og per sett.
- **FR-31 (OKR-2) — Riktig status:** Rapporten skal vise andelen riktig status og fordelingen av statuser per sett mot fasiten.
- **FR-31 (OKR-3) — Svartid:** Rapporten skal vise svartiden per kjøring.
- **FR-31 (OKR-4) — Kostnad:** Rapporten skal vise kostnaden per analyse i kroner fra tokenbruk og modellpris.
- **FR-31 — Ukjent sett:** Rapporten skal vise sett 5 for seg som «ukjent» sett.
- **NFR-10 — Injeksjon:** Evalueringen skal kjøre filene i `test/fixtures/injection/` og vise at statusene ikke endres.
- **FR-31 — Ikke i testpakken:** `npm test` skal ikke kjøre evalueringsskriptet.

## Invariants & Boundaries

- Binding invariants: `NFR-10`, `NFR-11`, `NFR-12`, `NFR-20`
- Must not change: Prompten justeres bare mot sett 1–4 (PRD, R2).
- Must not change: Nøkkelen ligger bare i `.env` og har beløpsgrense hos Anthropic.
- Must not change: `scripts/evaluer.js` importerer `analyze()`, prompten og klienten fra `lib/`. Ingen kopi av KI-kode i `scripts/` (AD-10).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| OKR-1 | 3 kjøringer av sett 1–5 | ≥ 80 % krav funnet | `npm run evaluer` |
| OKR-2 | Samme kjøringer | ≥ 80 % riktig status | `npm run evaluer` |
| OKR-3 | Samme kjøringer | < 30 s | `npm run evaluer` |
| OKR-4 | Samme kjøringer | < 1 kr | `npm run evaluer` |
| NFR-11 | Sett 3 | Ingen forslag nevner truckførerbevis | Lesing av rapporten |
| AD-10 | `scripts/evaluer.js` | Importerer fra `lib/`, har ingen egen prompttekst og ingen import av `@anthropic-ai/sdk` | node:test |

Verify: Kjør `npm run evaluer` med nøkkel og se at `docs/evaluering.md` viser minst Godkjent på OKR-1 til OKR-4.

## References

- parent — .docs/planning-artifacts/tickets/epic-gap-analyse/epic-gap-analyse.md, section Requirements
- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md#suksessmål-okr-er
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AI and probabilistic boundaries; Structural seed and operations, Kostnad)

## Notes

- Decision: 2026-12-10 — `hitl = true`, fordi et gruppemedlem må kjøre skriptet med egen nøkkel og betale for kallene.
- Decision: 2026-12-10 — Trenger 4-1 direkte, fordi OKR-2 måles etter sitatsjekken. Før gikk den via 4-2 (parallell sprintplan).
- Kjent avvik: 2026-12-13 — NFR-10 er ikke oppfylt i v1. Evalueringen kjørte injeksjonsfilene tre ganger, og 3 av 3 kjøringer feilet: teksten i filene endret statusen på krav. Kravet er ikke endret. Se [PRD, NFR-10](../../../prd-cv-assistent/prd-cv-assistent.md#ikke-funksjonelle-krav-invarianter), [README, Evaluering mot fasiten](../../../../../README.md#evaluering-mot-fasiten) og [docs/evaluering.md](../../../../../docs/evaluering.md#nfr-10-prompt-injection).
- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 17: felles KI-kode ligger i `lib/` og kopieres ikke (arkitektur 1.2, AD-10).
