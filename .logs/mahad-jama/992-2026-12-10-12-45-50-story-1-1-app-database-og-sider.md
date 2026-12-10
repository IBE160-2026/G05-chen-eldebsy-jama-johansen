# Story 1-1: app, database og sider

## 2026-12-10 kl. 12:45 — Mahad Jama

### Oppgave
Ordrett prompt:

> Du er utvikler i CV-assistenten. Bygg én story. Vi bruker BMAD v7 med tickets (se CLAUDE.md, sprintplan.md og tickets.py). Hvis noe i denne prompten er i konflikt med PRD, UX, arkitektur eller storyen, gjelder de, og du sier fra.
> 1. git pull --no-rebase. Sjekk at godkjenning.md er godkjent av Mahad og David for sprintplan 2.0.0. Hvis ikke: stopp og si fra.
> 2. Ta neste ledige story (tickets.py next, Må-stories i E01–E04 først). Følg regelen i sprintplan.md: tickets.py mark <story> in-progress --assignee "Mahad H Jama", commit «Prosess: starter <story>» og push før koden skrives. Sett refined når akseptkriteriene er sjekket i planen.
> 3. Les storyen og de delene av PRD, arkitektur, UX og decisions.md den viser til.
> 4. Vis en kort plan: filer, tester, pakker, og om akseptkriteriene er klare og testbare. Vent på mitt ja. Bruk bare pakker fra decisions.md.
> 5. Skriv testene først, så koden. Kjør alle testene, og gå gjennom akseptkriteriene ett for ett.
> 6. Gjelder storyen Docker: kjør docker compose up --build, sjekk http://localhost:3000, kjør down og up igjen, og vis at dataene fortsatt er der.
> 7. Sett storyen til review.
> AVSLUTT med «Standard avslutning» (commit «<story-ID>: <hva>»). Si til slutt hvilke stories som nå er ledige.

Svar på planen: «Ja, planen er god. Kjør på.»

### Plan
- Pull, sjekk av `godkjenning.md` (Mahad og David godkjente etter commit c57c8aa, sprintplan 2.0.0), `tickets.py next` ga 1.1, som ble markert in-progress og pushet (cfab12f).
- Plan vist og godkjent. Den står med gjennomgang av akseptkriteriene i [plan-fila til storyen](../../.docs/planning-artifacts/tickets/epic-grunnmur/tickets/story-appen-starter-lokalt-i-demomodus-med-database-og-sider-plan.md).
- Testene først (røde), så koden, så `npm ci && npm start` uten `.env`.
- Docker gjelder ikke 1-1 (det er 1-2), så punkt 6 ble hoppet over.

### Resultat
- Pakkene fra Stack er låst eksakt i `package.json`. `npm audit` ga 0 funn (bc0708f).
- Tester: `test/unit/` (config, db, log), `test/api/` (meta, pages) og `test/helpers/start-app.js` (5b35c0f).
- Kode: `server.js`, `lib/app.js`, `config.js`, `db.js`, `log.js`, `pages.js` og `routes/meta.js` (1a295d3). Seks sideskall og `public/css/app.css` (b873a16).
- README og KI-logg (552b0c0). Storyen er satt til `refined: true` og `in-review`, med plan (d3886fc).
- `npm test`: 25 av 25 grønne. `npm start` uten `.env` ga `{"modus":"demo"}`, banneret på `/logg-inn`, 302 fra `/` og `data/app.db`.
- Avvik det er sagt fra om: Playwright-testen av FR-2 flyttes til 1-2. Innloggingssjekken på sidene kommer i 2-1. Maskinen har Node 24, så npm gir EBADENGINE-advarsel.
- Lukket i issues.md: spørsmålet om refine (avgjort i sprintplan 2.0.0) og UQ-1 (stiene er brukt slik arkitekturen bekreftet).

### Åpne punkter
- 1-2: Playwright-test av at banneret vises på alle seks sidene i demomodus (FR-2).
- 1-1 står i review og trenger gjennomgang før den settes til done.
