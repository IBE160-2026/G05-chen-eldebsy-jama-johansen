# Story 2-1: registrering og innlogging

## 2026-12-10 kl. 13:27 — Mahad Jama

### Oppgave

Prompten ordrett:

> Du er utvikler i CV-assistenten. Bygg story 2-1. Vi bruker BMAD v7 med tickets (se CLAUDE.md, sprintplan.md og tickets.py). Hvis noe i denne prompten er i konflikt med PRD, UX, arkitektur eller storyen, gjelder de, og du sier fra.
> 1. git pull --no-rebase. Sjekk at godkjenning.md er godkjent av Mahad og David for sprintplan 2.0.0. Hvis ikke: stopp og si fra.
> 2. Ta story 2-1. Er den allerede tatt, tar du neste ledige (tickets.py next, Må-stories i E01–E04 først). Følg regelen i sprintplan.md: tickets.py mark <story> in-progress --assignee "Mahad H Jama", commit «Prosess: starter <story>» og push før koden skrives. Sett refined når akseptkriteriene er sjekket i planen.
> 3. Les storyen og de delene av PRD, arkitektur, UX og decisions.md den viser til.
> 4. Vis en kort plan: filer, tester, pakker, og om akseptkriteriene er klare og testbare. Vent på mitt ja. Bruk bare pakker fra decisions.md.
> 5. Skriv testene først, så koden. Kjør alle testene, og gå gjennom akseptkriteriene ett for ett.
> 6. Gjelder storyen Docker: kjør docker compose up --build, sjekk http://localhost:3000, kjør down og up igjen, og vis at dataene fortsatt er der.
> 7. Sett storyen til review.
> AVSLUTT med «Standard avslutning» (commit «<story-ID>: <hva>»). Si til slutt hvilke stories som nå er ledige.

Svar på planen: «Ja, start. Følg PRD-en og storyen på begge punkter.»

### Plan

- Sjekket at Mahad og David har godkjent sprintplan 2.0.0. Tok 2-1 (`c871da8`, «Prosess: starter 2-1»).
- Planen ble vist med filer, tester og pakker (ingen nye), og pekte på to avvik:
  - Epicen E02 hadde sperren mot gjetting som non-goal, mens PRD 1.10 krever den.
  - Ingen sjekk i nettleseren først på innlogging og registrering.
- Begge ble avgjort etter PRD-en og storyen.
- Plan og akseptkriterier: [story-ny-bruker-registrerer-seg-logger-inn-og-ut-plan.md](../../.docs/planning-artifacts/tickets/epic-innlogging-og-kryptert-lagring/tickets/story-ny-bruker-registrerer-seg-logger-inn-og-ut-plan.md)

### Resultat

- `339fd61`: storyen ble satt til refined, og epicen rettet.
- `396a299`: testene ble skrevet først og var røde.
- `cc202ef`, `5270a78`, `1c60953` og `826db09`: koden.
  - `lib/users.js` (scrypt, `timingSafeEqual`), `lib/sessions.js` (token-hash, 8 t utløp, rydding, sperre) og `lib/auth.js` (cookie, `krevInnlogging`, Origin)
  - `lib/routes/auth.js`, `lib/validate.js` og `lib/messages.js`
  - innloggingssjekk i `lib/pages.js`, med M15
  - skjemaene «Logg inn» og «Opprett konto», og «Logg ut» i menyen
- `c717d84`: README og KI-logg. `b454c7e`: storyen ble satt til review med akseptkriteriene.
- `npm test`: 130/130 grønne. `npm run test:e2e`: 15/15 grønne.
- Docker: brukeren fantes etter `down` og `up`, med `scrypt$`-hash og riktige cookie-flagg. Containeren står og kjører.
- Tre eksisterende tester ble endret: `pages.test.js`, `meta.test.js` og `banner.spec.js`. Beskyttede sider og ukjente `/api`-ruter krever nå innlogging.

### Åpne punkter

- 2-1 står i review og trenger gjennomgang før den settes til done.
- 2-3 eller 6-2: `personvern.html` viser bare menyen for utlogget bruker, også når brukeren er logget inn.
