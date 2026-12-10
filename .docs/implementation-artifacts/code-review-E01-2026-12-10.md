---
title: "Code review E01 Grunnmur (1-1, 1-2, 1-3)"
dato: 2026-12-10
reviewer: David Chen (med Claude, bmad-code-review)
bygget_av: Mahad H Jama
commits: cfab12f..4eef7a6 (inkludert fiks 0cb3ccb)
status: rettet, må avgjøres venter på gruppa
---

# Code review E01 Grunnmur

## Slik ble det gjort

- H5-gjennomgang etter sprintplanen. David har ikke bygget noe i E01 og er derfor reviewer.
- BMAD `bmad-code-review` med fire uavhengige reviewere som kjørte samtidig: Blind Hunter, Edge Case Hunter, Verification Gap og Intent Alignment.
- Diffen var commitene cfab12f..4eef7a6, uten `.docs/`, `.logs/`, `package-lock.json` og KI-loggen. Det ble 45 filer og 2366 linjer.
- Fasiten var storyene 1-1, 1-2 og 1-3 med verifiseringstabellene, PRD-en og arkitekturen.
- Hvert funn ble sjekket mot koden slik den er nå (HEAD 6676d23), ikke bare mot diffen. Noe er allerede rettet i senere stories, og det står under «Avvist».
- To funn ble prøvd i praksis:
  - **Docker:** `docker compose config` med en `.env` som har tomme linjer for `HOST`, `PORT` og `DATA_DIR`.
  - **Express:** et kall mot `/x/%E0` ga `err.status` 400.
- `npm test` var grønn før gjennomgangen: 196 av 196.
- Funnene er skrevet her i stedet for i de tre plan-filene, fordi gjennomgangen gjelder hele epicen.

**Oppsummert:** 3 må avgjøres, 7 skal rettes, 5 utsatt, 19 avvist.

## Må avgjøres (gruppa)

- [ ] **A1 – Tegnavtrykket godtar omstokkede tegn.** [lib/testset.js:9-12, README.md:36]
  - `avtrykk()` sorterer alle tegnene, slik AD-5 sier.
  - Da gir `2024` → `2042`, eller bokstaver som bytter plass i et navn, samme avtrykk.
  - README sier at «et annet … årstall gir eksempelsvaret». Det stemmer ikke når sifrene bare bytter plass.
  - **Alternativer:**
    - (a) Behold AD-5 og skriv README-en presist: «ett tegn lagt til, fjernet eller byttet ut».
    - (b) Sorter linjer i stedet for tegn. Det er strengere, men da kan `cv.pdf` slutte å bli kjent igjen hvis PDF-uttrekket deler linjene annerledes. Krever ny AD-5.
    - (c) La det stå.
  - **Anbefalt:** (a). Det er bare et problem hvis noen bevisst stokker tegn, og (b) kan ødelegge PDF-gjenkjenningen (FR-3).
