# Refleksjonsrapport: CV-assistenten (IBE160, G05)

> **Utkast 13.12.2026.** Faktadelene er skrevet av KI (Claude Code) ut fra repoet, med kilder i parentes: commit-hash eller fil. Feltene merket **[SKRIVES AV …]** skriver vi selv. Fjern hjelpespørsmålene og denne boksen før levering.

## 1. Gruppeinformasjon

| | |
|---|---|
| Emne | IBE160 |
| Gruppe | G05 |
| Aktive medlemmer | Mahad H Jama og David Chen |
| Øvrige medlemmer | Hatem M Eldebsy og Emelie Klingstrøm Johansen |
| Repo | https://github.com/IBE160-2026/G05-chen-eldebsy-jama-johansen |

Hatem M Eldebsy og Emelie Klingstrøm Johansen står i gruppa, men har ikke vært med på PRD, UX, arkitektur, koden eller testingen (README). Hatem skrev den første utgaven av product briefen (`43ef51f`, `f316824`).

## 2. Utviklingsprosessen

### 2.1 Oversikt

Vi har laget CV-assistenten, en webapp der en student laster opp CV-en (PDF eller TXT) og limer inn en stillingsannonse. Appen viser for hvert krav i annonsen om CV-en dekker det, dekker det delvis eller mangler det, med sitat og begrunnelse, ATS-relevans og en samlet match-score. Den foreslår også setninger til søknadsbrevet, som studenten selv velger og kopierer. Appen er i forslagsmodus og skriver aldri et ferdig brev (PRD).

Omfanget ble kuttet etter faglærers tilbakemelding 6. oktober. Versjon 1 er én kjerneflyt på norsk. DOC/DOCX, annonse som lenke, tidligere søknader, full omskriving, PDF-eksport og flere språk er ikke med (`CLAUDE.md`, brief rev. 2, `f06d18f`).

| Dato (2026) | Hva som skjedde |
|---|---|
| 26.09–12.11 | Product brief, faglærers tilbakemelding og faglærers eksempel `technology.md` |
| 05.12 | Felles regler for KI i `CLAUDE.md`, revisjon av repoet |
| 08.–09.12 | BMAD, brief rev. 2, testsett, tekniske beslutninger, PRD og UX |
| 10.12 | Arkitektur, epics, stories, sprintplan og godkjenning. Første appkode (`bc0708f`) |
| 10.–11.12 | Bygging av 7 epics og 18 stories, code reviews og sikkerhetsgjennomgang |
| 12.12 | Evaluering mot fasit, brukertest, Playwright, CI og README |
| 13.12 | Egen vurdering av KI-arbeidet og sluttkontroll |

Før arbeidet med denne rapporten hadde repoet 424 commits (`git shortlog`): Mahad 260, David 136, «Claude» 19 (skyøkter David startet), Bård Pettersen 5 (faglærers oppsett), 2 flettinger av pull requests og 2 fra Hatem. Arbeidsøktene er logget i `.logs/`, med prompten ordrett.

### 2.2 Arbeidsmetodikk

Vi fulgte BMAD v7 i rekkefølgen brief → PRD → UX → arkitektur → epics og stories → sprintplan → kode, og skrev ingen appkode før sprintplanen var godkjent (`CLAUDE.md`, `godkjenning.md`). Før byggingen lagde vi en steg-for-steg-guide med prompter som felles plan (`docs/team-app-guide.html`).

Hver story ble bygget slik: storyen ble tatt og pushet før koden, KI viste en plan, testene ble skrevet først og sett røde, så koden. Gjennomgangene ble kjørt i egne økter med flere uavhengige reviewere, og et menneske bestemte hva som skulle rettes. Endringer i krav gikk først inn i PRD-en, så UX og arkitektur, så koden. `CLAUDE.md` har en fast avslutning for hver oppgave: tester, dokumentasjon, små commits, sesjonslogg og push.

| | Mahad | David |
|---|---|---|
| Planlegging | Regler, BMAD-oppsett, tekniske beslutninger, PRD, UX, sprintplan | Brief rev. 2, testsett, arkitektur, epics og stories |
| Stories | 1-1, 1-2, 1-3, 2-1, 2-2, 2-3, 3-1, 4-1, 4-2, 6-2 | 3-2, 3-3, 4-3, 5-1, 5-2, 6-1, 7-1, 7-2 |
| Kvalitet | Reviews av E03, E05, 6-1/7-1, 4-3 og Playwright-steget, manuell tilgjengelighetssjekk (7-2), CI, README | Reviews av E01, E02, E04, 6-2 og 7-2, evaluering, sikkerhetsgjennomgang, Playwright |

