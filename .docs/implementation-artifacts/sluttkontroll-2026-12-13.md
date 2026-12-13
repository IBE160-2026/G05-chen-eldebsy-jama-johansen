# Sluttkontroll som ekstern sensor (2026-12-13)

**Gjort av:** Claude Code (Opus 5.5) i rollen som streng ekstern sensor, bestilt av Mahad H Jama.
**Grunnlag:** bare det som ligger i repoet på `main` (`cbe8e02`). Ingen kode er endret. `.env` er ikke åpnet, og `npm run evaluer` er ikke kjørt.
**Funksjonsfrys:** tiltakene under er bare feilretting og dokumentasjon. Innlevering er 2026-12-15.

## Sammendrag

| # | Kriterium | Vekt | Karakter | Poeng |
|---|---|---|---|---|
| 1 | Prosess og KI-styring | 30 % | B | 4 |
| 2 | Funksjonalitet mot PRD | 20 % | B | 4 |
| 3 | Kvalitetssikring og testing | 15 % | A | 5 |
| 4 | Design og brukeropplevelse | 10 % | A | 5 |
| 5 | Kodekvalitet og arkitektur | 10 % | A | 5 |
| 6 | README og kjørbarhet | 10 % | A | 5 |
| 7 | Ryddighet i repoet | 5 % | A | 5 |

**Vektet snitt:** 0,30 × 4 + 0,20 × 4 + 0,15 × 5 + 0,10 × 5 + 0,10 × 5 + 0,10 × 5 + 0,05 × 5 = **4,50 → A**, akkurat på grensen (A ≥ 4,5).

Marginen er null. Faller ett kriterium ett trinn, blir det B: Funksjonalitet til C gir 4,30, og Ryddighet til B gir 4,45. De to «må»-tiltakene under handler om nettopp dette.

## 1. Kjøring fra ny klon, ordrett etter README

Klonet fra GitHub til en midlertidig mappe, uten `.env`. Maskinen hadde Docker 29.8.2 og Node 24.19.0.

| Steg i README | Resultat | Avvik |
|---|---|---|
| `docker compose up --build` | Bygget og startet. `(modus: demo)` i loggen, `ExperimentalWarning` som README sier. `docker compose ps`: `healthy` etter ca. 20 s | Ingen |
| Åpne http://localhost:3000 | 302 til `/logg-inn`, med demobanneret | Ingen |
| Logg inn med `sensor@eksempel.no` / `Testbruker123` | Kommer til «Ny analyse». Historikken har eksempelanalysen (sett 1, 69 %) | Ingen |
| «Prøv med eksempel» → «Analyser» | Resultat på ca. 0,6 s: 69 %, 8 krav (5 dekket, 1 delvis, 2 mangler), sitater, «Ingen dekning i CV-en», ATS-relevans, «Forslag fra KI», 6 brevforslag, utkast og «Kopier utkast» | Ingen |
| Ekstra: `cv.pdf` fra sett 2 via API | Kjent igjen som sett 2, 69 % | Ingen |
| Ekstra: PNG, annonse «test», POST uten Origin | M1 («Bare PDF og TXT …»), M3, 403 `ugyldig_origin` | Ingen |
| `npm ci` | 89 pakker, 0 sårbarheter | Ingen |
| `npm test` | 440 tester: 439 grønne, 1 hoppet over (S6, chmod 0600 hoppes over på Windows) | Ingen |
| `npx playwright install chromium` + `npm run test:e2e` | 149 grønne og 66 hoppet over (skjermbildene), 1,7 min. Stemmer med README | Ingen |
| Opprydding | `docker compose down -v`, imaget og klonen er slettet | `docker compose down` venter ca. 10 s, fordi appen ikke håndterer SIGTERM (se K5) |

CI på GitHub (`Tester`) er grønn for de fem siste pushene. Den kjører også `docker compose up --wait`.

## 2. FR og NFR mot appen og testene

