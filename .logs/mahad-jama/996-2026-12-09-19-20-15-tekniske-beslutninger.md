# Tekniske beslutninger

## 2026-12-09 kl. 19:20 — Mahad Jama

### Oppgave
Ordrett prompt:

> Du er arkitekt i BMAD. Skriv .docs/planning-artifacts/decisions.md med gruppas tekniske valg for v1.
> LES: brief.md (rev. 2), tilbakemelding-product-brief.md og architecture/technology.md.
>
> ANBEFALTE VALG (forklar hvert valg kort, med fordeler og ulemper):
> 1. Språk og rammeverk: Node.js 22 og Express, og en enkel frontend i HTML, CSS og JavaScript som
>    Express serverer. Grunn: ett språk og én verktøykjede (Node trengs allerede for BMAD), færre
>    ting å installere for fire personer, og én Docker-container. Alternativet fra technology.md
>    (FastAPI + Next.js) er større enn v1 trenger.
> 2. Database: SQLite (innebygd i Node 22 som node:sqlite). Én fil, ingen konto eller server, virker
>    likt hos alle og hos sensor. Supabase var en anbefaling, men krever konto og nett.
> 3. Kjøring: Dockerfile og docker-compose.yml. Sensor kjører «docker compose up --build».
>    Databasefila ligger i et Docker-volum, så data overlever omstart.
> 4. KI: Claude via Anthropics API, med nøkkel i .env og beløpsgrense. Demomodus med mock-svar når
>    nøkkelen mangler. Velg en rask og rimelig modell (sjekk dagens modellnavn i Anthropics
>    dokumentasjon).
> 5. Tester: node:test for logikk og API, Playwright for nettleseren. GitHub Actions kjører testene.
> 6. Sikkerhet: passord hashes, sesjon i HttpOnly-cookie, CV og resultater krypteres i databasen
>    (AES-256-GCM) med nøkkel fra .env.
> 7. Testbruker: en demokonto som lages automatisk, med brukernavn og passord i README.
> Legg til «Hva vi tok med fra technology.md og hva vi valgte bort» (f.eks. Caddy, Redis, Postgres,
> OpenRouter), og hvorfor.
> Nederst: «Godkjent av: [navn], [dato]» med én linje per medlem (tom til de har sagt ja).
> Spør meg om gruppa vil endre noe før du skriver ferdig.
> AVSLUTT med «Standard avslutning» (commit «Plan: tekniske beslutninger»).

### Plan
- Les brief rev. 2, faglærers tilbakemelding og technology.md.
- Sjekk dagens modellnavn og priser (claude-api-skillen, oppdatert 2026-11-03).
- Skriv utkast, spør brukeren om modell og endringer, og gjør ferdig.

### Resultat
- Ny `.docs/planning-artifacts/decisions.md` (status: til godkjenning i gruppa): sju valg med fordeler og ulemper, tabeller for hva vi tok med og valgte bort fra technology.md, forventede pakker og en tom godkjent-tabell for alle fire.
- Brukeren valgte Claude Haiku 5.5 (`claude-haiku-5-5`), med Sonnet 5.5 som reserve, og godtok utkastet uten endringer («gjør ferdig»).
- Passord hashes med `scrypt` og kryptering skjer med `node:crypto`, så ingen ekstra pakker trengs for det. `better-sqlite3` er reserve hvis den eksperimentelle `node:sqlite` skaper problemer.
- Ny rad i `docs/ki-bruk-og-kvalitetssikring.md`.
- Commit `0d9045e` «Plan: tekniske beslutninger». Ingen kode finnes ennå, så det var ingen tester å kjøre.
- Lukket det åpne punktet om `decisions.md` og `testdata/` i issues.md.

### Åpne punkter
- Hvert gruppemedlem fyller inn navn og dato i godkjent-tabellen i `decisions.md`.
- Bibliotek for PDF-uttrekk og filopplasting velges i arkitekturen. Gruppa må si ja før nye pakker legges til.

## 2026-12-09 kl. 19:22 — Mahad Jama

### Oppgave
Ordrett prompt:

> Rettelse i decisions.md:
> 1. Godkjent-tabellen skal ha to linjer, Mahad Jama og David Chen, tomme til vi har sagt ja. Fjern de andre navnene.
> 2. Der det står «fire personer» eller lignende, skriv «alle i gruppa» i stedet.
> Dette er en liten rettelse i samme steg, så den skal ikke ha egen rad i KI-loggen. Følg Standard avslutning.

### Plan
- Finn og rett godkjent-tabellen og alle formuleringer med «fire».
- Før rettelsen inn i den eksisterende KI-loggraden for 2026-12-09, uten egen rad.

### Resultat
- `decisions.md`: godkjent-tabellen har nå bare Mahad Jama og David Chen, begge tomme. «ingen av de fire» og «alle fire» er byttet med «alle i gruppa» (avsnitt 1 og 2).
- `docs/ki-bruk-og-kvalitetssikring.md`: rettelsen er nevnt i raden for 2026-12-09.
- Commit `fbf5c18`. Ingen kode, så det var ingen tester å kjøre.
- Linja «**Gruppe:** G05 (…)» øverst i decisions.md har fortsatt alle fire navnene. Den sier ikke «fire personer», så den er ikke endret.
- Det åpne punktet om godkjenning i issues.md gjelder nå Mahad Jama og David Chen.

### Åpne punkter
- Mahad Jama og David Chen fyller inn dato i godkjent-tabellen (allerede i issues.md, presisert).

## 2026-12-09 kl. 19:25 — Mahad Jama

### Oppgave
Ordrett prompt:

> Skriv inn godkjenning fra Mahad Jama med dagens dato i godkjent-tabellen i decisions.md. Davids linje står tom til han har sagt ja. Ingen egen rad i KI-loggen. Følg Standard avslutning.

### Plan
- Fyll inn dato på Mahads linje i godkjent-tabellen. La Davids linje stå tom.

### Resultat
- `decisions.md`: «| Mahad Jama | 2026-12-09 |». David Chens linje er fortsatt tom.
- Commit `1adc18d`. Ingen kode, så det var ingen tester å kjøre. Ingen ny rad i KI-loggen.

### Åpne punkter
- David Chen fyller inn dato i godkjent-tabellen når han har sagt ja (punktet i issues.md er oppdatert).
