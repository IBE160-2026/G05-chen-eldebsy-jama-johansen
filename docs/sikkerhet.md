# Sikkerhetsgjennomgang

| | |
|---|---|
| Gjort av | David Chen med Claude (Steg 23 i guiden) |
| Dato | 2026-12-11 |
| Commit | `5940235` |
| Hvordan | Koden er lest, og angrepene er prøvd mot en lokal demo-server med en midlertidig database (`curl`). Ingen ekte CV-er og ingen nøkkel er brukt. |

**Oppsummert:** 0 høye, 1 middels og 6 lave funn. S2 og S6 er rettet med test først. S1 er bare delvis rettet: antall sider er begrenset, men ikke arbeidet per side. S3, S4, S5 og S7 er godtatt eller utsatt med grunn. Resten av sjekklisten er i orden.

## Funn

| # | Alvor | Funn | Bevis | Tiltak | Status |
|---|---|---|---|---|---|
| S1 | Middels | En PDF med mange sider låser hele serveren mens den leses. pdfjs leser alle sidene, selv om bare de første 15 000 tegnene brukes (FR-18). | En PDF på 4 MB med 22 000 sider tok 14,9 s. `GET /api/meta` fra en annen klient ventet 12,9 s på svar i samme tidsrom. Gjentatte opplastinger kan holde appen nede. Krever innlogging, men alle kan lage en konto. | `lib/cv-text.js` slutter å lese når teksten er lengre enn 15 000 tegn, og leser høyst 50 sider (`MAKS_PDF_SIDER`). Sider som ikke blir lest, gir M5 (`cvAvkortet`). Den samme PDF-en leses nå på under 3 s (testen i `test/unit/cv-text.test.js`). **Begrensning:** grensen gjelder antall sider og tegn, ikke arbeidet for å lese en side. En komprimert PDF på 0,07 MB med én side blokkerte serveren i 4,8 s, og en på 0,02 MB med 50 sider uten tekst tok 24,6 s (målt 2026-12-12). Større filer kan ta lenger tid. Godtatt for v1, fordi appen bare kjører lokalt og opplasting krever innlogging. En rettelse er å lese PDF-en i en egen tråd med tidsgrense. | Delvis rettet i `c3bd9be` |
| S2 | Lav | Origin-sjekken sammenligner med `Host`-headeren, som klienten bestemmer. En side på et fremmed domene som peker til 127.0.0.1 (DNS rebinding), kommer forbi sjekken. | `DELETE` med `Host: ond.no` og `Origin: http://ond.no` gir 204 med en gyldig cookie. I en nettleser sendes ikke brukerens cookie til et fremmed domene, så bare de åpne rutene (registrer, logg inn) kan nås. | `sjekkOrigin` i `lib/auth.js` godtar bare `localhost`, `127.0.0.1` og `[::1]` som vertsnavn ved POST og DELETE. Tester i `test/api/auth.test.js`. Kjøres appen bak et annet vertsnavn, må det legges til i lista. Oppstartslinjen viser `localhost` når serveren lytter på `0.0.0.0` (rettet 2026-12-12). | Rettet i `fa10a24` |
| S3 | Lav | Ingen grense på antall analyser per bruker. I Claude-modus kan en innlogget bruker bruke opp API-budsjettet. | `POST /api/analyser` har ingen grense utover innlogging. | Beløpsgrense på nøkkelen (står i README). En grense per bruker kan vurderes etter v1. | Åpen |
| S4 | Lav | Sperren etter 5 feil gjelder per e-post (AD-7). Mange e-poster kan prøves med samme passord, og en angriper kan sperre en annens konto i 15 minutter. | Den sjette feilen gir 429, og riktig passord gir også 429 i sperretiden. En annen e-post gir 401 med en gang. | Akseptert i arkitekturen (AD-7). En grense per IP kan vurderes etter v1. | Akseptert |
| S5 | Lav | Registrering med en e-post som finnes, gir en annen melding enn feil i feltene, så den avslører at kontoen finnes. Innloggingen avslører det ikke (samme melding og samme tid). | `POST /api/registrer` gir «Kunne ikke opprette konto. Har du allerede en konto, prøv å logge inn.» | Akseptert: brukeren trenger beskjeden (FR-6, EXPERIENCE.md). | Akseptert |
| S6 | Lav | Utenfor Docker får `data/app.db` tilgang 0644, og nøkkelfila ligger i samme mappe som databasen. Krypteringen beskytter når databasefila kopieres alene, men ikke når hele `data/` kopieres. | `ls -l`: `app.db` er `-rw-r--r--`, `encryption.key` er `-rw-------`. | `openDb` i `lib/db.js` gir databasefila tilgang 0600, også en fil som fantes fra før. `ENCRYPTION_KEY` i `.env` holder nøkkelen utenfor `data/` (AD-6). Test i `test/unit/db.test.js`. | Rettet i `11aa6ea` |
| S7 | Lav | En sesjon har ingen øvre levetid. Den varer så lenge den brukes, og utløper etter 8 timer uten aktivitet. | `lib/sessions.js`: bare `sist_aktiv` sjekkes. | Godtas for v1. En øvre grense (for eksempel 24 timer) kan vurderes. | Akseptert |

