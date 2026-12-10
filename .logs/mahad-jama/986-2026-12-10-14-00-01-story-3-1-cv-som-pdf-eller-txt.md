# Story 3-1: CV som PDF eller TXT

## 2026-12-10 kl. 14:00 — Mahad Jama

### Oppgave
Du er utvikler i CV-assistenten. Bygg story 3-1. Vi bruker BMAD v7 med tickets (se CLAUDE.md, sprintplan.md og tickets.py). Hvis noe i denne prompten er i konflikt med PRD, UX, arkitektur eller storyen, gjelder de, og du sier fra.
1. git pull --no-rebase. Sjekk at godkjenning.md er godkjent av Mahad og David for sprintplan 2.0.0. Hvis ikke: stopp og si fra.
2. Ta story 3-1. Er den allerede tatt, tar du neste ledige (tickets.py next, Må-stories i E01–E04 først). Følg regelen i sprintplan.md: tickets.py mark <story> in-progress --assignee "Mahad H Jama", commit «Prosess: starter <story>» og push før koden skrives. Sett refined når akseptkriteriene er sjekket i planen.
3. Les storyen og de delene av PRD, arkitektur, UX og decisions.md den viser til.
4. Vis en kort plan: filer, tester, pakker, og om akseptkriteriene er klare og testbare. Vent på mitt ja. Bruk bare pakker fra decisions.md.
5. Skriv testene først, så koden. Kjør alle testene, og gå gjennom akseptkriteriene ett for ett.
6. Gjelder storyen Docker: kjør docker compose up --build, sjekk http://localhost:3000, kjør down og up igjen, og vis at dataene fortsatt er der.
7. Sett storyen til review.
AVSLUTT med «Standard avslutning» (commit «<story-ID>: <hva>»). Si til slutt hvilke stories som nå er ledige.

### Plan
- Godkjenningen var i orden for Mahad og David (2.0.0). 3-1 var ledig og ble tatt (`7fecbae`, pushet før koden).
- Før planen viste en prøve at `pdfjs-dist` gir samme tegnavtrykk for alle fem `cv.pdf` som for `cv.txt`.
- Planen ble godkjent av Mahad med to valg: 5 MB = 5 × 1024 × 1024 byte, og en fil med bare mellomrom regnes som tom. Planen og akseptkriteriene står i [planfila](../../.docs/planning-artifacts/tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt-plan.md).
- Ingen konflikt med PRD, UX, arkitektur eller storyen. Storyen gjelder ikke Docker, så steg 6 ble hoppet over.

### Resultat
- `lib/cv-text.js` (`hentCvTekst`, `MAKS_FILSTORRELSE`), fire tekster i `lib/messages.js`, `GET /js/messages.js`, CV-feltet på «Ny analyse» med M1 og M2 i nettleseren, og `.gitattributes` (`*.pdf binary`).
- Tester: `test/unit/cv-text.test.js`, `test/e2e/cv-fil.spec.js`, nye tester i `test/api/pages.test.js`, og fixturene `bilde.pdf` og `skadet.pdf`.
- Commits: `05257af` (refined), `a95568e` (tester), `2eb40b8` (cv-text), `3ae175f` (side), `7fe4ea2` (review og plan), `b1542c7` (KI-logg). `7fe4ea2` sier «og KI-logg», men raden kom i `b1542c7`, fordi en redigering feilet.
- `npm test`: 186 av 186 grønne. `npm run test:e2e`: 17 av 17 grønne. `cv-text.test.js` er også grønn i `node:22.24.0-bookworm-slim`.
- Storyen står i review.

### Åpne punkter
- 3-1 står i review og trenger gjennomgang før den settes til done.
- 3-2 må bruke `hentCvTekst` og `MAKS_FILSTORRELSE` i ruten (multer `memoryStorage`, `fileSize`, `files: 1`, 413 ved for stor fil) og gjøre filnavnet om fra latin1 til UTF-8.