Alle 42 FR-er og 22 NFR-er er nevnt i minst én test (`test/unit`, `test/api` eller `test/e2e`). Jeg har sjekket kjerneflyten selv i Docker (over), og stikkprøver av testene for FR-5, FR-9, FR-11, FR-33, NFR-9 og NFR-19.

| Krav | Status | Evidens |
|---|---|---|
| FR-1 til FR-30, FR-32 til FR-42 | Oppfylt | Tester med FR-ID i tittelen, og den manuelle gjennomgangen over |
| FR-31 (evalueringsskript) | Oppfylt | `scripts/evaluer.js`, `docs/evaluering.md` fra 2026-12-12 (21 kjøringer) |
| FR-18 (lang CV, S1) | Oppfylt med kjent begrensning | Begrensningen står i selve FR-18 i PRD 1.12.0, så det er ikke et avvik |
| FR-33 (brevforslag viser kravene det bygger på) | Oppfylt i demomodus. **Svakhet i Claude-modus** | Brukertesten (Mahad) fant et forslag merket «krav 4 og 5» som handlet om 4 og 6. Står som kjent avvik i README |
| NFR-1 til NFR-9, NFR-11 til NFR-22 | Oppfylt | Tester, `docs/sikkerhet.md`, `docs/tilgjengelighet.md` (Lighthouse 100) |
| NFR-11 | Oppfylt, men bare sjekket smalt | Evalueringen ser bare etter «truck» i sett 3 |
| NFR-14 (norsk i alle KI-svar) | Ikke målt i Claude-modus | Evalueringen sjekker ikke språket (README sier det selv) |
| **NFR-10 (prompt injection)** | **Ikke oppfylt** | `docs/evaluering.md`: injeksjonsteksten endrer «Erfaring fra lager eller butikk» fra delvis til dekket i 3 av 3 kjøringer |
| OKR-1, OKR-3, OKR-4 | Mål nådd | 100 %, 7,5 s, 0,014 kr |
| OKR-2 | Godkjent (85 %), ikke Mål (≥ 90 %) | PRD-en krever Godkjent for E04, så det er ikke et avvik |

**Kardinalfeil:** NFR-10 er en invariant («bestått eller ikke bestått») og er ikke bestått. Gruppa sier det ærlig i README, men **PRD-en, epicen E04 og storyene 4-2 og 4-3 sier det ikke**: storyene står som `done`, og PRD-en har ingen merknad. Sensor vil se at dokumentene og appen ikke stemmer. Det er grunnen til B og ikke A på Funksjonalitet. Briefens åtte suksesskriterier er alle oppfylt.

## 3. Karakter per kriterium

### K1 Prosess og KI-styring (30 %): B

**Evidens for:**

- Hele BMAD-kjeden finnes og henger sammen: brief rev. 2 → faglærers tilbakemelding → `decisions.md` → PRD 1.12.0 (godkjent av to) → UX med tre konsepter, DESIGN.md, EXPERIENCE.md og mockup → arkitektur (AD-1–AD-15) → 7 epics og 18 stories (alle `done`) → sprintplan og `godkjenning.md`. Ingen appkode før 2026-12-10, etter godkjenningen.
- 408 commits. Små og lesbare. 48 % nevner story eller epic, 12 % har ren story-prefiks («1-1: …»), resten bruker «Plan/Test/Fiks/Dok/Prosess/Logg» fra CLAUDE.md.
- 57 sesjonslogger (David 27, Mahad 30) med brukerens prompt ordrett under «Oppgave».
- `docs/ki-bruk-og-kvalitetssikring.md`: 60 rader og en egen gjennomgang per medlem med kildemerker ([fra logg …], [fra commit …]).
- Ni code reviews i `.docs/implementation-artifacts/`, der funnene er rettet med test først og ført tilbake til PRD-ens endringslogg. Endret krav gikk PRD → UX/arkitektur → stories → kode.
- Promptversjonene ligger i `prompts/gap-analyse.md` og `docs/ki-prompt.md`.

