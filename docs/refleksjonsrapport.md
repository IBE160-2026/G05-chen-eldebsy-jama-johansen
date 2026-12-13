# Refleksjonsrapport: CV-assistenten (IBE160, G05)

## 1. Gruppeinformasjon

| | |
|---|---|
| Emne | IBE160 |
| Gruppe | G05 |
| Aktive medlemmer | Mahad H Jama og David Chen |
| Øvrige medlemmer | Hatem M Eldebsy og Emelie Klingstrøm Johansen |
| Repo | https://github.com/IBE160-2026/G05-chen-eldebsy-jama-johansen |

Hatem M Eldebsy og Emelie Klingstrøm Johansen står i gruppa, men har ikke vært med på PRD, UX, arkitektur, koden eller testingen (README). Hatem la inn den første utgaven av product briefen (`43ef51f`, `f316824`).

## 2. Utviklingsprosessen

### 2.1 Oversikt

CV-assistenten er en webapp der en student laster opp CV-en (PDF eller TXT) og limer inn en stillingsannonse. For hvert krav i annonsen viser appen om CV-en dekker det, delvis dekker det eller mangler det, med sitat, begrunnelse og ATS-relevans. Den foreslår setninger til søknadsbrevet, men skriver aldri et ferdig brev (PRD). Etter faglærers tilbakemelding ble v1 kuttet til denne ene flyten på norsk (brief rev. 2, `f06d18f`).

| Dato (2026) | Hva som skjedde |
|---|---|
| 26.09–12.11 | Product brief og faglærers tilbakemelding |
| 05.12 | Felles regler for KI i `CLAUDE.md` |
| 08.–10.12 | Brief rev. 2, testsett, PRD, UX, arkitektur, stories og sprintplan |
| 10.–11.12 | 18 stories i 7 epics med code reviews (første appkode `bc0708f`) |
| 12.–13.12 | Evaluering, sikkerhet, brukertest, CI, README og sluttkontroll |

Før rapporten hadde repoet 424 commits: Mahad 260, David 136, «Claude» 19 (Davids skyøkter), og resten fra faglærer, flettinger og Hatem (`git shortlog`).

### 2.2 Arbeidsmetodikk

Vi fulgte BMAD v7 fra brief til sprintplan og skrev ingen appkode før sprintplanen var godkjent (`CLAUDE.md`, `godkjenning.md`). Hver story ble planlagt, fikk testene først og ble så bygget. Gjennomgangen skjedde i en egen økt, der et menneske bestemte hva som skulle rettes. Kravendringer gikk først inn i PRD-en.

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

#### Context engineering

Rapporten skal vise hvordan vi styrte konteksten til KI-en (forelesning 1.10 og 6.10, guiden steg 28). Slik gjorde vi det:

- **`CLAUDE.md`** med regler, sensorveiledning og en fast avslutning, som Claude leser i hver økt (`0384616`).
- **Beslutninger skrevet til fil**, ikke bare sagt i chatten: tekniske valg i `decisions.md` (`0d9045e`), og kravendringer i PRD-ens endringslogg (versjon 1.6.0–1.12.1).
- **`/clear` mellom steg**: ett steg eller én story per økt (guiden).
- **Sesjonslogger med prompten ordrett**: 33 fra Mahad og 28 fra David i `.logs/`.
- **`issues.md`** flytter åpne punkter fra én økt til den neste: 109 punkter hos Mahad og 62 hos David, 59 av dem fortsatt åpne 13.12.
- **Review i ny økt av en annen person** enn den som bygde (tabellen over, `.docs/implementation-artifacts/`).
- **Små stories**: 18 stories i 7 epics, hver med egne akseptkriterier (`e80e9bd`).
- **Testsett med fasit**: fem fiktive sett i `testdata/` (`8225887`), brukt både i testene og til å måle prompten.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hva av dette virket for deg, og hva ville du gjort annerledes?

### 2.3 Teknologi

| Område | Valg |
|---|---|
| Server | Node.js 22 og Express 5 |
| Frontend | HTML, CSS og JavaScript uten rammeverk |
| Database | SQLite (`node:sqlite`) |
| KI i appen | Claude Haiku 5.5, med demomodus uten nøkkel |
| Kjøring | Docker Compose |
| Test og CI | `node:test`, Playwright, axe, GitHub Actions |

