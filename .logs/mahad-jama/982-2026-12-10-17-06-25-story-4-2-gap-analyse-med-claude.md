# Story 4-2: gap-analyse med Claude

## 2026-12-10 kl. 17:06 — Mahad Jama

### Oppgave
Brukerens prompt, ordrett:

> Du er utvikler i CV-assistenten. Bygg story 4-2. Vi bruker BMAD v7 med tickets (se CLAUDE.md, sprintplan.md og tickets.py). Hvis noe i denne prompten er i konflikt med PRD, UX, arkitektur eller storyen, gjelder de, og du sier fra.
> 1. git pull --no-rebase. Sjekk at godkjenning.md er godkjent av Mahad og David for sprintplan 2.0.0. Hvis ikke: stopp og si fra.
> 2. Ta story 4-2. Er den allerede tatt, tar du neste ledige (tickets.py next, Må-stories i E01–E04 først). Følg regelen i sprintplan.md: tickets.py mark <story> in-progress --assignee "Mahad H Jama", commit «Prosess: starter <story>» og push før koden skrives. Sett refined når akseptkriteriene er sjekket i planen.
> 3. Les storyen og de delene av PRD, arkitektur, UX og decisions.md den viser til.
> 4. Vis en kort plan: filer, tester, pakker, og om akseptkriteriene er klare og testbare. Vent på mitt ja. Bruk bare pakker fra decisions.md.
> 5. Skriv testene først, så koden. Kjør alle testene, og gå gjennom akseptkriteriene ett for ett.
> 6. Gjelder storyen Docker: kjør docker compose up --build, sjekk http://localhost:3000, kjør down og up igjen, og vis at dataene fortsatt er der.
> 7. Sett storyen til review.
> AVSLUTT med «Standard avslutning» (commit «<story-ID>: <hva>»). Si til slutt hvilke stories som nå er ledige.

Oppfølging fra brukeren etter planen: «Ja, gå i gang etter planen.»

### Plan
- Sjekket godkjenning.md (Mahad og David, sprintplan 2.0.0). Tok 4-2 og pushet «Prosess: starter 4-2» (88ff499) før koden.
- Leste storyen, epicen, arkitekturen (AD-2, AD-10, AD-12, AD-14, «AI and probabilistic boundaries»), EXPERIENCE.md (State Patterns, Meldingstekster), PRD (FR-28–FR-30, NFR-3/10/11/13/14/18/20) og decisions.md punkt 4. Sjekket at `@anthropic-ai/sdk` 1.19.0 har `output_config.format`, `effort`, `signal`, `maxRetries` og feilklassene.
- Planen med fire avvik (tidtaker i `analyze()`, feilklasser i `analyze.js`, feilboksen øverst i skjemaet, Docker sjekkes) ble godkjent. Plan og akseptkriterier: [plan-fila](../../.docs/planning-artifacts/tickets/epic-gap-analyse/tickets/story-gap-analyse-med-claude-med-feilhandtering-og-vern-mot-prompt-injection-plan.md).
- Tester først (røde), så kode, så Playwright, Docker og dokumentasjon.

### Resultat
- Commits: dc2ea91 (prompt, tagger, skjema, `docs/ki-prompt.md`, fixtures med injeksjon), 88d91ed (Claude-klient, nytt forsøk, 60 s tidsgrense, M6–M8, logging av KI-feil, telemetri, stub-bryter i config og server), b28c24d (ventetilstand og feilboks med «Prøv igjen»), d539e19 (plan, story `refined: true` og `in-review`, README, KI-logg).
- Nye filer: `prompts/gap-analyse.md` (versjon 1), `lib/ai/prompt.js`, `lib/ai/schema.js`, `lib/ai/claude-client.js`, `docs/ki-prompt.md`, `test/helpers/stub-klient.js`, `test/fixtures/injection/`, og testene `prompt`, `schema`, `claude-client`, `analyze-claude`, `ki-feil` og `venting.spec.js`.
- `npm test`: 333 av 333. Playwright: 39 av 41. De to røde er det kjente CRLF-punktet i `ny-analyse.spec.js` (3-2, 3-3). Med LF i `annonse.txt` er alle 6 grønne, og fila ble satt tilbake.
- Docker: `docker compose up --build` startet i demomodus med `prompts/` i bildet. En ny bruker og tre analyser fantes fortsatt etter `down` og `up`. Containeren står på.
- Mock-grenen lagrer nå `prompt_versjon = 'mock'`, som arkitekturen sier.

### Åpne punkter
- 4-2 står i review og trenger gjennomgang før den settes til done.
- Prompten er ikke prøvd med ekte nøkkel. 4-3 (HITL) må kjøre evalueringen, også med `test/fixtures/injection/` og sett 3 for NFR-11, og føre en ny rad i `docs/ki-prompt.md` hvis prompten endres.
- 5-1 bygger visningen av `forslag` og brevforslagene fra Claude-svaret, og ryddingen i FR-33. Prompten ber allerede bare om brevforslag for dekket og delvis.