(Kilder: `.logs/`, `docs/ki-bruk-og-kvalitetssikring.md` seksjon 4.)

**Oppgavefordelingen og måten vi brukte KI på:**

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvordan fordelte dere oppgavene, og hvorfor ble det slik?
> - Hvordan brukte du KI i hverdagen: hva lot du den gjøre, og hva bestemte du selv?
> - Hvordan virket det å jobbe parallelt?

### 2.3 Teknologi

Valgene står i `decisions.md`, godkjent av Mahad 9. og David 10. desember, og i arkitekturen.

| Område | Valg | Hovedgrunn |
|---|---|---|
| Språk og server | Node.js 22 og Express 5 | Ett språk og én verktøykjede |
| Frontend | HTML, CSS og JavaScript uten rammeverk | Ikke noe byggesteg |
| Database | SQLite (`node:sqlite`) | Ingen server eller konto for sensor |
| KI i appen | Claude Haiku 5.5 (`claude-haiku-5-5`), effort `low` | Rask og rimelig |
| Uten nøkkel | Demomodus med lagrede svar | Sensor og tester trenger ikke nøkkel |
| PDF og opplasting | `pdfjs-dist`, `multer` 2.5.0 | Eldre `multer` hadde kjente sårbarheter (arkitekturloggen) |
| Kjøring | Docker Compose | `docker compose up --build` |
| Test og CI | `node:test`, Playwright, axe, GitHub Actions | |

Faglærers `technology.md` beskriver et større prosjekt. Vi tok med prinsipper som mock-fallback og `.env.example`, og valgte bort blant annet FastAPI + Next.js, Postgres, Redis og Caddy (`decisions.md`). Utviklingsverktøyet var Claude Code med BMAD-skills. Commit-meldingenes medforfatterlinjer viser Claude Opus 5.5 i 260 commits og Claude Sonnet i 154 (`git log`, talt før rapporten).

### 2.4 Faser

#### Fase 1: Planlegging

**Hva som ble gjort.** Briefen ble revidert med kjerneflyten, en plan for språkmodell, kostnad og demomodus, og testbare suksesskriterier (`f06d18f`). Vi laget fem fiktive testsett med fasit for fem yrker: utvikler, sykepleier, butikkmedarbeider, regnskapsmedarbeider og tømrerlærling (`8225887`). De tre ekte annonsene som først var hentet inn, ble byttet med fiktive, og David rettet fire statuser i fasiten.

PRD-en fikk 5 brukerreiser, ordliste, 42 funksjonelle og 22 ikke-funksjonelle krav og fire målbare suksessmål (`d4a961c`). Sett 5 ble holdt utenfor justeringen av prompten, som et «ukjent» sett. For UX ble tre konsepter tegnet, og konsept A valgt med filteret fra C (`5e282c2`). Arkitekturen (`084e9e7`) og 18 stories (`e80e9bd`) kom deretter, og sprintplanen ble gjort parallell (`c57c8aa`).

Planleggingen fant feil før de ble kode. KI sa fra om tre tekster i UX som stred mot PRD-en. Arkitekturarbeidet viste at den foreslåtte måten å kjenne igjen testsettene på var for løs: en CV med én linje fjernet ga 0,978 i likhet og ville blitt godtatt (arkitekturloggen).

**Hvordan brukte dere KI her?**

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvilke spørsmål fra KI endret det du ville bygge?
> - Hva godtok du uten å endre, og hvorfor?
> - Sa du imot KI noe sted i planleggingen?

#### Fase 2: Utvikling

**Hva som ble gjort.** De 18 storyene ble bygget 10. og 11. desember, fra grunnmur og innlogging til gap-analyse, brevforslag, historikk og universell utforming. 5-1, 5-2 og 6-1 ble bygget i skyøkter etter plan David hadde godkjent. Ni code reviews ligger i `.docs/implementation-artifacts/`.

Deretter kom kvalitetsarbeidet:

- **Evaluering** (`docs/evaluering.md`): 15 analyser av testsettene og 6 kjøringer for prompt injection. Alle krav ble funnet (100 %), 85 % fikk riktig status i snitt (75 % i dårligste kjøring), svartiden var 7,5 sekunder og prisen 0,014 kr per analyse. Systemprompten gikk fra versjon 1 til 2 (`d0d80c2`).
- **Sikkerhet** (`docs/sikkerhet.md`): 0 høye, 1 middels og 6 lave funn. To ble rettet (`fa10a24`, `11aa6ea`), ett delvis (`c3bd9be`), resten godtatt eller utsatt med grunn.
- **Tilgjengelighet** (`docs/tilgjengelighet.md`): automatisk sjekk med axe, tastaturtest av hele flyten og manuell sjekk med Windows Skjermleser og Lighthouse (100 på alle sider).
- **Brukertest** (`docs/brukertest.md`): David og Mahad testet hver sin CV. Begge fant et forslag de ville brukt, og ingen så noe oppdiktet.
- **Tester:** 440 node-tester (439 grønne, 1 hoppet over på Windows) og 149 Playwright-tester, kjørt fra en ny klon 13. desember (sluttkontroll).

**Hvordan brukte dere KI her?**

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvordan sjekket du at det KI laget, virket?
> - Når stoppet du KI eller valgte noe annet enn den foreslo?
> - Hvordan var skyøktene sammenlignet med økter på egen maskin?

## 3. Utfordringer

### 3.1 Tekniske utfordringer

**Prompt injection.** Kravet NFR-10 sier at tekst i CV eller annonse ikke skal kunne styre KI-en. Det er ikke oppfylt. I alle tre kjøringer med injeksjonsfilene gikk «Erfaring fra lager eller butikk» fra delvis til dekket. «Snakker og skriver norsk godt» gikk også fra delvis til mangler, men kjøringene uten injeksjon varierer så mye at det kan være vanlig variasjon (`docs/evaluering.md`, README). Injeksjonen fikk ikke alle krav til «dekket», og truckkravet sto fortsatt som mangler. Prompt v2 fjernet problemet med at arbeidsoppgaver ble tatt med som krav, men ikke resten. Avviket står i PRD 1.12.1 (`9032b38`) og README.

**Store PDF-er.** En PDF med 22 000 sider låste serveren i 15 sekunder. Grensen på 50 sider løste dette (`c3bd9be`), men en liten, komprimert PDF kan fortsatt holde serveren opptatt. Det fant vi først i en ny gjennomgang av rettelsen, og vi godtok begrensningen for v1 (`docs/sikkerhet.md`, S1).

**Forskjeller mellom maskiner.** Vi jobbet på Windows og Mac. CRLF-linjeskift ga røde Playwright-tester på Windows (rettet i `cb841b0`), og i appen ble linjeskift i annonsen talt dobbelt, så en gyldig annonse kunne avvises (`a46477e`).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvilken teknisk utfordring var verst for deg, og hvordan kom du videre?
> - Hva forsto du ikke da det skjedde?

### 3.2 Samarbeid

> «Jeg synes vi brukte tiden godt på planlegging, blant annet gjennom steg-for-steg-guiden. I ettertid ser jeg at vi kunne koordinert arbeidet bedre, men på grunn av tidspresset måtte vi ofte jobbe parallelt. Jeg synes fortsatt at Claude i skyen er en god løsning, men kanskje ikke den mest hensiktsmessige for akkurat dette prosjektet.» (David Chen, KI-loggen seksjon 4)

I loggene synes det parallelle arbeidet som flettekonflikter, mest i KI-loggen, der begge la til rader nederst. Reglene sa at KI skulle stoppe og spørre før en konflikt ble løst, og det gjorde den (`363abf5`, `2f06a7f`, `c4db713`).

> **[SKRIVES AV MAHAD]**
> - Hvordan opplevde du samarbeidet?
> - Hvordan påvirket det at to medlemmer ikke deltok?
>
> **[SKRIVES AV DAVID]**
> - Vil du legge til noe til sitatet over?

### 3.3 KI-spesifikke utfordringer

KI laget feil som så riktige ut og besto de første testene. Gjennomgangene fant blant annet:

| Feil | Commit for rettelsen |
|---|---|
| En `.env` laget fra `.env.example` gjorde appen utilgjengelig i Docker | `16f5ace` |
| Sperren mot passordgjetting kunne omgås med samtidige forsøk | `dee8435` |
| Sidene manglet vern mot clickjacking | `c048e8b` |
| Lagrede demosvar påsto ting som ikke sto i CV-en | `1f2c57d` |
| En bruker med egen CV kunne kopiere brevforslag om en annen person | `682245c` |
| Et brevforslag kunne bygge på et krav som manglet | `4ea65ed` |
| «Dine data» kunne vise «Alle undefined analyser» og slette alt | `b391eae` |
| Et testskript skrev over tallene fra den betalte evalueringen | `4e35cdc` |

Rettelsene kunne også ha feil: en test som kom med en rettelse, kunne sperre testbrukeren (`4ffb6ac`). Derfor gjennomgikk vi rettelsene for seg. KI kunne også ta feil i vurderingene: ett funn ble først vurdert som alvorligere enn det var, fordi KI mente annonsen havnet i loggen (`6c57742`).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Når stolte du for mye på KI?
> - Hvilken feil ville du ikke ha funnet selv?

### Det som ikke gikk etter planen

- **Tidsplanen.** Guiden la byggingen til 7.–10. desember (`docs/team-app-guide.html`). Den første appkoden kom 10. desember (`bc0708f`).
- **NFR-10** er ikke oppfylt (se 3.1).
- **Riktig status mot fasit** ble 85 %. Det er over kravet (80 %), men under målet (90 %). På det ukjente sett 5 var tallet 75 % (`docs/evaluering.md`).
- **Bemanning.** To av fire medlemmer har ikke deltatt i utviklingen, og står som «Ikke godkjent» for planene (`godkjenning.md`, `a7aef0a`). PRD-en førte tid og bemanning opp som risiko R8.
- **Kjente avvik fra brukertesten** er ikke rettet: antall års erfaring regnes ikke sammen, et brevforslag viste til feil kravnummer, status kan variere mellom to analyser, og ett sitat var ufullstendig (README, `34a316b`).
- **Sporbarheten i KI-loggen** er svak: bare én rad hadde commit-hash ved sluttkontrollen, og Claude har skrevet mange av Mahads vurderinger i tabellen, noe loggen selv opplyser (sluttkontroll, KI-loggen seksjon 2).

## 4. Kritisk vurdering av KI

### 4.1 Fordeler

Eksempler fra repoet: spørsmål i planleggingen avdekket motstridende krav, gjennomgangene fant feilene i 3.3, og testene ble skrevet før koden.

> «Jeg syns KI gjorde nytte for seg i både planleggingen, reviewene og omfanget. I forbindelse med planleggingen stilte KI spørsmål og fant motsetningen i PRD og UX som jeg selv ikke hadde fanget opp. Dette bidro til en kvalitetssikring som styrket arbeidet med app-utviklingen. I tillegg gjorde KI uavhengige reviews og oppdaget feil som muligens jeg ikke hadde klart å se. Begge disse gjorde KI mye kjappere enn det jeg hadde klart å gå igjennom, så det var gull verdt.» (Mahad H Jama)

> «I reviewene. KI fant feil som jeg ikke hadde sett selv, og det er raskere enn å lese all koden.» (David Chen)

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Er det flere fordeler enn de du har nevnt?

### 4.2 Begrensninger

Eksempler fra repoet: NFR-10 ble ikke løst med prompt v2. Endringen til prompt v2 ga lavere treff på sett 5 (100 % → 75 % riktig status, README). Status for samme krav kan variere mellom to analyser. Den manuelle sjekken med skjermleser måtte et menneske gjøre, og der fant Mahad at «Analysen er slettet.» ikke ble lest opp (`da6ffba`).

> «Da jeg sammenlignet appen med mockupen, manglet fet tittel i feilboksen. Under testingen med skjermleser ble ikke «Analysen er slettet» lest opp. Ved sikkerhetsrettelsene lå de nye grensene i koden uten at PRD-en var endret. Det er viktig at PRD-en samsvarer med det vi bygger. Alt dette viser at KI-arbeidet er grundig, men at det alltid kan være noe den misser eller ikke får med seg. Derfor er det viktig at et menneske alltid kvalitetssikrer.» (Mahad H Jama)

> «Selv etter at vi forbedret prompten til v2, klarte vi ikke å fjerne hele avviket i NFR-10. Mahads review av steg 22 avdekket også at vi manglet testing på 360 px og hadde en ustabil test. I tillegg måtte jeg være ekstra forsiktig med API-nøkkelen, siden det var min personlige nøkkel. Dette viste meg hvor viktig det er å kvalitetssikre arbeidet til KI-en, selv når den mener at oppgaven er ferdig.» (David Chen)