Valgene står i `decisions.md` og arkitekturen. Fra faglærers `technology.md` tok vi med mock-fallback og `.env.example`, men valgte bort blant annet FastAPI + Next.js og Postgres. Utviklingsverktøyet var Claude Code med BMAD-skills: Opus 5.5 i 260 commits og Sonnet i 154 (`git log`).

### 2.4 Faser

Alle promptene vi brukte, står ordrett under «Oppgave» i sesjonsloggene i `.logs/`. Den planlagte prompten for hvert steg står i steg-for-steg-guiden (`docs/team-app-guide.html`).

#### Fase 1: Planlegging

**Hva som ble gjort.** Brief rev. 2 fikk kjerneflyten, demomodus og testbare suksesskriterier (`f06d18f`). Vi laget fem fiktive testsett med fasit for fem yrker (`8225887`). Så kom PRD med 42 funksjonelle og 22 ikke-funksjonelle krav (`d4a961c`), UX (`5e282c2`), arkitektur (`084e9e7`), stories (`e80e9bd`) og sprintplan (`c57c8aa`). Planleggingen fant feil før de ble kode: KI sa fra om tre UX-tekster som stred mot PRD-en, og en for løs gjenkjenning av testsett ble strammet inn (arkitekturloggen).

**Hvordan brukte dere KI her?**

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvilke spørsmål fra KI endret det du ville bygge?
> - Hva godtok du uten å endre, og hvorfor?
> - Sa du imot KI noe sted i planleggingen?

#### Fase 2: Utvikling

**Hva som ble gjort.** De 18 storyene ble bygget 10. og 11. desember, tre av dem i skyøkter etter en plan David hadde godkjent. Ni code reviews ligger i `.docs/implementation-artifacts/`. Deretter kom kvalitetsarbeidet:

- **Evaluering:** alle krav ble funnet, 85 % fikk riktig status (75 % i dårligste kjøring), og systemprompten gikk til versjon 2 (`docs/evaluering.md`, `d0d80c2`).
- **Sikkerhet:** 0 høye, 1 middels og 6 lave funn. To ble rettet og ett delvis (`docs/sikkerhet.md`).
- **Tilgjengelighet:** axe, tastatur, skjermleser og Lighthouse 100 (`docs/tilgjengelighet.md`).
- **Brukertest:** begge fant et forslag de ville brukt, og ingen så noe oppdiktet (`docs/brukertest.md`).
- **Tester:** 440 node-tester og 149 Playwright-tester, kjørt fra en ny klon (sluttkontroll).

**Hvordan brukte dere KI her?**

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvordan sjekket du at det KI laget, virket?
> - Når stoppet du KI eller valgte noe annet enn den foreslo?
> - Hvordan var skyøktene sammenlignet med økter på egen maskin?

## 3. Utfordringer

### 3.1 Tekniske utfordringer

Fakta fra repoet:

- **Prompt injection:** NFR-10 er ikke oppfylt. I 3 av 3 kjøringer med injisert tekst endret statusen seg på minst ett krav, også etter prompt v2 (`docs/evaluering.md`, PRD 1.12.1).
- **Store PDF-er:** en PDF på 22 000 sider låste serveren. Grensen på 50 sider hjalp, men løste ikke alt (`c3bd9be`, `docs/sikkerhet.md` S1).
- **Linjeskift:** CRLF på Windows ga røde Playwright-tester og fikk appen til å avvise en gyldig annonse (`cb841b0`, `a46477e`).

Her skriver vi om våre egne utfordringer: hva vi selv sto fast på, ikke hva KI-en gjorde feil.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> Beskriv 2-3 konkrete tekniske problemer dere møtte (malen):
> - Problem: Beskriv problemet
> - Løsning: Hvordan løste dere det?
> - KI sin rolle: Hvordan hjalp eller hindret KI dere?
>
> Hjelpespørsmål: Hvilken teknisk utfordring var verst for deg, og hvordan kom du videre? Hva forsto du ikke da det skjedde?

### 3.2 Samarbeid

