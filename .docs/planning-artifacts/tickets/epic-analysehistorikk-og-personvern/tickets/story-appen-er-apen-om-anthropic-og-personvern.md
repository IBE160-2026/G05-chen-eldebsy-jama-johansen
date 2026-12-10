---
id: 2
type: story
title: "Appen er åpen om Anthropic og personvern"
parent: epic-analysehistorikk-og-personvern
covers: ["FR-40", "FR-41"]
okrs: []
invariants: ["NFR-8", "NFR-9"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/decisions.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: ["2.3"]
refined: false
hitl: false
risk: low
---

# 6-2 Appen er åpen om Anthropic og personvern

## Description

**Brukerhistorie:** Som student vil jeg vite hva som sendes til Anthropic og hva som lagres, før jeg laster opp CV-en.

Skjemaet sier om CV og annonse sendes til Anthropic, og personvernsiden forklarer hva som lagres, hvordan og hvordan det slettes.

## Requirements

- **FR-40 — Claude-modus:** I Claude-modus skal skjemaet si at CV og annonse sendes til Anthropic for analyse.
- **FR-40 — Demomodus:** I demomodus skal skjemaet si at ingenting sendes ut.
- **FR-41 — Innhold:** Personvernsiden skal si hva som lagres, at det er kryptert, og hva som sendes til Anthropic.
- **FR-41 — Sletting:** Personvernsiden skal si at data ligger til brukeren sletter dem, og hvordan brukeren sletter dem.
- **FR-41 — Nøkkel:** Personvernsiden skal si at dataene ikke kan leses hvis krypteringsnøkkelen går tapt.
- **FR-41 — Dine data:** «Dine data» med sletteknappene skal vises bare for innloggede brukere.
- **NFR-9 — Ingen CDN:** Sidene skal ikke laste skrifter, skript eller bilder fra andre domener.

## Invariants & Boundaries

- Binding invariants: `NFR-8`, `NFR-9`
- Must not change: Teksten om Anthropic settes inn av `lib/pages.js` ut fra modus (AD-9).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-40 | Demomodus og Claude-modus | Riktig tekst i hver modus | Playwright |
| FR-41 | «Personvern» uten innlogging | Alle punktene, uten «Dine data» | Playwright |
| NFR-9 | Alle sider i demomodus | Ingen forespørsler til andre domener | Playwright |

Verify: Åpne «Ny analyse» i demomodus og i Claude-modus og se riktig tekst, og åpne «Personvern» uten innlogging.

## References

- parent — .docs/planning-artifacts/tickets/epic-analysehistorikk-og-personvern/epic-analysehistorikk-og-personvern.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-9)
- design — .docs/planning-artifacts/ux-system-cv-assistent/decisions.md (UX-4, UX-9)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#information-architecture

## Notes

- Decision: 2026-12-10 — Trenger bare 2-3 («Dine data»). Teksten om Anthropic legges i sideskallet fra 1-1, så 3-1 trengs ikke. «Slett alle analyser» er flyttet til 6-1, som eier FR-39 (parallell sprintplan).
