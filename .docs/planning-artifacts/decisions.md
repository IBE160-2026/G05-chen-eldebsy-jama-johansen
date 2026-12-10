---
title: "Tekniske beslutninger for v1"
status: godkjent
created: 2026-12-09
grunnlag:
  - briefs/brief-IBE160-2026-09-26/brief.md (rev. 2)
  - briefs/brief-IBE160-2026-09-26/tilbakemelding-product-brief.md
  - architecture/technology.md (faglærers eksempel fra et annet prosjekt)
---

# Tekniske beslutninger for v1

**Gruppe:** G05 (David Chen, Hatem M Eldebsy, Mahad H Jama, Emelie Klingstrøm Johansen)

Dette er gruppas tekniske valg for v1 av AI CV- og søknadsassistenten. Arkitekturdokumentet bygger på dem.
Skal et valg endres, oppdaterer vi denne fila først og noterer endringen nederst.

Felles krav som alle valgene må oppfylle (fra brief rev. 2 og faglærers tilbakemelding):

- Sensor kjører appen med `docker compose up --build`, uten egne kontoer og uten vår nøkkel.
- Appen virker uten API-nøkkel (demomodus med mock-svar), og testene trenger aldri nøkkel eller nett.
- Stakken skal ikke være mer kompleks enn appen trenger. Én rolle (student), én kjerneflyt.
- CV-er er personopplysninger og skal behandles varsomt.

## 1. Språk og rammeverk: Node.js 22 + Express, enkel frontend i HTML/CSS/JavaScript

**Valg:** Backend i Node.js 22 (LTS) med Express. Frontend er statiske HTML-, CSS- og JavaScript-filer som
Express serverer fra samme server. Ingen frontend-rammeverk og ikke noe byggesteg.

**Hvorfor:** Ett språk og én verktøykjede for hele appen. Node trengs uansett for BMAD og Claude Code, så
alle i gruppa har det fra før og trenger ikke installere noe nytt. Alt kjører i én container på én port, så vi slipper CORS og proxy.

| Fordeler | Ulemper |
|---|---|
| Ett språk (JavaScript) i hele appen | Uten rammeverk må vi selv holde orden på DOM-kode og tilstand |
| Ingen byggesteg for frontend, rask oppstart | Mindre ferdige UI-komponenter enn React/shadcn |
| Én container, ingen CORS eller proxy | Express gir lite struktur, så vi må lage mappestrukturen selv |
| Godt dokumentert, og Claude Code kan det godt | |

**Alternativ vi valgte bort:** FastAPI + Next.js fra technology.md. Det gir to språk, to verktøykjeder og
minst to containere. Det er laget for en stor nettbutikk, ikke for én kjerneflyt.

## 2. Database: SQLite (innebygd `node:sqlite`)

**Valg:** SQLite gjennom modulen `node:sqlite` som følger med Node 22. Databasen er én fil under `data/`.

**Hvorfor:** Ingen databaseserver, ingen konto og ingen nettilgang. Den virker likt hos alle i gruppa og hos sensor.
Datamodellen er liten (bruker, CV, annonse, analyse, brevforslag), og brukerne påvirker ikke hverandre.
SQLite er altså mer enn nok.

| Fordeler | Ulemper |
|---|---|
| Ingen ekstra pakke eller tjeneste | `node:sqlite` er fortsatt merket eksperimentell i Node 22 og gir en advarsel ved oppstart |
| Én fil, enkel å slette og nullstille | Ikke laget for mange samtidige skrivinger (ikke et problem i v1) |
| Tester kan bruke en database i minnet (`:memory:`) | Synkront API, så tunge spørringer blokkerer (våre er små) |

**Alternativ vi valgte bort:** Supabase/Postgres. Det krever konto og nett, og sensor får ikke tilgang uten
våre nøkler. Hvis `node:sqlite` skaper problemer, er `better-sqlite3` reserveplanen (krever ny pakke, spør
gruppa først).

## 3. Kjøring: Dockerfile + docker-compose.yml

**Valg:** Én `Dockerfile` (basert på `node:22`-image) og én `docker-compose.yml` med én tjeneste. Sensor kjører
`docker compose up --build` og åpner appen i nettleseren. Databasefila ligger i et navngitt Docker-volum,
så data overlever omstart av containeren.