> «Jeg synes vi brukte tiden godt på planlegging, blant annet gjennom steg-for-steg-guiden. I ettertid ser jeg at vi kunne koordinert arbeidet bedre, men på grunn av tidspresset måtte vi ofte jobbe parallelt. Jeg synes fortsatt at Claude i skyen er en god løsning, men kanskje ikke den mest hensiktsmessige for akkurat dette prosjektet.» (David Chen, KI-loggen seksjon 4)

Det parallelle arbeidet ga flettekonflikter, mest i KI-loggen. KI stoppet og spurte før de ble løst, slik reglene sa (`363abf5`, `2f06a7f`, `c4db713`).

> **[SKRIVES AV MAHAD]**
> - Hvordan opplevde du samarbeidet?
> - Hvordan påvirket det at to medlemmer ikke deltok?
>
> **[SKRIVES AV DAVID]**
> - Vil du legge til noe til sitatet over?

### 3.3 KI-spesifikke utfordringer

KI laget feil som så riktige ut og besto de første testene. Gjennomgangene fant blant annet:

| Feil | Rettelse |
|---|---|
| Sperren mot passordgjetting kunne omgås med samtidige forsøk | `dee8435` |
| Lagrede demosvar påsto ting som ikke sto i CV-en | `1f2c57d` |
| «Dine data» kunne vise «Alle undefined analyser» og slette alt | `b391eae` |
| Et testskript skrev over tallene fra den betalte evalueringen | `4e35cdc` |

Også rettelsene kunne ha feil (`4ffb6ac`), og KI vurderte ett funn som alvorligere enn det var (`6c57742`).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Når stolte du for mye på KI?
> - Hvilken feil ville du ikke ha funnet selv?

### Det som ikke gikk etter planen

- **Tidsplanen:** guiden la byggingen til 7.–10. desember, men den første appkoden kom 10. desember (`docs/team-app-guide.html`, `bc0708f`).
- **NFR-10** er ikke oppfylt (se 3.1).
- **Riktig status mot fasit** ble 85 %: over kravet (80 %), under målet (90 %), og 75 % på det ukjente sett 5 (`docs/evaluering.md`).
- **Bemanning:** to av fire medlemmer deltok ikke og står som «Ikke godkjent» for planene (`godkjenning.md`, risiko R8 i PRD-en).
- **Kjente avvik fra brukertesten** er ikke rettet, blant annet at års erfaring ikke regnes sammen (README, `34a316b`).
- **KI-loggen:** bare én rad hadde commit-hash ved sluttkontrollen, og Claude har skrevet mange av Mahads vurderinger, noe loggen selv opplyser (sluttkontroll).

## 4. Kritisk vurdering av KI

### 4.1 Fordeler

Eksempler fra repoet: spørsmål i planleggingen avdekket motstridende krav, gjennomgangene fant feilene i 3.3, og testene ble skrevet før koden.

> «Jeg syns KI gjorde nytte for seg i både planleggingen, reviewene og omfanget. I forbindelse med planleggingen stilte KI spørsmål og fant motsetningen i PRD og UX som jeg selv ikke hadde fanget opp. Dette bidro til en kvalitetssikring som styrket arbeidet med app-utviklingen. I tillegg gjorde KI uavhengige reviews og oppdaget feil som muligens jeg ikke hadde klart å se. Begge disse gjorde KI mye kjappere enn det jeg hadde klart å gå igjennom, så det var gull verdt.» (Mahad H Jama)

> «I reviewene. KI fant feil som jeg ikke hadde sett selv, og det er raskere enn å lese all koden.» (David Chen)

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Er det flere fordeler enn de du har nevnt?

### 4.2 Begrensninger

Eksempler fra repoet: prompt v2 løste ikke NFR-10 og ga lavere treff på sett 5 (README), og bare den manuelle skjermlesertesten viste at «Analysen er slettet.» ikke ble lest opp (`da6ffba`).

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

`CLAUDE.md` ga KI en avgrenset rolle: gjøre bare oppgaven den får, vise plan og spørre ved tvil. KI skrev koden og mye av dokumentasjonen, mens vi godkjente planer og rettelser, og ingen signerte for andre (`godkjenning.md`). Sporene ligger i commits, `.logs/` og KI-loggen.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvem er ansvarlig for koden når KI har bidratt?
> - Hvordan sikrer man kvalitet når KI genererer kode?
> - Diskuter spørsmål om opphavsrett og intellektuell eiendom

