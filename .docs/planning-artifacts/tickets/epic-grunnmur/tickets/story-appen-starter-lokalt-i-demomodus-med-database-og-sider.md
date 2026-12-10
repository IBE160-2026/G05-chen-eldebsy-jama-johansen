---
id: 1
type: story
title: "Appen starter lokalt i demomodus med database og sider"
parent: epic-grunnmur
assignee: "David Chen"
covers: ["FR-1", "FR-2"]
okrs: []
invariants: ["NFR-2", "NFR-3", "NFR-9", "NFR-16", "NFR-17"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/decisions.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
after: []
refined: false
hitl: false
risk: medium
---

# 1-1 Appen starter lokalt i demomodus med database og sider

## Description

**Brukerhistorie:** Som utvikler i gruppa vil jeg ha appen, databasen og sidene på plass med grønne tester, så alle andre stories har noe å bygge på.

Prosjektet får `package.json` med låste pakker, Express, SQLite-skjemaet, logging og de seks sidene som skall med demobanner, med `node:test` på plass.

## Requirements

- **FR-1 — Demomodus:** NÅR appen starter uten `ANTHROPIC_API_KEY`, skal `lib/config.js` sette modus til `demo`.
- **FR-1 — Claude-modus:** NÅR `ANTHROPIC_API_KEY` finnes ved oppstart, skal `lib/config.js` sette modus til `claude`.
- **FR-2 — Banner:** I demomodus skal hver av de seks sidene vise demobanneret fra `lib/pages.js`.
- **FR-2 — Uten banner:** I Claude-modus skal HTML-en for alle seks sidene være uten demobanneret.
- **NFR-16 — Database:** Appen skal lage tabellene `brukere`, `sesjoner` og `analyser` i `DATA_DIR/app.db` ved oppstart.
- **NFR-2 — Nøkler:** `.env.example` skal vise alle variablene fra arkitekturen uten verdier.
- **NFR-3 — Logging:** Appen skal logge bare via `lib/log.js` og bare feltene som AD-12 tillater.
- **NFR-17 — Tester:** `npm test` skal bygge appen med `createApp()`, database i minnet og mock-klient, uten nøkkel og nett.
- **Pakker — Låste versjoner:** `package.json` skal låse pakkene fra arkitekturens Stack eksakt, og `npm audit` skal gi 0 funn.

## Invariants & Boundaries

- Binding invariants: `NFR-2`, `NFR-3`, `NFR-9`, `NFR-16`, `NFR-17`
- Must not change: Ingen pakker utover arkitekturens Stack uten ja fra gruppa (CLAUDE.md).
- Must not change: `HOST` er `127.0.0.1` som standard utenfor Docker (AD-13).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-1 | Start uten `.env` | `GET /api/meta` gir `modus: "demo"` | node:test |
| FR-1 | Start med falsk nøkkel | `modus: "claude"`, ingen kall ut | node:test |
| FR-2 | Alle seks stier i demomodus | Banneret finnes | Playwright |
| FR-2 | Alle seks stier i Claude-modus | Banneret finnes ikke i HTML-en | node:test |
| NFR-16 | Tom `DATA_DIR` | Tabellene finnes og `secure_delete` er på | node:test |
| Pakker | `npm audit` | 0 funn | Lokalt |

Verify: Kjør `npm ci && npm start` uten `.env`, åpne http://127.0.0.1:3000 og se demobanneret på «Logg inn». `npm test` er grønn.

## References

- parent — .docs/planning-artifacts/tickets/epic-grunnmur/epic-grunnmur.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-1, AD-4, AD-9, AD-12, AD-13, AD-15; Stack; Structural seed and operations)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#information-architecture
- design — .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md

## Notes

- Decision: 2026-12-10 — Pakkene installeres i denne storyen med låste versjoner, fordi CLAUDE.md ikke tillater kode før sprintplanen er godkjent.