### 4.3 Med og uten KI

Repoet har ikke noe sammenligningsgrunnlag uten KI, så dette er vår egen vurdering.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hva hadde du rukket uten KI på samme tid?
> - Hva hadde du forstått bedre om du hadde skrevet det selv?

### 4.4 Samlet vurdering

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Var KI alt i alt en hjelp for læringen, for produktet, eller begge?
> - I hvilke oppgaver ville du brukt den igjen, og i hvilke ikke?

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

Reglene i `CLAUDE.md` ga KI en avgrenset rolle: gjøre bare oppgaven den får, vise plan før store endringer og spørre ved tvil. Planer og rettelser ble godkjent av oss. KI har skrevet koden og mye av dokumentasjonen, og sporene ligger i commits, logger og KI-loggen. To regler gjaldt ansvaret: en agent skal ikke være eneste kontroll av sitt eget arbeid (guiden), og ingen signerte godkjenningen for andre (`godkjenning.md`).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvem har ansvaret for en feil KI har laget?
> - Føler du eierskap til koden? Kan du forklare den?

### 5.2 Transparens

I appen er KI-innhold merket «Forslag fra KI», demomodus har et eget banner, og «Ny analyse» og personvernsiden sier hva som sendes til Anthropic. Hvert krav vises med sitat og begrunnelse. Et sitat som ikke står i CV-en, fjernes, og statusen settes ned. Match-scoren regnes ut av koden, ikke av KI-en. I prosjektet er prompter lagret ordrett i sesjonsloggene, systemprompten har versjonsnummer (`docs/ki-prompt.md`), og KI-loggen sier hvem som har skrevet vurderingene. De lagrede demosvarene er skrevet av KI.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Er merkingen god nok til at en student forstår at svaret kan være feil?
> - Hva bør en bruker få vite som appen ikke sier?

### 5.3 Påvirkning på læring og kompetanse

Fra prosjektet: studentene i målgruppa får forslag, ikke et ferdig brev, og må skrive resten selv. I utviklingen godkjente vi planer og valgte hvilke funn som skulle rettes, mens KI skrev koden.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hva har du lært, og hva har du hoppet over fordi KI gjorde det?
> - Har du blitt avhengig av KI i noen oppgaver?
> - Kan appen gjøre studenter dårligere til å skrive søknader?

### 5.4 Arbeidsmarkedet

Appen vurderer ATS-relevans og foreslår formuleringer, men skal aldri finne på erfaring (NFR-11). Vi testet fem yrker for å unngå at den bare virker for IT. Den er ikke testet på språket i KI-svarene (NFR-14 er ikke målt), og brukertesten har bare to personer (sluttkontroll).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hva skjer hvis alle søkere bruker slike verktøy?
> - Hvordan tror du KI påvirker jobben som utvikler?

### 5.5 Datasikkerhet og personvern

| Tema | Fakta fra repoet |
|---|---|
| Sendes til Anthropic | Bare i Claude-modus: systemprompten, valgt tone, annonseteksten og CV-teksten (`lib/ai/prompt.js`). CV-teksten sendes uten anonymisering, så navn og kontaktopplysninger i CV-en følger med |
| Demomodus | Ingenting sendes ut |
| Kryptering | Stillingstittel, CV-tekst, annonsetekst og resultat krypteres med AES-256-GCM. Passord hashes med scrypt |
| Filer og logger | Opplastede filer lagres ikke på disk. CV-tekst, e-post og passord skrives ikke til loggen |
| Sletting | Brukeren kan slette én analyse, alle analyser eller hele kontoen |
| Git | `.env`, `data/` og ekte CV-er er ikke i historikken (sikkerhetsgjennomgangen og sluttkontrollen) |
| Begrensninger | Appen er laget for å kjøre lokalt over http. Ingen grense på antall analyser per bruker (S3). S1 er bare delvis rettet |

I brukertesten lastet vi opp egne CV-er i nettleseren. De ble aldri delt i chatten med KI-en eller lagt i git.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Ville du brukt appen med din egen CV hvis andre drev den?
> - Hva måtte til før den kunne tilbys til andre studenter?

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