**Evidens mot:**

- **Bare to av fire medlemmer har bidratt.** Hatem har 2 commits (briefen i september), Emelie 0, og ingen av dem har sesjonslogger. Sensorveiledningen krever «sesjonslogger fra alle». `godkjenning.md` har to tomme linjer. README sier det ærlig, men det trekker likevel.
- **23 % av commitene er «Logg: …»** (93 av 408), og flere er gjentatt (`Logg: brukertest-mahad` 5 ganger, `Logg: ki-gjennomgang-mahad` 3 ganger 2026-12-13). Det ser ut som oppblåst commit-tall.
- **KI-loggen kan i liten grad knyttes til konkrete endringer:** 1 av 60 rader har en commit-hash, og ingen lenker til sesjonsloggen. Seksjon 4 er bedre (kildemerker), men tabellen er det sensor leser først.
- **Teksten over tabellen sier at «Vår vurdering» i mange rader er skrevet av Claude.** Det er ærlig, men det er et varseltegn. David har skrevet egen vurdering i sine 27 rader (`5616be3`). Mahads 33 rader er ikke gått gjennom på samme måte.
- **93 åpne punkter i `issues.md`** (David 37, Mahad 56), og mange er løst for lenge siden, for eksempel «H5-gjennomgang av E05 gjenstår» og «Må avgjøres: nedlasting av utkastet som .txt?».
- 355 av 408 commits er fra 2026-12-09 til 2026-12-12. Det er greit med BMAD, men sensor ser det.

**For A:** rydd `issues.md` (M1), knytt KI-loggen til sesjonslogg og commit (B1), skriv egen vurdering i Mahads rader (B2), og avklar Hatem og Emelie i `godkjenning.md` (M3). Bemanningen kan ikke rettes nå.

### K2 Funksjonalitet mot PRD (20 %): B

**Evidens for:** alle 42 FR-er virker og er testet. Kjerneflyten virker i Docker fra ny klon. OKR-1, OKR-3 og OKR-4 når Mål. Avgrensningen i v1 er holdt: ingen DOCX, lenke, eksport eller engelsk.
**Evidens mot:** NFR-10 er ikke oppfylt, og avviket står ikke i PRD-en eller storyene (kardinalfeil, se del 2). Brevforslag kan vise feil kravnummer i Claude-modus. OKR-2 er under Mål.
**For A:** før NFR-10-avviket inn i PRD-en, E04 og 4-2/4-3 (M2), slik at dokumentene og appen stemmer. Å rette selve vernet krever prompt v3 og en ny betalt evaluering. Det er en avveining for gruppa under funksjonsfrysen (K1 under «kan»).

### K3 Kvalitetssikring og testing (15 %): A

**Evidens:** 440 node-tester og 149 Playwright-tester, alle grønne fra ny klon. Testene ble skrevet først (røde før koden, ifølge loggene). Ingen test trenger nøkkel eller nett: stubber med `NODE_ENV=test`, falske tidtakere og en stub for Claude-modus på port 3101. axe på alle sider og tilstander i 1280 og 360 px, tastaturtest av hele flyten, manuell sjekk med skjermleser og Lighthouse. Evalueringsskriptet måler mot fasit med snitt og dårligste kjøring, og sett 5 er ukjent. Sikkerhetsgjennomgang og brukertest med egen CV. CI kjører alt pluss Docker.
**Svakheter:** CI prøver feilede e2e-tester én gang til (`retries: 1`), så ustabile tester kan skjules. NFR-14 og NFR-11 måles smalt. Evalueringen lagrer ingen rådata (U6 i code review 4-3).
**For å holde A:** ingenting er nødvendig. K2 under «kan» gjør det enda tydeligere.

### K4 Design og brukeropplevelse (10 %): A

