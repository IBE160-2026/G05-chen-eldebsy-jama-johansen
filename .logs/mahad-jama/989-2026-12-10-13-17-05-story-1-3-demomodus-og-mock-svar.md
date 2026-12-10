# Story 1-3: demomodus og mock-svar

## 2026-12-10 kl. 13:17 — Mahad Jama

### Oppgave
Prompten ordrett:

> Du er utvikler i CV-assistenten. Bygg én story. Vi bruker BMAD v7 med tickets (se CLAUDE.md, sprintplan.md og tickets.py). Hvis noe i denne prompten er i konflikt med PRD, UX, arkitektur eller storyen, gjelder de, og du sier fra.
> 1. git pull --no-rebase. Sjekk at godkjenning.md er godkjent av Mahad og David for sprintplan 2.0.0. Hvis ikke: stopp og si fra.
> 2. Ta neste ledige story (tickets.py next, Må-stories i E01–E04 først). Følg regelen i sprintplan.md: tickets.py mark <story> in-progress --assignee "Mahad H Jama", commit «Prosess: starter <story>» og push før koden skrives. Sett refined når akseptkriteriene er sjekket i planen.
> 3. Les storyen og de delene av PRD, arkitektur, UX og decisions.md den viser til.
> 4. Vis en kort plan: filer, tester, pakker, og om akseptkriteriene er klare og testbare. Vent på mitt ja. Bruk bare pakker fra decisions.md.
> 5. Skriv testene først, så koden. Kjør alle testene, og gå gjennom akseptkriteriene ett for ett.
> 6. Gjelder storyen Docker: kjør docker compose up --build, sjekk http://localhost:3000, kjør down og up igjen, og vis at dataene fortsatt er der.
> 7. Sett storyen til review.
> AVSLUTT med «Standard avslutning» (commit «<story-ID>: <hva>»). Si til slutt hvilke stories som nå er ledige.

Svar på planen: «Ja, planen er OK med noytral som tone-verdi i koden.»

### Plan
- `godkjenning.md` var godkjent av Mahad og David for 2.0.0. `tickets.py next` ga 1-3 og 2-1. Jeg tok 1-3 (E01, åpner flest stories) og pushet `Prosess: starter 1-3` (6eb68cf).
- Plan og gjennomgang av akseptkriteriene: [planfila for 1-3](../../.docs/planning-artifacts/tickets/epic-grunnmur/tickets/story-demomodus-kjenner-igjen-testsett-og-gir-mock-svar-plan.md).
- Avvik jeg meldte: storyen skrev `tone: "nøytral"`, men arkitekturen bruker `noytral`. Godkjent å bruke `noytral`, og storyen er rettet.

### Resultat
- f74e115 Plan: storyen er refined, og tone-verdien er `noytral`.
- f45d8d3 `lib/testset.js`: tegnavtrykk (AD-5) med tester for treff, normalisering, strenghet og ulike sett. `test/fixtures/ikke-testsett-cv.txt` er lagt til.
- 87b961a `mock-svar/sett-1..5.json` og `eksempel.json` (sett 1 med bare nøytral), med tester mot `fasit.md`. Testene sjekker også at sitatene står ordrett i `cv.txt`, og at tonene følger OQ-6.
- be90a19 `lib/analyze.js` og `lib/ai/mock-client.js`. Mock-klienten kobles på i `server.js` i demomodus. Tester for tone, eksempelsvar, svartid under 2 s og NFR-18.
- 8dda692 README («Demomodus og testsettene») og en rad i KI-loggen. 4eef7a6 1-3 er satt til review, med en tabell over akseptkriteriene i planfila.
- `npm test`: 85 av 85 grønne. `npm run test:e2e`: 7 av 7. Docker: `healthy`, `mock-svar/` og `testdata/` finnes i bildet, og sett 3 kjennes igjen i containeren. `down`/`up` med data ble ikke sjekket på nytt, fordi storyen ikke endrer lagring.
- En testfeil skyldtes CRLF i `cv.txt` (Windows). Feilen var i testen, og den er rettet.

### Åpne punkter
- 1-3 står i review og trenger gjennomgang før den settes til done.
- Gruppa leser gjennom begrunnelser, ATS-forklaringer, forslag og brevforslag i `mock-svar/`. De er skrevet av KI (NFR-11).
- 4-1 må hoppe over sitatsjekken for eksempelsvaret (`eksempelsvar: true`, NFR-12).