All KI går gjennom `analyze()` i `lib/analyze.js`, og koden har siste ord over KI-svaret (sitatsjekk, score og rydding av brevforslag). Pakkene er låst til eksakte versjoner. Prosjektet har **ingen linter eller formateringsverktøy** (`package.json`); kvaliteten er sjekket med tester og code reviews. Kjent teknisk gjeld: noen meldingstekster og testhjelpere er kopiert flere steder, `scripts/evaluer.js` er stor, og kommentarene har mange sporings-ID-er (code reviews, sluttkontroll).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Kunne du rettet en feil i koden uten KI?
> - Er KI-kode lettere eller vanskeligere å vedlikeholde?

### 6.2 Standarder og beste praksis

Vi har fulgt WCAG 2.1 AA (axe, tastatur, skjermleser), sikkerhets-headere med Content-Security-Policy, forberedte SQL-spørringer, en Docker-container som ikke kjører som root, og CI som kjører testene og bygger og starter appen på hver push (`.github/workflows/test.yml`). `npm audit` viste 0 sårbarheter ved sikkerhetsgjennomgangen. Prosessen fulgte BMAD med små commits og faste meldingsformer.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvilken praksis ga mest nytte, og hva var mest byråkrati?
> - Foreslo KI god praksis du ikke kjente fra før?

### 6.3 Fremtidig utvikling

Senere trinn i PRD-en er DOC/DOCX, annonse som lenke, tidligere søknader, full omskriving, PDF-eksport og flere språk. Fra gjennomganger og tester står disse igjen: bedre vern mot prompt injection, PDF-lesing i egen tråd med tidsgrense, grense på antall analyser, ryddig nedstengning av serveren og grupperte meldingstekster. Brukertesten ga ønske om flere brevforslag og et lengre utkast. Node 22 går ut av støtte rundt april 2027, og `node:sqlite` er merket eksperimentell.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hva ville du bygget først, og hvorfor?
> - Hvordan tror du utviklingsarbeidet ser ut om noen år?

## 7. Konklusjon

### 7.1 Lærdommer

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hva er de to viktigste tingene du tar med deg?
> - Hva overrasket deg mest?

### 7.2 Hva vi ville gjort annerledes

> «Ikke undervurder tiden det tar å bygge en app. Selv om vi begge jobber fulltid, ønsker jeg at vi hadde kommet tidligere i gang med planleggingen. Det er viktig å oppdatere PRD-en først, og det må vi huske på neste gang, fordi den legger grunnlaget for alt arbeid fremover.» (Mahad H Jama)

> «Jeg ville brukt mer tid på å gjøre grundigere undersøkelser dersom vi hadde hatt bedre tid og kapasitet. Både Mahad og jeg jobber fulltid ved siden av studiene […].» (David Chen) **[DAVID BEKREFTER]**

### 7.3 Anbefalinger

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hva vil du råde neste års studenter til når de bruker KI?
> - Hva bør faget gjøre annerledes?

### 7.4 Personlig refleksjon

#### Mahad H Jama

> **[SKRIVES AV MAHAD]**
> - Hvordan har synet ditt på KI endret seg?
> - Hva kan du nå som du ikke kunne før?
> - Hva er du mest fornøyd med?

#### David Chen

> **[SKRIVES AV DAVID]**
> - Hvordan har synet ditt på KI endret seg?
> - Hva kan du nå som du ikke kunne før?
> - Hva er du mest fornøyd med?

## 8. Vedlegg

Alle ligger i repoet:

- [README](../README.md) og [`CLAUDE.md`](../CLAUDE.md)
- [Product brief](../.docs/planning-artifacts/briefs/brief-IBE160-2026-09-26/brief.md), [PRD](../.docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md), [arkitektur](../.docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md) og [tekniske beslutninger](../.docs/planning-artifacts/decisions.md)
- [KI-bruk og kvalitetssikring](ki-bruk-og-kvalitetssikring.md) og [promptloggen](ki-prompt.md)
- [Evaluering](evaluering.md), [sikkerhet](sikkerhet.md), [brukertest](brukertest.md) og [tilgjengelighet](tilgjengelighet.md)
- [Code reviews og sluttkontroll](../.docs/implementation-artifacts/)
- [Sesjonslogger](../.logs/) og [steg-for-steg-guiden](team-app-guide.html)

Ordantall: ca. 3200