**Evidens:** tre UX-konsepter som SVG, begrunnet valg (UX-1–UX-9), DESIGN.md med målt kontrast, klikkbar mockup. Resultatsiden (skjermbilde fra kjøringen) er ryddig: score med fordeling, filter, tydelig KI-merking i lilla bokser, «Hopp til brevutkast», sitater som sitat. Mobilmeny under 600 px, trykkflater på 44 px, 67 skjermbilder sammenlignet med mockupen.
**Svakhet:** brukertesten er bare gruppas to aktive medlemmer. Appen forklarer ikke at statusen kan variere mellom to analyser.

### K5 Kodekvalitet og arkitektur (10 %): A

**Evidens:** strukturen følger arkitekturen og README. All KI går gjennom `analyze()` og én klientmodul. Koden har siste ord (sitatsjekk, score, rydding av brevforslag). Feltkryptering med AES-256-GCM, scrypt, token-hash for sesjoner, Origin- og vertsnavnsjekk. Pakkene er låst eksakt og stemmer med `decisions.md`, med 0 sårbarheter. Ingen TODO, ingen `console.log` i appkoden, og ingen død kode: eksportene som bare brukes i egen fil eller i tester, er små konstanter og hjelpefunksjoner.
**Svakheter:** ingen håndtering av SIGTERM, så `docker compose down` venter 10 s (E01 U4, utsatt). Konfig valideres ikke (`PORT=abc`, E01 U5). `scripts/evaluer.js` har 800 linjer. Kommentarene er tunge av sporings-ID-er (AD-3, FR-25, …). Det er greit for sporing, men gjør koden tyngre å lese.

### K6 README og kjørbarhet (10 %): A

**Evidens:** hver kommando i README virket ordrett, og tallene stemmer (149 e2e-tester, 69 % for sett 1, modus i loggen, `healthy`). Feilsøking for port, Node-versjon, Docker Desktop og nøkkel. Kjente avvik står tydelig. Alle lokale lenker i README virker.
**Svakhet:** README er 349 linjer (34 kB). Sensor finner raskt fram til «Kjøre appen med Docker», men resten er tungt å lese.

### K7 Ryddighet i repoet (5 %): A

**Evidens:** ingen `.env`, `data/`, database, nøkkelfil, `node_modules/`, `test-results/` eller `playwright-report/` i noen commit i historikken. Ingen API-nøkler i diffene. Ingen ekte CV-er: bare fiktive testsett, og e-postene er `@eksempel.no`. Største fil er et skjermbilde på 272 kB, og `.git` er 13 MB. Strukturen stemmer med «Filoversikt» i README.
**Svakheter:** `.gitignore` har rester fra en mal (Next.js, Python). `.docs/planning-artifacts/architecture/technology.md` er faglærers eksempel fra et annet prosjekt og står uten forklaring ved siden av arkitekturen. `ux-system-cv-assistent/.working/farger.html` er en arbeidsfil. De 93 åpne punktene i `issues.md` (K1) trekker også ned her.

## 4. Prosess i tall