| Fordeler | Ulemper |
|---|---|
| Lik kjøring hos alle og hos sensor | Sensor må ha Docker installert |
| Én kommando, beskrevet i README | Bygg tar litt tid første gang |
| Volum gjør at data ikke forsvinner ved omstart | Volumet må slettes manuelt for å nullstille (`docker compose down -v`) |

`.env` er valgfri. Uten den starter appen i demomodus. `.env.example` viser hvilke variabler som finnes, uten verdier.

## 4. KI: Claude via Anthropics API, med demomodus

**Valg:**

- Claude fra Anthropic, kalt med den offisielle pakken `@anthropic-ai/sdk`.
- **Modell:** Claude Haiku 5.5 (`claude-haiku-5-5`). Det er Anthropics raskeste og rimeligste modell i dag
  (0,10 USD per million input-tokens og 0,50 USD per million output-tokens, sjekket 2026-12-09). Modellnavnet
  ligger i én konstant og kan overstyres med `ANTHROPIC_MODEL` i `.env`.
- **Nøkkel:** `ANTHROPIC_API_KEY` i `.env`, som aldri committes. Nøkkelen har en beløpsgrense hos Anthropic
  (f.eks. 20 USD).
- **Demomodus:** mangler nøkkelen, bruker appen lagrede mock-svar og viser tydelig at den kjører i demomodus.
- **Én modul for KI-kall:** alle kall går gjennom én modul som kan byttes ut med mock. Promptene ligger som
  egne filer i repoet.
- **Strukturert svar:** gap-analysen ber om JSON med fast skjema (krav, status, begrunnelse, ATS-relevans),
  slik at strukturen kan testes automatisk (suksesskriterium 2 og 3 i briefen).
- **Personvern:** CV-tekst logges aldri. I demomodus sendes ingenting ut.

| Fordeler | Ulemper |
|---|---|
| Lav pris per analyse, rask respons | En mindre modell kan treffe fasiten dårligere enn Sonnet/Opus |
| Beløpsgrense gjør at regningen ikke kan løpe løpsk | CV-tekst sendes til en ekstern tjeneste når nøkkel brukes |
| Mock gjør at sensor og tester klarer seg uten nøkkel | Mock-svarene viser ikke ekte modellkvalitet |

Treffer Haiku 5.5 dårligere enn 80 % på testsett 1–5 (suksesskriterium 1), prøver vi Claude Sonnet 5.5
(`claude-sonnet-5-5`, 2 / 10 USD per million tokens) ved å endre `ANTHROPIC_MODEL`.

**Alternativ vi valgte bort:** OpenRouter (fra technology.md). Det er et mellomledd til mange modeller, men
vi trenger bare én leverandør. Briefen har allerede valgt Claude.

## 5. Tester: `node:test` + Playwright, kjørt i GitHub Actions

**Valg:**

- `node:test` (innebygd i Node) for logikk og API: filopplasting, innlogging, tilgang, sletting, kryptering
  og strukturen på KI-svarene (med mock).
- Playwright for nettlesertester av kjerneflyten i demomodus.
- GitHub Actions kjører `npm test` (og Playwright) på hver push. Ingen nøkkel i CI.

| Fordeler | Ulemper |
|---|---|
| `node:test` trenger ingen pakke | Færre hjelpefunksjoner enn Jest/Vitest |
| Playwright tester hele flyten slik sensor ser den | Playwright laster ned nettlesere, så CI tar lengre tid |
| CI viser at testene er grønne uten nøkkel | |

Måling av suksesskriterium 1 (treff mot fasit med ekte modell) er et eget skript som kjøres manuelt med nøkkel.
Det er ikke en del av testpakken.

## 6. Sikkerhet

**Valg:**

- **Passord** hashes med `scrypt` fra `node:crypto` (innebygd) og et tilfeldig salt per bruker.
- **Sesjon** i en `HttpOnly`-cookie med `SameSite=Lax`. Sesjonene lagres i SQLite.
- **Kryptering i ro:** CV-tekst og resultater krypteres med AES-256-GCM (`node:crypto`) før de lagres. Nøkkelen
  kommer fra `ENCRYPTION_KEY` i `.env`. I demomodus uten `.env` lager appen en lokal nøkkel i `data/`, som
  aldri committes.
- **Tilgang:** alle ruter for opplasting og resultater krever innlogging, og spørringer filtreres alltid på
  innlogget bruker.
- **Sletting:** brukeren kan slette alle egne dokumenter og resultater.
- **Opplasting:** bare PDF og TXT, med en grense for filstørrelse. CV-tekst logges ikke.