- [ ] **A2 – Mock-svarene gjetter kjønn ut fra navnet.** [mock-svar/*.json, 30 steder]
  - Begrunnelsene sier «Hun …» og «Han …», men ingen CV oppgir kjønn.
  - **Alternativer:**
    - (a) Skriv om til navnet eller «CV-en», og si det samme i prompten til Claude i 4-2.
    - (b) La det stå.
  - **Anbefalt:** (a). Det er en liten endring som unngår feil kjønn, og sensor ser disse tekstene.
- [ ] **A3 – CI bygger aldri Docker-imaget.** [.github/workflows/test.yml, test/unit/docker.test.js]
  - `docker.test.js` sjekker bare teksten i filene, slik verifiseringstabellen i 1-2 sier. Feilen i R1 nedenfor gikk derfor gjennom testene.
  - **Alternativer:**
    - (a) Legg til en CI-jobb med `docker compose build` som starter containeren og venter på `healthy`.
    - (b) Bare `docker build`.
    - (c) La det stå.
  - **Anbefalt:** (a). CLAUDE.md sier at `docker compose up --build` alltid må virke, og sensor kjører nettopp det.

## Skal rettes

David sa ja til å rette alle (2026-12-10). Hvert punkt har en test som ble rød før rettelsen eller når koden ble brutt med vilje, og en egen «Fiks:»-commit. Etterpå: `npm test` 209 av 209, Playwright 21 av 21, og `docker compose up --build` ble `healthy` både uten `.env` og med en `.env` med tomme `HOST=`, `PORT=` og `DATA_DIR=`.

- [x] **R1 (høy) – En `.env` laget fra `.env.example` gjør appen utilgjengelig i Docker.** Rettet i 16f5ace. [.env.example:17-21, docker-compose.yml:8-10, lib/config.js:24]
  - **Hvorfor:**
    - `.env.example` har tomme linjer for `HOST=`, `PORT=` og `DATA_DIR=`.
    - Compose sender dem videre som tomme strenger, og de overstyrer `ENV HOST=0.0.0.0` i imaget.
    - `tekst('')` faller da tilbake til `127.0.0.1`, så appen lytter bare inne i containeren.
    - README ber brukeren kopiere `.env.example` til `.env` for å bruke Claude.
    - En `PORT` som ikke er 3000, ødelegger også portkoblingen og healthchecken.
  - **Retting:**
    - Sett `HOST: 0.0.0.0`, `PORT: "3000"` og `DATA_DIR: /app/data` under `environment:` i compose. Det vinner over `env_file`.
    - Kommenter ut de valgfrie linjene i `.env.example`.
    - Test i `docker.test.js`.
  - Kilde: blind-hunter og edge-case-hunter.
- [x] **R2 (middels) – Brevforslag i personlig tone påstår ting som ikke står i CV-en (NFR-11, FR-33).** Rettet i 1f2c57d. [mock-svar/sett-1.json, brevforslag.personlig]
  - Setning 5 sier «Jeg ble nysgjerrig på API-er da …».
  - Setning 6 sier «… og jeg liker å gjøre tekniske ting enkle å forstå». Det er en påstått egenskap.
  - Setning 4 sier «jeg lærte mye av å samarbeide».
  - Ingenting av dette står i CV-en.
  - Sett 2–5 og eksempelsvaret er sjekket setning for setning, og alt der står i CV-en.
  - **Retting:** skriv setningene om så de bare bygger på CV-en. Den personlige tonen kan komme fra ordvalg og fra «Om meg»-teksten.
  - Kilde: egen sjekk av `mock-svar/` (punkt 4 i oppgaven).
- [x] **R3 (middels) – Ingen test viser at `server.js` lager `DATA_DIR/app.db` med tabellene (NFR-16).** Rettet i 80b90d0. [server.js, test/unit/oppstart.test.js]
  - Alle testene lager sin egen database med `openDb`.
  - **Retting:** et tilfelle i `oppstart.test.js` som starter serveren med en `DATA_DIR` som ikke finnes, og sjekker `brukere`, `sesjoner` og `analyser`.
  - Kilde: verification-gap.
- [x] **R4 (middels) – Ingen test hindrer at `mock-svar/` havner i `.dockerignore`.** Rettet i 0d2fd3e. [test/unit/docker.test.js:41-48]
  - Demomodus i containeren ville da krasje ved oppstart.
  - **Retting:** sjekk at `mock-svar`, `lib`, `public` og `server.js` ikke er ignorert, slik det alt gjøres for `testdata`.
  - Kilde: verification-gap.
- [x] **R5 (middels) – Sidene kan rammes inn i en annen side (clickjacking).** Rettet i c048e8b. [lib/app.js:25]
  - CSP-en er bare `default-src 'self'`.
  - Kontosletting (2-3) kan da lures fram i en usynlig ramme.
  - **Retting:** `frame-ancestors 'none'; base-uri 'none'; form-action 'self'`, med test i `pages.test.js`.
  - Kilde: blind-hunter.
- [x] **R6 (lav) – Klientfeil blir 500 «serverfeil».** Rettet i 38e9002. [lib/app.js:92-105]
  - En ødelagt prosentkoding, for eksempel `/api/analyser/%E0`, gir `err.status` 400 fra Express. Prøvd i Express.
  - Feilhåndteringen svarer likevel 500 og logger det som serverfeil.
  - **Retting:** bruk `err.status` når den er 4xx.
  - Kilde: verification-gap.
- [x] **R7 (lav) – Oppstarten melder «kjører på …» selv om porten er opptatt.** Rettet i a392d8a. [server.js, `app.listen`]
  - Express 5 gir feilen til callbacken, men callbacken sjekker den ikke.
  - **Retting:** ved feil logges én linje med `log.stopp`, og `exitCode` settes til 1.
  - Kilde: edge-case-hunter og blind-hunter.

## Utsatt (ført i issues.md)

- [x] **U1 – Med nøkkel er modusen `claude`, men `aiClient` er `null`, så `analyze()` kaster en feil.** Planlagt i 4-2, se kommentaren i `server.js`. 4-2 må også få en test som viser at ingen kall går ut i demomodus med en ekte klient satt inn. Testen i `meta.test.js` beviser ikke det i dag.
- [x] **U2 – FR-3 og FR-4 synes ikke i appen ennå.** Det finnes ingen rute eller visning av mock-svaret og ingen M11. Kommer i 4-1. Story 1-3 lovet bare `analyze()`.
- [x] **U3 – NFR-17: ingen test bygger appen med `createApp()` og mock-klienten samtidig.** Hører hjemme i 4-1, når en rute bruker klienten.
- [x] **U4 – Ingen håndtering av SIGTERM.** Node er PID 1 i containeren, så `docker compose down` venter 10 sekunder før prosessen blir drept. Data som alt er lagret, går ikke tapt.
- [x] **U5 – Konfigurasjonen valideres ikke** (`PORT=abc` gir NaN). Den er lav, men bør tas sammen med R1.

## Avvist

| Funn | Hvorfor avvist |
|---|---|
| Ubrukte pakker i `package.json` | Stakken i arkitekturen. 1-1 skulle låse alle pakkene. Gruppa har godkjent dem. |
| `package-lock.json` mangler | Den finnes. Den var bare tatt ut av diffen. |
| «Logg ut»-knappen gjør ingenting | Rettet i 2-1 (`public/js/felles`). |
| `/registrer` kan ikke nås fra menyen | `logg-inn.html` lenker dit. |
| En fil eller to mapper med samme nummer i `testdata/`, eller et mock-svar som mangler | Kan ikke skje med repoet slik det er, og testene sjekker settene. |
| `cvText` er ikke tekst | Kallerne sender alltid tekst (3-1 validerer). |
| `brevforslag` mangler i et svar | Alle filene har det, og `mock-svar.test.js` sjekker formatet. |
| Stisegmenter med små bokstaver logges som de er | Analyse-id-er har 22 tegn og blir alltid `:id`. Bare ukjente 404-stier blir logget, og det er lavt. |
| `rute` er `null` i loggen | Ruten er aldri `null`. |
| `headersSent` i feilhåndteringen | Ingen rute strømmer svar. |
| Plassholder for banneret mangler stille | `pages.test.js` sjekker banneret på alle seks sidene. |
| Databasen lukkes ikke ved feil i skjemaet | Prosessen avslutter uansett. |
| `fetch`-spionen tåler ikke `URL`-objekter | Testene sender ikke slike. |
| Feil fra `listen` i testhjelperen | Lavt. Testen feiler på tidsavbrudd i stedet. |
| Midlertidige mapper fra Playwright | Lavt. Operativsystemet rydder `tmp`. |
| Regex for porten i `docker.test.js` | Lavt. Dekkes av R1-testen. |
| `|` i `fasit.md` | Det finnes ingen escapet `|` i fasitene. |
| `.env` leses relativt til arbeidsmappa | Lavt. `WORKDIR /app` i Docker, og README starter fra roten. |
| 404 for sider logges uten feilkode | Lavt og kosmetisk. |
| `eksempel.json` er en kopi av sett 1 | Bevisst (AD-3), og en test holder sitatene like. |

## Mock-svar og NFR-11

Alle seks filene i `mock-svar/` er lest setning for setning mot `cv.txt` i settet: forslagene og brevforslagene i alle tonene.

- Alle forslag ved delvis dekket og manglende krav er råd om hva brukeren kan gjøre. Ingen sier at brukeren har noe de ikke har. Flere sier eksplisitt hva brukeren *ikke* skal skrive, som «Ikke skriv at du har jobbet i butikk».
- Sett 3 nevner ikke truckførerbevis som noe brukeren har, slik FR-33 krever.
- Det eneste avviket er tre setninger i personlig tone i sett 1, se R2.