| Mål | Verdi |
|---|---|
| Commits totalt | 408 |
| `git shortlog -sn` | Mahad Jama 246 · David Chen 134 · Claude 19 (skyøkter for 5-1, 5-2, 6-1) · Bård Pettersen 5 (oppsett og faglærers filer) · Daei94 2 (merge av PR #1 og #2) · Hatem Eldebsy 2 |
| Story-prefiks («1-1: …») | 48 (12 %) |
| Nevner story eller epic et sted | 195 (48 %) |
| «Logg: …» | 93 (23 %): Mahad 59, David 32 |
| Sesjonslogger | David 27, Mahad 30, Hatem 0, Emelie 0 |
| Åpne punkter i `issues.md` | David 37, Mahad 56 |
| Lagrede prompter | Ordrett i hver sesjonslogg. Systemprompten med versjon i `prompts/` og `docs/ki-prompt.md` |
| Rader i KI-loggen | 60 (David 27, Mahad 33), 1 med commit-hash |

## 5. Varseltegn fra sensorveiledningen

| Varseltegn | Funn |
|---|---|
| README-kommandoer som ikke virker | Ingen. Alt virket ordrett fra ny klon |
| Død kode | Ingen funnet. Ingen ubrukte filer, ingen TODO |
| KI-dokumentasjon som ikke kan knyttes til konkrete endringer | **Delvis.** Tabellen i KI-loggen har nesten ingen commit-hasher og ingen lenker til sesjonsloggene, og den sier selv at Claude har skrevet mange av vurderingene. Seksjon 4 er godt kildemerket |
| Hemmeligheter eller byggefiler i git | Ingen |
| Dokumenter som ikke stemmer med appen | **Ja: NFR-10** (PRD og storyene sier ingenting om at den ikke er oppfylt) |

## 6. Tiltaksliste

Rekkefølgen er etter effekt på karakteren. Bare dokumentasjon og feilretting (funksjonsfrys).

### Må fikses før innlevering (ca. 2 t)

| # | Tiltak | Kriterium | Tid |
|---|---|---|---|
| M1 | **Rydd `issues.md` for begge.** Kryss av løste punkter med commit eller logg som bevis (`- [x] … løst i abc1234`). La de reelle åpne stå (NFR-10, OKR-2, funnene fra brukertesten, S1). Hver må gjøre sin egen fil | K1, K7 | 45–60 min |
| M2 | **Før NFR-10-avviket inn i planene:** PRD-ens endringslogg (1.12.1) og en merknad ved NFR-10 om at den ikke er oppfylt i v1, med lenke til `docs/evaluering.md`. Det samme i E04 og 4-3. Kravet endres ikke. Det er bare dokumentert at det ikke holder | K2 | 20–30 min |
| M3 | **Avklar `godkjenning.md`:** Hatem og Emelie fyller inn selv, eller gruppa skriver at de ikke har deltatt og derfor ikke har godkjent. Ingen skal signere for andre | K1 | 10 min |

### Bør (ca. 2–3 t)

| # | Tiltak | Kriterium | Tid |
|---|---|---|---|
| B1 | KI-loggen: legg til sesjonslogg og 1–2 commit-hasher per rad, eller en egen tabell «rad → logg → commits» under seksjon 2 | K1 | 1–1,5 t |
| B2 | Mahad skriver egen vurdering i sine 33 rader (slik David gjorde i `5616be3`), og setningen om at Claude skrev vurderingene endres så den stemmer | K1 | 45–60 min |
| B3 | Fra nå: ett «Logg:»-commit per økt, ikke ett per rettelse | K1 | 0 min |
| B4 | En setning i README eller i `architecture/` om at `technology.md` er faglærers eksempel, og at `.working/` er arbeidsfiler fra UX | K7 | 10 min |

### Kan (hvis det er tid)

| # | Tiltak | Kriterium | Tid |
|---|---|---|---|
| K1 | Rette NFR-10 med prompt v3 og ny betalt evaluering (ca. 0,3 kr). Risiko: forrige promptendring gjorde sett 5 dårligere (100 % → 75 %). Anbefales **ikke** under funksjonsfrysen. M2 er nok | K2 | 2–3 t |
| K2 | `retries: 0` i `playwright.config.js` også i CI, og kjør CI tre ganger | K3 | 15 min |
| K3 | Rydd `.gitignore` for Next.js- og Python-linjene | K7 | 5 min |
| K4 | Et kort avsnitt «Rask start for sensor» (fem linjer) øverst i README | K6 | 15 min |
| K5 | SIGTERM: `init: true` i `docker-compose.yml`, eller en `process.on('SIGTERM')` som lukker serveren, med test (feilretting, E01 U4) | K5 | 20–30 min |

**Etter M1–M3** er snittet fortsatt 4,50, men med mindre risiko for at sensor trekker K2 til C eller K7 til B. **Etter M1–M3 og B1–B2** er K1 nær A, og snittet blir 4,80 hvis sensor gir A der.
