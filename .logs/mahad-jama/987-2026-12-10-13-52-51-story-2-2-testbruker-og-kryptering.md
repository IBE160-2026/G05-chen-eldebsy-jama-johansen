# Story 2-2: testbruker og kryptering

## 2026-12-10 kl. 13:52 — Mahad Jama

### Oppgave
Brukerens prompt, ordrett:

> Du er utvikler i CV-assistenten. Bygg story 2-2. Vi bruker BMAD v7 med tickets (se CLAUDE.md, sprintplan.md og tickets.py). Hvis noe i denne prompten er i konflikt med PRD, UX, arkitektur eller storyen, gjelder de, og du sier fra.
> 1. git pull --no-rebase. Sjekk at godkjenning.md er godkjent av Mahad og David for sprintplan 2.0.0. Hvis ikke: stopp og si fra.
> 2. Ta story 2-2. Er den allerede tatt, tar du neste ledige (tickets.py next, Må-stories i E01–E04 først). Følg regelen i sprintplan.md: tickets.py mark <story> in-progress --assignee "Mahad H Jama", commit «Prosess: starter <story>» og push før koden skrives. Sett refined når akseptkriteriene er sjekket i planen.
> 3. Les storyen og de delene av PRD, arkitektur, UX og decisions.md den viser til.
> 4. Vis en kort plan: filer, tester, pakker, og om akseptkriteriene er klare og testbare. Vent på mitt ja. Bruk bare pakker fra decisions.md.
> 5. Skriv testene først, så koden. Kjør alle testene, og gå gjennom akseptkriteriene ett for ett.
> 6. Gjelder storyen Docker: kjør docker compose up --build, sjekk http://localhost:3000, kjør down og up igjen, og vis at dataene fortsatt er der.
> 7. Sett storyen til review.
> AVSLUTT med «Standard avslutning» (commit «<story-ID>: <hva>»). Si til slutt hvilke stories som nå er ledige.

Svar på planen: «Ja, kjør på med forslagene i 1–4.»

### Plan
- Godkjenning sjekket: Mahad og David har signert for 2.0.0. 2-2 var ledig. Den ble tatt og pushet (96688ed).
- Plan med fire punkter til avgjørelse: enkle `GET /api/analyser` og `/:id` nå (FR-36/37 er i 6-1), `match_score` tom til 4-1, et unntak i AD-12 for analyse-id og feltnavn, og testbrukeren `sensor@eksempel.no` / `Testbruker123`. Alle fire ble godkjent.
- Plan og akseptkriterier: [story-...-plan.md](../../.docs/planning-artifacts/tickets/epic-innlogging-og-kryptert-lagring/tickets/story-testbrukeren-og-eksempelanalysen-finnes-etter-oppstart-kryptert-plan.md)
- Først testene (røde), så `lib/crypto.js`, `lib/analyses.js`, `lib/seed.js`, `lib/routes/analyser.js` og ny oppstart i `server.js`.

### Resultat
- Commits: 9a7f8e0 (refined og arkitektur 1.2.1), 97920ed (crypto), f423bfb (analyser og seeding), 63a9dfe (ruter), 2e3d508 (oppstart), d1e33d1 (README og KI-logg), 56a3113 (2-2 til review).
- `npm test`: 155 av 155 grønne. `npm run test:e2e`: 16 av 16 grønne (ny: `testbruker.spec.js`).
- I Node 22 (CI og Docker) skriver SQLite en advarsel når modulen lastes. Ved ugyldig nøkkel ga det tre linjer i loggen i stedet for én. Rettet ved å laste `lib/db.js` etter nøkkelsjekken. `oppstart.test.js` og `crypto.test.js` ble kjørt i `node:22.24.0-bookworm-slim` (grønt, også sjekken av 0600).
- Docker: `/logg-inn` gir 200. Testbrukeren logger inn og henter analysen. Etter `down` og `up` hadde analysen samme id, og nøkkelfila var den samme (600, eier `node`). Med `ENCRYPTION_KEY=abc` stopper containeren med én norsk linje og exit 1.
- Storyen står i review.

### Åpne punkter
- 2-2 står i review og trenger gjennomgang før den settes til done.
- 4-1 må regne ut `match_score` for eksempelanalysen i `lib/seed.js` (69 %). Til nå er den `null`.
- 4-1 og 6-1 utvider svaret fra `GET /api/analyser/:id` (`antall`, `sitatIkkeBekreftet`) og legger sletting til i `lib/analyses.js`.