## Sjekket og i orden

| Område | Hva vi sjekket | Resultat |
|---|---|---|
| Hemmeligheter | `.env`, `data/`, databaser, nøkler og CV-er i git og i hele historikken | Bare `.env.example` og de fiktive testsettene. Nøklene i testene er falske (`sk-ant-falsk-…`). `.gitignore` og `.dockerignore` holder ute `.env` og `data/`. |
| Passord | Lagring og sjekk | scrypt med tilfeldig salt, sammenligning med `timingSafeEqual`, og en ukjent e-post sjekkes mot en dummy-hash så svartiden er lik. Passordet finnes ikke i databasefila i klartekst. |
| Sesjoner og cookie | Token, lagring, flagg og utlogging | 32 tilfeldige byte. Databasen lagrer bare SHA-256 av tokenet. `HttpOnly`, `SameSite=Lax`, `Path=/`. Nytt token ved hver innlogging. Utlogging sletter sesjonen. `Secure` mangler, fordi appen kjører på http lokalt (AD-7). |
| Sperre mot gjetting | 5 feil på 15 minutter | Virker, også for samtidige forsøk (telles før passordsjekken). Se S4. |
| Tilgang til andres data | Bruker B prøvde å hente, slette og liste bruker A sin analyse | `GET` og `DELETE` gir 404, som en ukjent id. Lista er tom. Uten cookie gir det 401. Alle spørringer har `bruker_id = ?`. |
| CSRF | `DELETE` uten Origin og med fremmed Origin | 403 begge ganger. Se S2. |
| SQL-injeksjon | `'` og `OR '1'='1` i id | 404. Alle spørringer er forberedte med parametre. |
| Opplasting | Over 5 MB, binærfil kalt `.txt`, skadet PDF, PDF uten tekst, tom fil, to filer, `../../etc/passwd<script>.pdf` som filnavn, uten innlogging | 413, 400 (feil filtype), 400 (ingen tekst), 400, 400 (tom), 400, 201 (filnavnet brukes ikke, lagres ikke og skrives aldri til disk), 401. Filtypen avgjøres av innholdet. Se S1. |
| Prompt injection | Koden og testene | `<cv>`- og `<annonse>`-taggene fjernes fra input før teksten pakkes inn. Sitater må stå ordrett i CV-en, ellers går statusen ned (AD-3). Scoren regnes av serveren, ikke av KI-en. Testene i `test/unit/prompt.test.js` dekker taggene. Den ekte modellen måles med `test/fixtures/injection/` i `npm run evaluer` (NFR-10). |
| Kryptering i databasen | `data/app.db` åpnet etter en analyse av testsett 1 | `stillingstittel`, `cv_tekst`, `annonse_tekst` og `resultat` er AES-256-GCM med analyse-id og feltnavn som AAD. Navn og ferdigheter fra CV-en finnes ikke i fila. `secure_delete` er på. Se S6. |
| Logger | Serverloggen etter alle forsøkene | Bare tid, metode, rute uten id, status, ms, feilkode og modus. Ingen e-post, passord, CV-tekst eller filnavn. Hviteliste i `lib/log.js`. |
| XSS | Nettleserkoden | Ingen `innerHTML`, `eval` eller `document.write`. Tekst settes med `textContent`. |
| Sikkerhets-headere | `curl -I` | `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'none'`, `form-action 'self'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`. `X-Powered-By` er slått av. |
| Pakker | `npm audit` | 0 sårbarheter. |
| Docker | `Dockerfile` og `docker-compose.yml` | Kjører som brukeren `node`. Porten er bundet til `127.0.0.1`. `.env` og `data/` er ikke med i imaget. |

## Endringslogg

- 2026-12-11: Første gjennomgang.
- 2026-12-11: S1, S2 og S6 rettet etter Davids ja, hver med en test som feilet først. `npm test` 427 av 427, Playwright 146 grønne.
- 2026-12-12: Gjennomgang av rettelsene (Mahad med Claude). S1 er satt til delvis rettet (godtatt begrensning), oppstartslinjen er rettet etter S2, og S6 er i orden. Kravene fra S1 og S2 er ført inn i PRD 1.12.0 og arkitekturen 1.3.0.
