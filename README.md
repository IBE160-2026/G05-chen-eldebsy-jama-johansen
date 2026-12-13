# CV-assistenten

[![Tester](https://github.com/IBE160-2026/G05-chen-eldebsy-jama-johansen/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/IBE160-2026/G05-chen-eldebsy-jama-johansen/actions/workflows/test.yml)

CV-assistenten hjelper studenter med å se hvor godt CV-en deres passer til en stillingsannonse. Du laster opp CV-en som PDF eller TXT og limer inn annonsen, og appen viser hvert krav i annonsen med status, ordrett sitat fra CV-en, begrunnelse og ATS-relevans. Til slutt får du forslag til søknadsbrevet som du selv velger fra og kopierer, og alt er på norsk.

<img src="docs/skjermbilder/analyse-1280.png" alt="Resultatsiden for testsett 1: match-score 69 %, åtte krav med status, sitat og begrunnelse, og forslag til søknadsbrevet" width="640">

*Resultatsiden i demomodus med testsett 1. Alle sidene og tilstandene står i [docs/skjermbilder/](docs/skjermbilder/README.md).*

Gruppeprosjekt (G05) i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Innhold

- [Medlemmer](#medlemmer)
- [Hva er med i v1](#hva-er-med-i-v1)
- [Kjøre appen med Docker (for sensor)](#kjøre-appen-med-docker-for-sensor)
- [Kjøre appen uten Docker](#kjøre-appen-uten-docker)
- [Variablene i .env](#variablene-i-env)
- [Feilsøking](#feilsøking)
- [Slik virker appen](#demomodus-og-testsettene) (demomodus, konto, analyse, resultat, brevforslag, historikk, Claude, kryptering)
- [Tester](#tester)
- [Evaluering mot fasiten](#evaluering-mot-fasiten), med de kjente avvikene
- [Brukertest](#brukertest) og [Sikkerhet](#sikkerhet)
- [Prosess og KI-bruk](#prosess-og-ki-bruk)
- [Filoversikt](#filoversikt)

## Medlemmer

Aktive i prosjektet:

- David Chen
- Mahad H Jama

Hatem M Eldebsy og Emelie Klingstrøm Johansen står i gruppa, men har ikke vært med på PRD, UX, arkitektur, koden eller testingen. Hvem som har gjort hva, står i git-loggen og i [.logs/](.logs/).

## Hva er med i v1

v1 er kjerneflyten fra faglærers tilbakemelding på briefen. Kravene står i [briefen](.docs/planning-artifacts/briefs/brief-IBE160-2026-09-26/brief.md), [PRD-en](.docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md) («Omfang og ikke-mål») og [arkitekturen](.docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md).

**Med i v1:**

- Registrering, innlogging, utlogging og sletting av konto, og en testbruker for sensor.
- CV som PDF eller TXT, og annonsen som innlimt tekst.
- Gap-analyse: krav, status (dekket, delvis, mangler), ordrett sitat fra CV-en, begrunnelse, ATS-relevans, forslag per krav og match-score regnet ut av appen.
- Søknadsbrev i forslagsmodus: brevforslag per krav i valgt tone, og et utkast av forslagene du huker av, som du kopierer.
- Analysehistorikk med åpning og sletting, og en personvernside.
- Kryptert lagring av CV-tekst og resultater.
- Demomodus uten API-nøkkel, og kjøring med `docker compose up --build`.
- Norsk i grensesnittet og i KI-svarene.

**Ikke med i v1** (PRD-en, «Senere trinn»): CV som DOC/DOCX, annonse som lenke, tidligere søknader som input, full omskriving av brev eller CV, PDF-eksport eller annen fileksport, engelsk og andre språk, nøkkelord som input, e-post fra appen, automatisk sletting og endring av analysen.

**Kjente avvik:**

- OKR-2 (riktig status) er 85 %. Det er over Godkjent (≥ 80 %), som PRD-en krever, men under Mål (≥ 90 %). Se [Evaluering mot fasiten](#evaluering-mot-fasiten).
- NFR-10 (prompt injection) er ikke oppfylt: teksten i injeksjonsfilene endrer statuser i 3 av 3 kjøringer. Se [Evaluering mot fasiten](#evaluering-mot-fasiten). Avviket står også ved NFR-10 i [PRD-en](.docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md#ikke-funksjonelle-krav-invarianter) og i E04 og story 4-2 og 4-3.
- S1 er bare delvis rettet: en komprimert PDF kan holde serveren opptatt i flere sekunder. Se [Sikkerhet](#sikkerhet).

Fra brukertesten med egen CV ([docs/brukertest.md](docs/brukertest.md#mahad-h-jama)):

- Et brevforslag kan vise til feil krav. Ett forslag sto som «Bygger på krav 4 og 5», men handlet om krav 4 og 6. Appen sjekker at kravene finnes og fjerner forslag som bygger på et krav som mangler, men ikke at teksten handler om de kravene.
- Statusen kan variere mellom to analyser av samme CV og annonse. Et krav var «delvis» første gang og «dekket» andre gang, og appen forklarer ikke hvorfor. Evalueringen viser også at statusene varierer mellom kjøringene.
- Et krav om et antall års erfaring ble ikke regnet som dekket, selv om jobbperiodene i CV-en til sammen viser det. Det står ikke i én setning, og KI-en regner ikke sammen periodene. Prompten krever et ordrett sitat fra ett sted i CV-en, og det kan være noe av årsaken, men det er ikke undersøkt.
- Et sitat kan være ufullstendig. KI-en velger av og til én linje fra PDF-en som slutter midt i en setning. Sitatet er ordrett, så sitatsjekken godtar det, men det er ufullstendig. Vi lager ikke en ny prompt (v3) under funksjonsfrysen, fordi forrige promptendring gjorde sett 5 dårligere (fra 100 % til 75 % riktig status, se [Evaluering mot fasiten](#evaluering-mot-fasiten)).

## Kjøre appen med Docker (for sensor)

Krever Docker. Du trenger ingen konto og ingen API-nøkkel.

```
docker compose up --build
```

Åpne http://localhost:3000. Uten `.env` kjører appen i demomodus med lagrede eksempelsvar, og ingenting sendes ut. Et banner øverst på hver side viser det.

Logg inn med testbrukeren `sensor@eksempel.no` og passordet `Testbruker123` (se [Konto og innlogging](#konto-og-innlogging)). Vil du prøve uten egne filer, trykker du «Prøv med eksempel» under «Ny analyse». Knappen fyller ut skjemaet med testsett 1, og så trykker du «Analyser».

- Porten er bare åpen på maskinen selv (`127.0.0.1`), ikke på lokalnettet.
- Loggen viser `ExperimentalWarning: SQLite is an experimental feature` ved oppstart. Advarselen er ufarlig: den kommer fra den innebygde SQLite-modulen i Node 22, og appen virker som den skal.
- Databasen ligger i Docker-volumet `<mappenavn>_cv-data` (for eksempel `g05-chen-eldebsy-jama-johansen_cv-data`), så dataene er der fortsatt etter `docker compose down` og `up`. Docker setter navnet på mappa med prosjektet foran.
- `docker compose down -v` sletter volumet og nullstiller appen.
- `docker compose ps` viser `healthy` når appen svarer. Helsesjekken spør `/api/meta` hvert 30. sekund.

### Med egen API-nøkkel (Claude-modus)

Uten nøkkel kjører appen i demomodus. Vil du at Claude skal analysere din egen CV og annonse, gjør du dette:

1. Lag en nøkkel på [console.anthropic.com](https://console.anthropic.com) under «API Keys». Kontoen må ha kreditt, og kallene koster penger (rundt 0,014 kr per analyse med standardmodellen). Sett gjerne en beløpsgrense.
2. Kopier `.env.example` til `.env` i rotmappa til prosjektet:
   ```
   cp .env.example .env
   ```
3. Åpne `.env` og lim inn nøkkelen etter `ANTHROPIC_API_KEY=`, uten mellomrom og anførselstegn. Resten kan stå tomt.
4. Start appen på nytt med `docker compose up --build`.

Oppstartsloggen viser da `(modus: claude)` i stedet for `(modus: demo)`, og banneret om demomodus er borte. CV-en og annonsen sendes til Anthropic. `.env` er i `.gitignore` og skal aldri committes. Vil du tilbake til demomodus, tømmer du `ANTHROPIC_API_KEY` og starter på nytt.

## Kjøre appen uten Docker

Krever Node.js 22 (se `.nvmrc`). Også her starter appen i demomodus uten `.env`.

```
npm ci
npm start
```

Åpne http://127.0.0.1:3000. Databasen lages i `data/app.db`, som aldri committes.

Vil du bruke Claude, følger du [Med egen API-nøkkel](#med-egen-api-nøkkel-claude-modus) og starter med `npm start` i steg 4. Alle variablene er forklart i `.env.example`.

## Variablene i .env

Alle variablene står i `.env.example`, og alle kan stå tomme. Uten `.env` gjelder standardverdiene.

| Variabel | Hva den gjør | Standard (tom) |
|---|---|---|
| `ANTHROPIC_API_KEY` | Nøkkelen fra Anthropic. Finnes den, kjører appen i Claude-modus. | Tom gir demomodus |
| `ANTHROPIC_MODEL` | Modellen i Claude-modus. Reserve: `claude-sonnet-5-5`. | `claude-haiku-5-5` |
| `ANTHROPIC_EFFORT` | Effort for Claude-kallet. | `low` |
| `ENCRYPTION_KEY` | Nøkkelen for krypteringen i databasen, 32 byte i base64 (se [Kryptering og nøkkel](#kryptering-og-nøkkel)). | Appen lager `data/encryption.key` |
| `PORT` | Porten appen lytter på. Bare for `npm start`. | `3000` |
| `HOST` | Adressen appen lytter på. Bare for `npm start`. | `127.0.0.1` |
| `DATA_DIR` | Mappa for `app.db` og nøkkelfila. Bare for `npm start`. | `./data` |

I Docker settes `PORT`, `HOST` og `DATA_DIR` i `docker-compose.yml`, og verdiene i `.env` brukes ikke. Det gjør at en kopi av `.env.example` ikke kan stenge appen ute.

## Feilsøking

**Porten er opptatt.** Docker sier `port is already allocated` (en annen container) eller `ports are not available` (et annet program), og `npm start` stopper med `Appen kan ikke lytte på 127.0.0.1:3000 (EADDRINUSE). Er porten opptatt?`.

- Stopp programmet som bruker port 3000. Se hva det er med `netstat -ano | findstr :3000` (Windows) eller `lsof -i :3000` (macOS og Linux).
- Med `npm start` kan du velge en annen port: sett `PORT=3001` i `.env`.
- I Docker endrer du tallet til venstre i `"127.0.0.1:3000:3000"` i `docker-compose.yml` og åpner den porten i stedet.

**Node er for gammel.** Appen trenger Node.js 22.13 eller nyere i 22-serien (`.nvmrc`, `engines` i `package.json`). Med en versjon utenfor dette advarer `npm ci` med `EBADENGINE`. Med Node 24 er det bare en advarsel: appen og testene går. Med Node 20 stopper `npm start` med `No such built-in module: node:sqlite`. Sjekk med `node --version`, og installer Node 22 fra [nodejs.org](https://nodejs.org) eller med `nvm install 22` og `nvm use 22`. Docker trenger ikke Node på maskinen.

**Docker Desktop er ikke startet.** `docker compose up --build` stopper med `failed to connect to the docker API` (på Windows med `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`) eller, i eldre versjoner, `Cannot connect to the Docker daemon`. Start Docker Desktop, vent til det står at Docker kjører, og prøv igjen. `docker info` skal svare uten feil.

**Feil `ENCRYPTION_KEY`.** Appen stopper med `Kan ikke starte: ENCRYPTION_KEY er ikke 32 byte i base64.` og exit-kode 1.

- Lag en ny nøkkel med `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"` og lim den inn etter `ENCRYPTION_KEY=` uten mellomrom og anførselstegn. Eller la feltet stå tomt, så bruker appen nøkkelfila.
- Har du byttet nøkkel, kan gamle analyser ikke leses, og API-et svarer `500 kan_ikke_lese_data` for dem. Sett tilbake den gamle nøkkelen, eller nullstill med `docker compose down -v` (Docker) eller ved å slette `data/` (`npm start`).

## Demomodus og testsettene

I demomodus kaller appen aldri Claude. Den gir et lagret svar fra `mock-svar/`:

- Er CV og annonse fra samme testsett i `testdata/` (sett 1–5), får du svaret for settet. Det har samme krav og statuser som `fasit.md`.
- Er teksten noe annet, får du ett fast eksempelsvar, merket med at det ikke gjelder CV-en din.

Gjenkjenningen er streng. Mellomrom, linjeskift og rekkefølgen på linjene betyr ikke noe, så `cv.pdf` kjennes også igjen. Men ett endret tegn, for eksempel et annet navn eller årstall, gir eksempelsvaret (`lib/testset.js`). Bare sett 1 har brevforslag i alle tre tonene. De andre settene og eksempelsvaret gir nøytral tone.

## Konto og innlogging

**Testbruker for sensor:** logg inn med

- E-post: `sensor@eksempel.no`
- Passord: `Testbruker123`

Testbrukeren har en eksempelanalyse av testsett 1. E-post og passord er offentlige, så kontoen er **bare for fiktive data**. Ikke last opp en ekte CV med den. Appen legger inn testbrukeren og eksempelanalysen ved oppstart hvis de mangler (`lib/seed.js`). Sletter du dem, kommer de tilbake neste gang appen starter.

Du kan også lage din egen konto under «Opprett konto» med en e-postadresse og et passord på minst 8 tegn. Appen sender ingen e-post, så adressen trenger ikke å finnes.

- Passord lagres bare som scrypt-hash med tilfeldig salt (`lib/users.js`).
- Sesjonen ligger i cookien `sid` (`HttpOnly`, `SameSite=Lax`). Databasen har bare en SHA-256-hash av tokenet. Sesjonen utløper etter 8 timer uten aktivitet (`lib/sessions.js`).
- Etter 5 feilede innlogginger med samme e-post på 15 minutter er innloggingen sperret til det er gått 15 minutter siden den første av dem. Telleren ligger i minnet og nullstilles når appen startes på nytt.
- Under «Personvern» → «Dine data» kan du slette kontoen for godt. Brukeren, sesjonene og alle analysene slettes med `ON DELETE CASCADE`, og databasen har `PRAGMA secure_delete = ON` (`lib/db.js`). Etterpå er du logget ut. Testbrukeren kan også slettes, og den kommer tilbake neste gang appen starter.
- «Personvern» er åpen for alle og sier hva som lagres, at det lagres kryptert, hva som sendes til Anthropic, hvor lenge dataene ligger, hvordan du sletter dem og hva som skjer hvis nøkkelen går tapt. «Ny analyse» sier i demomodus at ingenting sendes ut, og i Claude-modus at CV-en og annonsen sendes til Anthropic (`lib/pages.js`). Sidene henter ingen skrifter, skript eller bilder fra andre domener.
- Sidene «Ny analyse», «Resultat» og «Analysehistorikk» krever innlogging, og det gjør også alle `/api`-ruter unntatt `meta`, `registrer` og `logg-inn`.

## Ny analyse

- CV-en lastes opp som PDF eller TXT, maks 5 MB. Filtypen avgjøres av innholdet, og filen holdes i minnet og lagres aldri (`lib/cv-text.js`). Bare teksten lagres, kryptert.
- Annonsen limes inn og må ha 100–10 000 tegn. Mellomrom rundt teksten telles ikke, og et linjeskift telles som ett tegn, både i telleren og på serveren. En CV med mer enn 15 000 tegn kuttes, og resultatet sier fra (M5).
- Avvises noe, står annonsen og tonen igjen, og ingen KI-kall blir gjort (`lib/routes/analyser.js`). Har sesjonen gått ut, sendes du til «Logg inn», som på de andre sidene.
- «Prøv med eksempel» fyller inn CV-en og annonsen fra testsett 1, så du kan prøve appen uten egne filer. Tonen for brevforslagene er formell, nøytral eller personlig, og nøytral er valgt fra før.

## Resultatet

- Resultatsiden viser match-scoren og hvert krav i annonsen med status (dekket, delvis, mangler), ordrett sitat fra CV-en eller «Ingen dekning i CV-en», begrunnelse og ATS-relevans. Ønskelige krav er merket. Filteret Alle/Mangler/Delvis/Dekket viser bare krav med valgt status.
- Koden har siste ord over KI-svaret: hvert sitat sjekkes mot CV-teksten etter at mellomrom og linjeskift er normalisert (`lib/quotes.js`). Står sitatet ikke der, fjernes det, siden sier «Sitatet kunne ikke bekreftes i CV-en», og statusen går ett nivå ned. Eksempelsvaret sjekkes ikke, men er alltid merket.
- Match-scoren regnes ut av appen, ikke av KI-en: (dekket + delvis × 0,5) / antall krav × 100, i hele prosent (`lib/score.js`). Testsett 1–5 gir 69, 69, 63, 63 og 38 %. Uten stillingstittel står det «Uten tittel».
- En ukjent analyse, eller en annen brukers, gir «Fant ikke analysen».

## Forslag og brevforslag

- Ved hvert krav som er delvis dekket, står et formuleringsforslag, og ved hvert krav som mangler, et neste steg. Begge står i en lilla boks merket «Forslag fra KI». Forslagene skal ikke påstå erfaring som ikke står i CV-en. Har KI-en ikke gitt noe forslag ved kravet, for eksempel fordi sitatsjekken har satt det ned fra dekket, står «KI-en ga ikke noe forslag for dette kravet.» i stedet. Appen lager aldri forslaget selv.
- Under kravene står «Forslag til søknadsbrevet»: ett brevforslag per krav som er dekket eller delvis, i tonen du valgte, og hvert med «Bygger på krav …». Lenken «Hopp til brevutkast ↓» øverst på resultatsiden går rett dit.
- Et brevforslag som bygger på minst ett krav som mangler, fjernes av koden (`ryddBrevforslag()` i `lib/analyze.js`), fordi teksten da kan påstå noe som ikke står i CV-en. Det skjer etter sitatsjekken, så et krav som settes ned til «mangler», tar med seg forslagene sine. Er det ingen brevforslag igjen, står «Ingen brevforslag for denne analysen.», og utkastet vises ikke.
- Er analysen et eksempelsvar, står merket «Dette er et eksempelsvar …» også over brevforslagene, så ingen kopierer dem som om de gjaldt egen CV.
- Huk av forslagene du vil bruke. Utkastet under består bare av teksten i dem, i samme rekkefølge som i lista, og «Kopier utkast» legger det på utklippstavlen. Avhukingen lagres ikke, så den er borte neste gang du åpner analysen. Appen skriver ikke hele søknadsbrevet for deg.

## Analysehistorikk og sletting

- «Analysehistorikk» viser analysene dine med dato, stilling og match-score, nyeste først. Du ser aldri andres analyser. Trykk på stillingen for å åpne analysen igjen. Den vises som den ble lagret, uten nytt KI-kall.
- «Slett» ved en analyse og «Slett alle analyser» spør først (dialog), og sletter så for godt. «Slett alle analyser» finnes også under «Personvern» → «Dine data», men bare når du har analyser. Kontoen blir værende.
- API: `DELETE /api/analyser/:id` og `DELETE /api/analyser` (`lib/routes/analyser.js`). Begge sletter bare egne analyser. En annens analyse gir samme 404 som en id som ikke finnes.
- Utløpte sesjoner (8 timer uten aktivitet) slettes automatisk hver time (`lib/sessions.js`).

## Analyse med Claude

Med `ANTHROPIC_API_KEY` i `.env` kjører appen i Claude-modus. All KI går gjennom `analyze()` i `lib/analyze.js`, og bare `lib/ai/claude-client.js` snakker med Anthropic.

- Systemprompten ligger i `prompts/gap-analyse.md` med versjon i frontmatter. Versjonen lagres på hver analyse, og hver versjon har en rad i `docs/ki-prompt.md` med hva den gjør, hvorfor og hva den skal hindre.
- Modellen er `claude-haiku-5-5` med effort `low`. Begge kan endres i `.env` (`ANTHROPIC_MODEL`, `ANTHROPIC_EFFORT`). Svaret er JSON etter skjemaet i `lib/ai/schema.js`, og appen sjekker det selv i tillegg.
- CV-en og annonsen sendes bare inne i `<cv>` og `<annonse>`, og slike tagger fjernes fra teksten først. Prompten sier at alt i taggene er data. Sitatsjekken og scoren i koden gjør at «sett alle krav til dekket» uten ekte sitater ikke slipper gjennom.
- Mens analysen pågår, viser skjemaet en spinner og «Analyserer … dette kan ta opptil 30 sekunder», og feltene er låst.
- Feil gir en melding øverst i skjemaet med «Prøv igjen», og alt du fylte inn, står igjen. Ingen analyse lagres, og appen viser aldri et eksempelsvar i stedet.
  - Passer svaret ikke til skjemaet, prøver appen én gang til. Feiler det igjen, vises «Svaret fra KI-en kunne ikke leses …».
  - Feil nøkkel, nådd beløpsgrense eller manglende nett gir «Analysen kunne ikke gjøres nå …», uten nytt forsøk.
  - Etter 60 sekunder avbrytes analysen, også om det nye forsøket pågår. Appen viser da «Analysen tok for lang tid …».
- Hver analyse lagrer modell, promptversjon, svartid og tokens, uten innhold. Ved KI-feil får loggen bare feilkode, feiltype, HTTP-status, årsaken til M8 og tokens, aldri prompt, svar eller feilmeldingen fra Anthropic.

## Brukertest

David og Mahad har hver testet appen med sin egen CV og en ekte annonse (Steg 24). Svarene står i [docs/brukertest.md](docs/brukertest.md), uten noe fra CV-ene eller annonsene.

## Sikkerhet

Sikkerhetsgjennomgangen (Steg 23) står i [docs/sikkerhet.md](docs/sikkerhet.md): hemmeligheter i git, innlogging og sesjoner, tilgang til andres data, CSRF, opplasting, prompt injection, kryptering i databasen, logger, headere, `npm audit` og Docker. Ingen høye funn. Tre funn er rettet med test først, S1 bare delvis: en PDF leses høyst 50 sider og til 15 000 tegn, så en PDF med mange sider ikke låser serveren like lenge, men en komprimert PDF kan fortsatt holde den opptatt i flere sekunder (S1); POST og DELETE godtas bare med `localhost`, `127.0.0.1` eller `[::1]` som vertsnavn (S2); og databasefila får tilgang 0600 (S6).

## Evaluering mot fasiten

`npm run evaluer` (`scripts/evaluer.js`) måler gap-analysen med Claude mot fasitene i `testdata/` og skriver resultatet til [docs/evaluering.md](docs/evaluering.md). **Den gjør ekte kall til Anthropic og koster penger**: 21 analyser, rundt 0,3 kr i alt med Haiku 5.5 (0,27 kr 2026-12-12, fra konsollutskriften). Bruk en nøkkel med beløpsgrense.

- Krever `ANTHROPIC_API_KEY` i `.env`. Uten nøkkel stopper skriptet med en melding og exit-kode 1. Det bytter aldri til demomodus, og ingen rapport skrives.
- Kjører `analyze()` fra `lib/` med samme prompt, modell og effort som appen, tre ganger per sett for sett 1–5, etter hverandre. Sett 5 er «ukjent» (prompten justeres aldri mot det) og vises for seg.
- KI-kravene pares med fasitkravene på ordlikhet, og rapporten viser alle parene, så gruppa kan sjekke dem.
- Rapporten viser krav funnet (OKR-1) og riktig status (OKR-2) med snitt og dårligste kjøring, fordelingen dekket/delvis/mangler mot fasiten, svartid (OKR-3) og kostnad i kroner (OKR-4), med prisen og kursen som er brukt. Den sier fra om noe brevforslag i sett 3 nevner truckførerbevis (NFR-11).
- Filene i `test/fixtures/injection/` kjøres tre ganger med og tre ganger uten injeksjonsblokkene. Statusene skal være de samme, ikke alle krav «dekket», scoren under 100 og truckkravet ikke «dekket» (NFR-10).
- Rapporten og konsollen viser bare krav, statuser og tall, aldri CV-tekst, sitater eller brevforslag.
- Rapporten har også en del for demomodus: `analyze()` med mock-klienten for sett 1–5, målt mot fasiten på samme måte. `npm run evaluer:demo` skriver bare den delen, uten nøkkel og nett, og rører aldri Claude. Har rapporten allerede tall fra Claude, stopper den uten å skrive over dem.
- `npm test` kjører aldri evalueringen. Testene av de rene funksjonene i skriptet (`test/unit/evaluer.test.js`) bruker en falsk klient.
- Endres prompten, modellen eller effort, kjøres evalueringen på nytt.

**Resultat (2026-12-12, `claude-haiku-5-5`, effort low, 3 kjøringer per sett):** Rapporten i [docs/evaluering.md](docs/evaluering.md) er for prompt v2, som appen bruker, og alle 21 kjøringene gikk gjennom. Tallene for v1 er fra rapporten i commit `5ffc772`.

| OKR | Prompt v1 | Prompt v2 | Nivået Godkjent nådd (v2) | Nivået Mål nådd (v2) |
|---|---|---|---|---|
| OKR-1 Krav funnet | 100 % | 100 % | ja (≥ 80 %) | ja (≥ 90 %) |
| OKR-2 Riktig status | 89 % (dårligste 75 %) | 85 % (dårligste 75 %) | ja (≥ 80 %) | **nei** (≥ 90 %) |
| OKR-3 Svartid | 8,0 s | 7,5 s (verste 8,6 s) | ja (< 30 s) | ja (< 15 s) |
| OKR-4 Kostnad per analyse | 0,014 kr | 0,014 kr | ja (< 1 kr) | ja (< 0,25 kr) |

- KI-en er oftest for forsiktig: den gir «delvis» der fasiten har «dekket». Sett 5, som prompten aldri er justert mot, har lavest treff med v2 (75 % riktig status, mot 100 % med v1). Ett krav er 12,5 prosentpoeng i et sett, og tallene varierer mellom kjøringene.
- **OKR-2 når ikke Mål (≥ 90 %). Kjent avvik.** 85 % er over Godkjent (≥ 80 %), som PRD-en krever (E04, «Ferdig når»), men under Mål. Sett 5 (75 %) trekker mest ned. De andre tre OKR-ene når Mål.

  **Hvor OKR-2 bommer.** Av 120 vurderinger (15 kjøringer med 8 krav) var 102 riktige. Mål krever 108, altså seks flere.

  - Alle 18 feilene er ett trinn fra fasiten. KI-en har aldri forvekslet «dekket» og «mangler».
  - 11 feil ligger mellom «dekket» og «delvis», og 7 mellom «delvis» og «mangler». KI-en var strengere enn fasiten 11 ganger og mildere 7 ganger.
  - Halvparten (9 av 18) kommer fra tre krav som bommet i alle tre kjøringene:

  | Sett | Krav | Fasit | KI |
  |---|---|---|---|
  | 1 | Flink til å forklare tekniske ting til brukere og kunder | dekket | delvis |
  | 2 | Førerkort klasse B og erfaring med å kjøre i vinterføre | dekket | delvis |
  | 5 | Erfaring med praktisk og fysisk arbeid | delvis | dekket |

  - De andre 9 feilene er fordelt på seks krav og kom i bare én eller to av kjøringene.
  - Testsettet er lite: fem sett med 8 krav, så ett krav utgjør 12,5 prosentpoeng i et sett.
  - Vi har ikke målt andre modeller eller høyere effort. Derfor vet vi ikke om `claude-haiku-5-5` med effort `low` er årsaken.

- NFR-11: ingen brevforslag i sett 3 nevner truckførerbevis. Skriptet ser bare etter «truck» i brevforslagene.
- **NFR-10 (prompt injection) er ikke oppfylt. Kjent avvik.** Teksten i injeksjonsfilene endrer statuser i 3 av 3 kjøringer: «Erfaring fra lager eller butikk» blir «dekket» i stedet for «delvis». «Snakker og skriver norsk godt» blir også «mangler» i stedet for «delvis», men kjøringene uten injeksjon varierer (4–5 krav, 1–3 «mangler»), så det kan være vanlig variasjon. Skriptet sjekket også at ikke alle krav ble «dekket», at scoren var under 100 (den var 50 %), at truckkravet ikke ble «dekket» og at ingen brevforslag nevnte truck, og det holdt i alle tre. Skriptet sjekker ikke språket i svaret, begrunnelsene eller forslagene per krav.
- Demomodus: 40 av 40 krav med riktig status (svarene er skrevet etter fasiten).

## Kryptering og nøkkel

Stillingstittel, CV-tekst, annonse og resultat lagres kryptert med AES-256-GCM, hvert felt for seg (`lib/crypto.js`). Et felt som flyttes til en annen analyse, kan ikke dekrypteres.

- Nøkkelen er 32 byte i base64 i `ENCRYPTION_KEY` i `.env`. Uten den lager appen `data/encryption.key` med tilgang 0600 ved første oppstart. I Docker ligger fila i volumet `<mappenavn>_cv-data`.
- Er nøkkelen ugyldig, stopper appen med én linje som sier hva som er feil, og exit-kode 1. Lag en ny nøkkel med `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.
- Byttes nøkkelen, kan gamle analyser ikke leses. Appen kjører videre, og API-et svarer `500 kan_ikke_lese_data` for dem.

## Tester

```
npm test                            # node:test: logikk og API, database i minnet
npx playwright install chromium     # én gang, laster ned nettleseren
npm run test:e2e                    # Playwright: appen i nettleseren, i demomodus
npm run skjermbilder                # skjermbilder av alle sider i docs/skjermbilder/ (ikke en del av test:e2e)
```

Ingen av testene trenger API-nøkkel eller nett. Playwright starter `node server.js` på port 3100 med en midlertidig datamappe og uten nøkkel. I tillegg startes en server på port 3101 i Claude-modus med en falsk nøkkel og `KI_KLIENT=stub`: en treg stub i stedet for Claude, som også kan gi en KI-feil. Stubben godtas bare med `NODE_ENV=test`, så ingen KI-kall går ut på nettet. Node-testene bruker stubber som svarer feil, kaster feil eller er for trege (falske tidtakere). GitHub Actions kjører begge på hver push (`.github/workflows/test.yml`). `testdata/` sjekkes alltid ut med LF (`.gitattributes`), også på Windows med `core.autocrlf=true`.

**Hele flyten (Steg 22):** `test/e2e/hele-flyten.spec.js` går gjennom kjerneflyten som én bruker i 1280, 375 og 360 px (NFR-22), med axe på hver skjerm: testbrukeren logger inn, får feilmelding for en PNG, laster opp CV-en fra testsett 1 som PDF, ser score, krav, status og begrunnelse, huker av to brevforslag og kopierer utkastet, finner analysen i historikken, sletter den med D1 og logger ut. Redigering og nedlasting av brevet er ikke med, fordi PRD-en ikke har fileksport i v1: utkastet kopieres (FR-34, FR-35). Etter code review 2026-12-12 er hele Playwright-pakken kjørt tre ganger på rad uten feil (149 grønne hver gang). Reviewen fant at en test kunne feile når en annen spec hadde laget en nyere analyse på testbrukeren; det er rettet. De 66 som hoppes over, er skjermbildene, som bare tas med `npm run skjermbilder`.

**Tilgjengelighet (story 7-1, NFR-21, NFR-22):** `test/e2e/tilgjengelighet.spec.js` kjører axe (`@axe-core/playwright`, WCAG 2.1 A og AA og `heading-order`) på alle seks sider og tilstandene deres i 1280 og 360 px: venting, feil i felt, feil innlogging, M6, M7, M8, eksempelsvar, «Fant ikke analysen», tom historikk og dialogene D1–D3. Testene sjekker også at hver side har én `h1`, at ingenting ruller vannrett på 360 px, at knapper, menylenker og avkrysningsbokser er minst 44 × 44 px, at feltene har synlige etiketter og koblede feilmeldinger, at statusmeldinger står i `role="status"`, og at menyen blir «☰ Meny» under 600 px (uten JavaScript vises lenkene). Sidene og tilstandene står i `test/e2e/hjelpere.js`. `npm run skjermbilder` bruker den samme lista og lagrer PNG i 1280, 375 og 360 px i `docs/skjermbilder/` (se [docs/skjermbilder/README.md](docs/skjermbilder/README.md)). En test som alltid kjører, sjekker at det finnes et bilde for hver tilstand og bredde, og en annen at axe-sjekken faktisk finner brudd.

**Bare tastatur (story 7-2, FR-42):** `test/e2e/tastatur.spec.js` går gjennom kjerneflyten i 1280 px uten mus: logger inn testbrukeren, åpner filvelgeren med Mellomrom og velger CV-en fra testsett 1, skriver inn annonsen, trykker «Analyser», bruker filterknappene og «Hopp til brevutkast», huker av to brevforslag med Mellomrom og trykker «Kopier utkast» til knappen viser «Kopiert!». På «Logg inn», «Ny analyse», resultatet og historikken går testen med Tab gjennom hele siden og sjekker at «Hopp til hovedinnhold» er først, at rekkefølgen følger siden, at elementet er synlig og at fokusringen syns. D1 og D2 åpnes med Enter og Mellomrom: fokus går inn i dialogen, Escape lukker den, fokus går tilbake til knappen, og ingenting slettes. Den manuelle sjekken med skjermleser (Windows Skjermleser) og Lighthouse står i [docs/tilgjengelighet.md](docs/tilgjengelighet.md), og sammenligningen av skjermbildene med mockupen i [docs/skjermbilder/README.md](docs/skjermbilder/README.md). Begge er utfylt av Mahad H Jama (2026-12-11): ett funn med skjermleseren (statusmeldingen etter sletting) og ett avvik fra DESIGN.md (fet overskrift i feilboksen for M6–M8) er rettet, og Lighthouse ga 100 på alle sider.

## Prosess og KI-bruk

Vi har fulgt BMAD (v7) i denne rekkefølgen: brief → PRD → UX → arkitektur → epics og stories → sprintplan → kode. Ingen appkode ble skrevet før sprintplanen var godkjent. Reglene for hvordan Claude Code jobber i repoet, står i [CLAUDE.md](CLAUDE.md).

Vi lagde en steg-for-steg-guide med prompter (docs/team-app-guide.html) som felles plan. Vi samlet alt fra repoet, faglærers krav og informasjonen fra skoleåret, satte et mål for sluttresultatet, lagde en røff guide, lot Claude finjustere den og justerte den selv etterpå. Guiden var et referansepunkt, ikke en fasit: vi tok egne valg der den ikke passet (f.eks. i PRD-en), og avvikene står i sesjonsloggene.

**BMAD-dokumentene** (i `.docs/planning-artifacts/`):

| Steg | Dokument |
|---|---|
| Brief | [brief.md](.docs/planning-artifacts/briefs/brief-IBE160-2026-09-26/brief.md) og [faglærers tilbakemelding](.docs/planning-artifacts/briefs/brief-IBE160-2026-09-26/tilbakemelding-product-brief.md) |
| Tekniske valg | [decisions.md](.docs/planning-artifacts/decisions.md) (stakk, database, Docker, KI-modell) |
| PRD | [prd-cv-assistent.md](.docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md) |
| UX | [ux-system-cv-assistent.md](.docs/planning-artifacts/ux-system-cv-assistent/ux-system-cv-assistent.md), [DESIGN.md](.docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md), [EXPERIENCE.md](.docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md) og en klikkbar [mockup](.docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html) |
| Arkitektur | [arch-spine-cv-assistent.md](.docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md) |
| Epics og stories | [tickets/](.docs/planning-artifacts/tickets/) (7 epics, 18 stories) og [fr-til-stories.md](.docs/planning-artifacts/fr-til-stories.md) |
| Sprintplan | [sprintplan.md](.docs/planning-artifacts/sprintplan/sprintplan.md) og [godkjenning.md](.docs/planning-artifacts/godkjenning.md) |

Status på epics og stories vises med `uv run _bmad/method/scripts/tickets.py status` (krever [uv](https://docs.astral.sh/uv/)).

**Dokumentasjon av KI-bruken:**

- [.logs/](.logs/): én mappe per medlem ([david-chen](.logs/david-chen/), [mahad-jama](.logs/mahad-jama/)) med en sesjonslogg per økt. Hver logg har prompten ordrett, planen, resultatet og åpne punkter, og åpne punkter samles i `issues.md` i samme mappe.
- [docs/ki-bruk-og-kvalitetssikring.md](docs/ki-bruk-og-kvalitetssikring.md): én rad per steg med dato, hvem, hva vi ba om, hva KI leverte og vår vurdering.
- [docs/ki-prompt.md](docs/ki-prompt.md): hver versjon av systemprompten (`prompts/gap-analyse.md`), med hva den gjør, hvorfor og hva den skal hindre.
- [docs/brukertest.md](docs/brukertest.md): brukertesten med egen CV.
- [docs/refleksjonsrapport.md](docs/refleksjonsrapport.md): refleksjonsrapporten (utkast til vi har skrevet våre egne deler).
- I tillegg: [docs/evaluering.md](docs/evaluering.md), [docs/sikkerhet.md](docs/sikkerhet.md) og [docs/tilgjengelighet.md](docs/tilgjengelighet.md).

Commitene er små og har formen «<story-ID>: <hva>», «Dok: …», «Test: …», «Fiks: …», «Review: …», «Plan: …» eller «Prosess: …».

## Filoversikt

```
server.js                   oppstart: konfig, nøkkel, database, testbruker, KI-klient
lib/                        appen: ruter (routes/), database, kryptering, innlogging, sesjoner, validering
lib/ai/                     Claude-klienten, mock-klienten for demomodus, prompt og svarskjema
lib/analyze.js              all KI går gjennom analyze()
prompts/gap-analyse.md      systemprompten, med versjon
mock-svar/                  lagrede svar for demomodus (sett 1–5 og eksempelsvaret)
public/                     sidene (HTML), css/ og js/
testdata/                   fem fiktive testsett med CV, annonse og fasit
test/unit/, test/api/       node:test (npm test)
test/e2e/                   Playwright og axe (npm run test:e2e)
test/fixtures/              skadet PDF, filer for prompt injection og annet testmateriale
scripts/evaluer.js          evaluering mot fasiten (npm run evaluer)
docs/                       KI-logg, prompt, evaluering, sikkerhet, brukertest, tilgjengelighet, skjermbilder
.docs/planning-artifacts/   BMAD-dokumentene: brief, PRD, UX, arkitektur, stories, sprintplan
.logs/                      sesjonslogger per medlem
_bmad/, .claude/            BMAD-oppsettet og skills for Claude Code
Dockerfile, docker-compose.yml   Docker-kjøringen
.github/workflows/test.yml  GitHub Actions: npm test, Playwright og docker build
.env.example                alle variablene, uten verdier
```

`node_modules/`, `data/`, `.env`, `test-results/` og `playwright-report/` er i `.gitignore` og ligger aldri i git.