### 5.2 Transparens

I appen er KI-innhold merket «Forslag fra KI», demomodus har et eget banner, og hvert krav vises med sitat og begrunnelse. I prosjektet står promptene ordrett i `.logs/`, systemprompten har versjonsnummer (`docs/ki-prompt.md`), og KI-loggen sier hvem som skrev vurderingene.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Bør det være transparent at KI er brukt?
> - Hvordan dokumenterer man KI sin bidrag?
> - Hva er konsekvensene av å ikke være åpen om KI-bruk?

### 5.3 Påvirkning på læring og kompetanse

Appen gir forslag, ikke et ferdig brev, så studenten må skrive resten selv (PRD). I utviklingen skrev KI koden, mens vi godkjente planer og valgte hvilke funn som skulle rettes.

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvordan påvirker KI-avhengighet fremtidig kompetanse?
> - Hvilke ferdigheter risikerer man å ikke utvikle?
> - Balanse mellom effektivitet og læring

### 5.4 Arbeidsmarkedet

Appen vurderer ATS-relevans og foreslår formuleringer, men skal aldri finne på erfaring (NFR-11). Vi testet den på fem yrker, ikke bare IT (`testdata/`).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvordan kan utbredt KI-bruk påvirke fremtidige jobber i IT?
> - Hvilke roller vil bli viktigere/mindre viktige?
> - Deres refleksjoner om fremtidig karriere i en KI-drevet verden

### 5.5 Datasikkerhet og personvern

I Claude-modus sendes systemprompten, annonsen og CV-teksten til Anthropic uten anonymisering. I demomodus sendes ingenting (`lib/ai/prompt.js`). CV-tekst og resultater lagres kryptert, og `.env`, `data/` og ekte CV-er er ikke i git. Våre egne CV-er fra brukertesten ble aldri delt i chatten med KI-en (`docs/sikkerhet.md`, sluttkontroll).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvilke data delte dere med KI-verktøy?
> - Potensielle risikoer ved å dele kode og data med KI
> - Hvordan skal man tenke på sikkerhet når man bruker KI?

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

All KI går gjennom `analyze()` i `lib/analyze.js`, og koden har siste ord over KI-svaret (sitatsjekk, score, brevforslag). Prosjektet har ingen linter (`package.json`), så kvaliteten er sjekket med tester og code reviews. Disse fant også teknisk gjeld, blant annet kopierte meldingstekster og et stort evalueringsskript (sluttkontroll).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvordan påvirker KI-generert kode langsiktig vedlikehold?
> - Er KI-kode like forståelig som menneskeskrevet kode?
> - Utfordringer med å debugge KI-generert kode

### 6.2 Standarder og beste praksis

Vi fulgte WCAG 2.1 AA, brukte sikkerhets-headere, forberedte SQL-spørringer og en Docker-container som ikke kjører som root. CI kjører testene og starter appen på hver push (`.github/workflows/test.yml`), og `npm audit` viste 0 sårbarheter (`docs/sikkerhet.md`).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Følger KI alltid beste praksis og industristandarder?
> - Eksempler på hvor KI foreslo utdaterte eller dårlige løsninger
> - Viktigheten av å validere KI sine forslag

### 6.3 Fremtidig utvikling

Senere trinn i PRD-en er blant annet DOC/DOCX, annonse som lenke og flere språk. Fra gjennomgangene står bedre vern mot prompt injection, PDF-lesing med tidsgrense og en grense på antall analyser igjen (`docs/sikkerhet.md`, sluttkontroll).

> **[SKRIVES AV MAHAD]**
> **[SKRIVES AV DAVID]**
> - Hvordan tror dere KI vil påvirke programvareutvikling fremover?
> - Hvilke ferdigheter blir viktigere for utviklere?
> - Deres anbefalinger for hvordan man bør bruke KI i utviklingsprosesser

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

*Merknad: Faktadelene er skrevet med hjelp av Claude Code ut fra repoet; refleksjonene er våre egne.*

Ordantall: ca. 2600 (utkast, før refleksjonene er skrevet)