Dette avgjør det åpne spørsmålet i briefen om kryptering i ro: v1 krypterer.

| Fordeler | Ulemper |
|---|---|
| Alt bygger på `node:crypto`, ingen ekstra pakker | Egen sesjonskode må skrives og testes nøye |
| Kryptering i ro oppfyller anbefalingen i oppgaveteksten | Mister vi nøkkelen, kan ikke dataene leses igjen |
| HttpOnly-cookie kan ikke leses av JavaScript i nettleseren | |

## 7. Testbruker for sensor

**Valg:** Ved oppstart lager appen en demokonto hvis den ikke finnes. Brukernavn og passord står i README.
Kontoen er bare til demo og inneholder bare fiktive data.

| Fordeler | Ulemper |
|---|---|
| Sensor kommer rett inn uten å registrere seg | Passordet er offentlig, så kontoen må aldri brukes til ekte data |
| Playwright-testene kan bruke samme konto | |

## Hva vi tok med fra technology.md og hva vi valgte bort

technology.md beskriver en stor nettbutikk med mange tjenester. Vi tar med prinsippene og dropper infrastrukturen.

**Tatt med:**

| Fra technology.md | Hvordan vi bruker det |
|---|---|
| Zero-config og mock-fallback | Demomodus med mock-svar når nøkkelen mangler |
| `.env.example` og hemmeligheter bare i `.env` | Samme oppsett, med færre variabler |
| Docker Compose for lokal kjøring | Én tjeneste i stedet for mange |
| Seeding av demokonto ved oppstart | Testbruker for sensor |
| Lokal innlogging med hashet passord | `scrypt` i stedet for bcrypt (innebygd, ingen pakke) |
| Rate limiting på auth- og KI-ruter | Kan legges til i arkitekturen hvis det trengs. Ikke et eget valg her |
| Playwright for e2e-tester | Samme verktøy |

**Valgt bort:**

| Fra technology.md | Hvorfor vi dropper det |
|---|---|
| FastAPI + Next.js (to språk, to containere) | For stort for én kjerneflyt. Node + Express dekker alt |
| Caddy (proxy, HTTPS) | Én container på én port trenger ingen proxy. Appen kjøres lokalt |
| Redis (cache) | Ingenting å cache i v1. Én bruker om gangen |
| Postgres / Supabase (database og lagring) | Krever server eller konto og nett. SQLite holder |
| Supabase Storage | Vi lagrer bare tekst fra CV-en, ikke filer, så det trengs ikke |
| OpenRouter | Mellomledd vi ikke trenger. Vi bruker Anthropic direkte |
| Railway, Cloudflare, backup og watchdog | Ingen produksjonsdrift i v1. Sensor kjører lokalt |
| Stripe, Vipps, Resend, Fiken | Betaling og e-post er utenfor omfanget |
| JWT og capability-tokens, feature flags, pluginsystem | Én app og én rolle. En sesjonscookie er nok |
| Tailwind, shadcn, TanStack, TipTap m.m. | Ingen byggesteg. Enkel CSS holder for v1 |

## Pakker vi forventer å trenge

Bare dette er planlagt. Nye pakker legges til først etter at gruppa har sagt ja.

- `express`: webserver.
- `@anthropic-ai/sdk`: KI-kall.
- `pdfjs-dist` 6.5.438: tekst ut av PDF (valgt i arkitekturen AD-11, ja fra gruppa 2026-12-10).
- `multer` 2.5.0: filopplasting (valgt i arkitekturen AD-11, ja fra gruppa 2026-12-10). Ikke 2.0.x, som har kjente sårbarheter.
- `@playwright/test` (bare for utvikling).
- `@axe-core/playwright` (bare for utvikling): WCAG-sjekk i Playwright (NFR-21, ja fra gruppa 2026-12-10).

Versjonene låses eksakt i `package.json`, og `npm audit` kjøres etter installasjonen.

Alt annet (database, kryptering, passord, tester) er innebygd i Node 22.

## Godkjent av

| Navn | Dato |
|---|---|
| Mahad Jama | 2026-12-09 |
| David Chen | 2026-12-10 |

## Endringer

| Dato | Endring | Avgjort av |
|---|---|---|
| 2026-12-10 | Pakkelista: `pdfjs-dist`, `multer` 2.5.0 og `@axe-core/playwright` lagt til (OQ-3 og OQ-4 i PRD-en, OQ-B i arkitekturen) | Mahad Jama og David Chen |
