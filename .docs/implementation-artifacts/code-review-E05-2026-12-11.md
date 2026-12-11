---
title: "Code review E05 Søknadsbrev og CV-forslag (5-1, 5-2)"
dato: 2026-12-11
reviewer: Mahad Jama (med Claude, bmad-code-review)
bygget_av: David Chen (5-1, 5-2, i sky-økt)
commits: b6cec16..87a2a55 (diff 7d73876..87a2a55, flettet inn i PR #1)
status: rettet og sett over, storyene er satt til done
---

# Code review E05 Søknadsbrev og CV-forslag

## Slik ble det gjort

- H5-gjennomgang med de samme fire uavhengige reviewerne som for E01–E03: Blind Hunter, Edge Case Hunter, Verification Gap og Intent Alignment. I tillegg har vi sjekket NFR-11 og tonen selv.
- Diffen var `7d73876..87a2a55` uten `.logs/` (1158 linjer, 19 filer).
- Fasiten var epicen, storyene 5-1 og 5-2 med planene, PRD-en (FR-32 til FR-35, NFR-11, NFR-14, OQ-6) og EXPERIENCE.md.
- Hvert funn er sjekket mot koden på HEAD (8a66c19). 6-1 har senere endret `public/js/analyse.js`, men ikke delene for E05.
- 5-1 og 5-2 ble bygget i en sky-økt med en innpakning av `playwright.config.js` som ikke ligger i repoet. Derfor ble alt kjørt lokalt på Windows før gjennomgangen:
  - `npm test`: 371 av 371 grønne.
  - `npm run test:e2e`: 62 av 62 grønne, med repoets egen konfigurasjon.
  - `docker compose up --build`: bygger og starter i demomodus. Testbrukeren logger inn, og eksempelanalysen har 6 brevforslag på krav 1, 2, 3, 4, 6 og 8.
  - Ingenting feilet.

### Det du ba oss se ekstra etter

| Sjekk | Resultat |
|---|---|
| Forslag og brevforslag påstår ikke noe som ikke står i CV-en (NFR-11) | I orden i demomodus. Vi sjekket 18 påstander i brevforslagene for sett 1–5 mot `cv.txt`, og alle står i CV-en. Ingen brevforslag i sett 3 nevner truck eller bygger på krav 7 eller 8. Forslagene ved kravene sier hva studenten kan gjøre, ikke hva hen har gjort («Truckførerbevis T1 kan tas som kurs …»). Prompten har en egen regel om at ingenting skal være oppdiktet. I Claude-modus kan bare evalueringen (4-3) sjekke dette, slik PRD-en sier. **To unntak:** A1 (eksempelsvaret) og A3 («Bygger på krav» med krav som mangler). |
| Utkastet består bare av valgte forslag, uten ny KI-tekst | I orden. `lagUtkast()` i `public/js/felles/utkast.js` er en ren funksjon. Den tar bare med de avhukede forslagene, i rekkefølgen i lista, med `trim()` og ett mellomrom mellom. Utkastet lages i nettleseren uten noe KI-kall og lagres ikke. Det er testet i node:test og Playwright. |
| Tonen følger OQ-6, og «Tone: nøytral» vises ærlig for sett 2–5 | Koden er i orden. `velgTone()` lagrer tonen som faktisk ble brukt, og resultatsiden viser den lagrede tonen. Sett 3 og eksempelsvaret er testet. **Sett 2, 4 og 5 er ikke testet gjennom `analyze()`** (R3). |
| KI-tekst er tydelig merket | Forslagene ved kravene står i en KI-boks med «Forslag fra KI», og brevforslagene har én felles KI-boks over seg, slik EXPERIENCE.md sier. **Utkastet har ingen merking** (A5). |
| Ingen nedlasting som .txt og ingen nøkkelord | I orden. Ingen av delene finnes i `lib/`, `public/` eller `test/`. Planene har dem som åpne spørsmål 1–4 (sammen med «redigere» og «malbrev»). De er allerede avgjort: PRD-en og briefen tok nøkkelord ut av v1, gruppa holdt .txt utenfor (KI-loggen 2026-12-10), og EXPERIENCE.md sier at utkastet ikke kan redigeres og at demomodus bruker brevforslagene i mock-svarene. David kan lukke dem i issues.md. |

**Oppsummert:** 5 må avgjøres (avgjort av Mahad og rettet), 6 skal rettes (rettet), 1 utsatt og 13 avvist. Gjennomgangen av rettelsene ga 4 rettelser til (G1–G4) og 8 avviste funn.

Etter alle rettelsene: `npm test` 382 av 382, `npm run test:e2e` 72 av 72, og `docker compose up --build` er «healthy» med 6 brevforslag i eksempelanalysen.

## Må avgjøres (gruppa)

- [x] **A1 – Et eksempelsvar kan bli til et utkast om en annen person.** Avgjort av Mahad 2026-12-11: (a). Rettet i 682245c. [public/js/analyse.js:163-168, mock-svar/eksempel.json]
  - Eksempelsvaret har de samme brevforslagene som sett 1 («Jeg studerer bachelor i IT og digitalisering ved Fjordvik høgskole …»).
  - Laster brukeren opp sin egen CV, får hen eksempelsvaret med M11 over scoren. Likevel kan hen huke av forslagene og kopiere dem som sitt eget utkast. M11 står ikke ved brevforslagene og følger ikke med i utkastet.
  - Det strider mot NFR-11 for brukerens egen CV, selv om svaret er merket som eksempel.
  - **Alternativer:**
    - (a) Vis M11 også rett over brevforslagene. Avhukingen og utkastet blir som før.
    - (b) Vis brevforslagene i eksempelsvaret uten avkrysning og uten utkast, med M11 over.
    - (c) La det være som det er.
  - **Anbefalt:** (a). Det er minst inngrep og bruker en tekst som allerede er godkjent. Brukeren ser advarselen der hen velger forslagene, og demoen av hele flyten virker fortsatt. EXPERIENCE.md oppdateres først.
  - Kilde: egen sjekk.
- [x] **A2 – Et delvis krav kan stå uten formuleringsforslag, og README lover at det alltid har ett.** Avgjort av Mahad 2026-12-11: (a), med M20. PRD 1.11.0. Rettet i 0230933. [public/js/analyse.js:110, lib/ai/schema.js:79, README.md:72]
  - FR-32 sier «et formuleringsforslag ved hvert krav som er delvis dekket».
  - Når sitatsjekken setter et krav ned fra dekket til delvis, har KI-en ikke gitt noe forslag, og kortet viser ingen KI-boks. Det er åpent spørsmål 5 i planen.
  - I Claude-modus godtar skjemaet også `forslag: null` ved delvis og mangler.
  - **Alternativer:**
    - (a) En fast tekst fra appen i stedet for KI-boksen, for eksempel «KI-en ga ikke noe forslag for dette kravet.». Det trenger en ny meldingstekst i EXPERIENCE.md. Teksten er ikke KI-tekst, så den er ikke i strid med NFR-11.
    - (b) Ingen boks, som i dag, men PRD FR-32 og README sier at forslaget kan mangle når sitatsjekken har satt kravet ned.
    - (c) Skjemaet krever forslag ved delvis og mangler, og et svar uten gir nytt forsøk. Det dekker ikke krav som er satt ned.
  - **Anbefalt:** (a). Kortet blir ærlig, og ingen KI-tekst blir diktet opp. README endres så den sier det samme.
  - Kilde: blind-hunter, edge-case-hunter og intent-alignment.
- [x] **A3 – «Bygger på krav 2, 5» vises selv om krav 5 mangler.** Avgjort av Mahad 2026-12-11: (b). PRD 1.11.0 og arkitektur 1.2.6 (1.2.4 før fletten med Davids E04-review). Rettet i 4ea65ed. [lib/analyze.js:62-67]
  - `ryddBrevforslag()` fjerner bare forslag der alle krav mangler. Et forslag på et dekket og et manglende krav blir stående med begge numrene. Testen bekrefter det (`[2, 5]`).
  - Prompten sier «Lag aldri brevforslag om krav som mangler». Peker et forslag på et krav som mangler, kan teksten påstå noe CV-en ikke har. Det gjelder særlig når sitatsjekken har satt kravet ned fordi sitatet ikke fantes.
  - Gjelder bare Claude-modus. Ingen av mock-svarene har dette.
  - **Alternativer:**
    - (a) Ryddingen tar krav som mangler ut av `kravNr`, og forslaget blir stående.
    - (b) Ryddingen fjerner hele forslaget hvis det bygger på et krav som mangler.
    - (c) La det være.
  - **Anbefalt:** (b). Det er strengest mot NFR-11 og stemmer med regelen i prompten. Brukeren mister ett forslag, men får ingen tekst som kan påstå noe som ikke står i CV-en. PRD FR-33 («bare bygger på krav som mangler») og story 5-1 endres først.
  - Kilde: blind-hunter og intent-alignment.
- [x] **A4 – Ingen tom-tilstand når det ikke er noen brevforslag.** Avgjort av Mahad 2026-12-11: (a), med M21. PRD 1.11.0. Rettet i ec8ca0c. Teksten ble gjort nøytral i G1. [public/js/analyse.js:163-168, public/analyse.html:57-77]
  - I Claude-modus kan alle krav mangle, eller sitatsjekken kan sette alle ned til mangler.
  - Siden viser da «Forslag til søknadsbrevet (0)», KI-boksen sier «Huk av det du vil bruke», og utkastet ber brukeren huke av forslag som ikke finnes. «Kopier utkast» står der, men kan ikke brukes.
  - EXPERIENCE.md har ingen tekst for dette.
  - **Alternativer:**
    - (a) En ny meldingstekst i EXPERIENCE.md, for eksempel «Ingen brevforslag. Ingen av kravene i annonsen er dekket i CV-en.» (endret til «Ingen brevforslag for denne analysen.» i G1). Utkastet og «Kopier utkast» skjules.
    - (b) La det være.
  - **Anbefalt:** (a). Det er sjeldent, men nettopp den brukeren som får 0 dekkede krav, trenger en tydelig forklaring.
  - Kilde: blind-hunter og edge-case-hunter.
- [x] **A5 – Utkastet er KI-tekst uten KI-merking.** Avgjort av Mahad 2026-12-11: (a). Rettet i 54bd7a7. [public/analyse.html:67-77]
  - Seksjonen «Utkast» sier bare «Bare teksten i forslagene du har huket av.». KI-merkingen står i boksen over brevforslagene.
  - EXPERIENCE.md krever ingen egen merking av utkastet, men du ba oss se etter at KI-tekst er tydelig merket.
  - **Alternativer:**
    - (a) Hjelpeteksten blir «Bare teksten i forslagene fra KI som du har huket av.». EXPERIENCE.md endres først.
    - (b) Utkastet legges i en KI-boks med «Forslag fra KI».
    - (c) La det være. Boksen rett over sier det allerede.
  - **Anbefalt:** (a). Det er ett ord i én tekst, og merkingen følger utkastet uten en ny boks.
  - Kilde: intent-alignment.

## Skal rettes

Mahad sa ja til å rette alle 2026-12-11. Endringene i kravdokumentene for A1–A5 står i f8bd946 (PRD 1.11.0, EXPERIENCE.md, arkitektur 1.2.6 og storyene). Hver rettelse har en test som var rød før rettelsen, eller som ble rød når koden ble brutt med vilje (R2, R3, R5), og en egen «Fiks:»-commit. R6 gjelder bare dokumentasjon.

- [x] **R1 (middels) – «Kopiert!» kan bli stående på knappen.** Rettet i 53c996b. [public/js/analyse.js:192-221]
  - Hvert klikk stopper tidtakeren først. Bare en vellykket kopiering starter den igjen.
  - Feiler et nytt klikk innen 3 sekunder, står det «Kopiert!» på knappen ved siden av M13b «Kunne ikke kopiere». Det samme skjer hvis brukeren fjerner alle kryss og trykker igjen. Teksten blir stående til neste vellykkede kopiering.
  - Endres avkrysningen, nullstiller `oppdater()` verken knappen eller den skjulte statusregionen. Knappen kan da si «Kopiert!» om et utkast som ikke er kopiert.
  - **Retting:** én funksjon som setter knappen tilbake til «Kopier utkast» og tømmer statusen. Den kalles først i hvert klikk og i `oppdater()`.
  - **Test:** i `utkast.spec.js`, kopier og så et nytt klikk som feiler innen 3 s, og kopier og så endret avkrysning.
  - Kilde: blind-hunter, edge-case-hunter og verification-gap.
- [x] **R2 (middels) – Ingen test for at avhukingen ikke sender noe til serveren.** Rettet i a1e8f28. [test/e2e/utkast.spec.js]
  - «Must not change» i 5-2 sier at avhuking og utkast ikke lagres på serveren. Planen sier selv at dette bare er lest i koden og ikke testet.
  - **Retting:** test som teller forespørsler til `/api/` mens boksene hukes av, krysses ut og utkastet kopieres. Antallet skal være 0.
  - Kilde: blind-hunter og intent-alignment.
- [x] **R3 (middels) – Tonen for sett 2, 4 og 5 er ikke testet gjennom `analyze()`.** Rettet i 122246c. [test/unit/brevforslag.test.js]
  - OQ-6 sier at sett 2–5 alltid gir «Tone: nøytral». I dag testes bare sett 3 og eksempelsvaret med en annen tone. For de andre settene er bare dataene sjekket (`mock-svar.test.js`).
  - **Retting:** test for sett 2, 3, 4 og 5 med tone `formell` og `personlig`. Hver skal gi `tone: 'noytral'` og bare brevforslag fra `noytral`.
  - Kilde: intent-alignment.
- [x] **R4 (lav) – Samme kravnummer kan stå to ganger, og numrene kan stå i feil rekkefølge, i «Bygger på krav».** Rettet i a7f7177. [lib/analyze.js:66]
  - Skjemaet godtar `kravNr: [2, 2]` og `[5, 2]`, og siden viser «Bygger på krav 2, 2» eller «5, 2». Gjelder bare Claude-modus.
  - **Retting:** `ryddBrevforslag()` fjerner like numre og sorterer dem.
  - **Test:** unit-test med en stub.
  - Kilde: edge-case-hunter.
- [x] **R5 (lav) – Ingen test for at KI-tekst vises som tekst og ikke som HTML.** Rettet i 83df90a. [public/js/analyse.js:110, 155]
  - Koden bruker `textContent` overalt, men det er ikke testet for forslagene og brevforslagene. De er KI-tekst og kan påvirkes av prompt injection i CV-en eller annonsen.
  - **Retting:** e2e-test som bytter ut svaret fra `GET /api/analyser/:id` (`page.route`) med `<img src=x onerror=…>` i et forslag og et brevforslag. Teksten skal vises bokstavelig, og ingen `img` skal lages.
  - Rettelsen er bare en test, så den sjekkes ved å bryte koden med vilje.
  - Kilde: blind-hunter.
- [x] **R6 (lav) – Planen for 5-1 peker på feil testfil og nevner en nettlesertest som ikke finnes.** Rettet i 346a418. [story-forslag-per-krav-og-brevforslag-i-valgt-tone-plan.md]
  - Planen sier at 5-1-testene ligger i `test/unit/analyze.test.js`. De ligger i `test/unit/brevforslag.test.js`.
  - I tabellen brukes navnet `brevforslag.test.js` både om unit-testen og om API-testen.
  - Under «Valg» står det at eksempelsvaret er testet i nettleseren. Det er bare testet i node:test.
  - **Retting:** skriv hele stier og fjern påstanden om nettleseren.
  - Kilde: blind-hunter, edge-case-hunter og verification-gap.

## Utsatt (føres i issues.md)

- [x] **U1 – I KI-loggen er «Vår vurdering» for 5-1 og 5-2 skrevet av KI, og ikke av et menneske.** [docs/ki-bruk-og-kvalitetssikring.md, radene for 5-1 og 5-2]
  - Teksten der er «Kjørt i sky-økt med forhåndsgodkjent plan. David må lese …». KI satte også `refined: true` selv, etter forhåndsgodkjenningen.
  - Denne gjennomgangen er gruppas vurdering av koden, og den får en egen rad. Bare David kan skrive sin egen vurdering av hva han ba om og fikk, så det gjør David.

## Gjennomgang av rettelsene

Blind Hunter og Edge Case Hunter leste bare diffen for rettelsene (8a66c19..54bd7a7, 659 linjer). Mahad sa ja til å rette G1–G4 2026-12-11.

- [x] **G1 (middels) – M21 kunne si noe som ikke var sant.** Rettet i d616352. [lib/messages.js, EXPERIENCE.md M21, story 5-2]
  - Lista kan være tom selv om CV-en dekker krav: når KI-en ikke ga brevforslag, eller når A3 har fjernet alle fordi hvert forslag også bygger på et krav som mangler. «Ingen av kravene i annonsen er dekket i CV-en» var da usant. A4-testen brukte sett 1, som har 5 dekkede krav.
  - **Retting:** den nøytrale teksten «Ingen brevforslag for denne analysen.». PRD-en sier bare «en fast tekst» og er ikke endret.
  - Kilde: blind-hunter og edge-case-hunter.
- [x] **G2 (lav) – R1 var bare delvis løst.** Rettet i 74f8351. [public/js/analyse.js]
  - En kopiering som ikke var ferdig, kunne fortsatt skrive «Kopiert!» etter at avkrysningen var endret, eller ved siden av M13b fra et nytt klikk.
  - **Retting:** et nummer per kopiering, så bare den siste får skrive status. To e2e-tester med en utklippstavle som testen slipper selv.
  - Kilde: blind-hunter og edge-case-hunter.
- [x] **G3 (lav) – Testhjelperen og toppkommentaren fulgte den gamle regelen.** Rettet i 802a48a. [test/unit/brevforslag.test.js, lib/analyze.js:8]
  - `sjekkBrevforslag` sjekket `some` i stedet for `every`, og toppkommentaren i `analyze.js` sa «bare bygger på krav som mangler». Sjekket ved å bryte ryddingen med vilje (2 røde).
  - Kilde: edge-case-hunter.
- [x] **G4 (lav) – Dokumentene sporet ikke endringene riktig.** Rettet i 19f847e. [arch-spine-cv-assistent.md, ux-system-cv-assistent/decisions.md]
  - Raden for arkitektur 1.2.4 sto over 1.2.3. Etter fletten med Davids review av E04 er raden 1.2.6, fordi David brukte 1.2.4 og 1.2.5. M20, M21, M11 over brevforslagene og teksten fra A5 manglet i endringstabellen i UX-beslutningene, selv om EXPERIENCE.md sier at meldingstekstene er godkjent der.
  - Kilde: blind-hunter.

| Avvist i gjennomgangen av rettelsene | Hvorfor |
|---|---|
| `ryddBrevforslag` beholder et forslag med tom `kravNr` (`[].every` er `true`) | Kan ikke skje. `mock-svar.test.js` krever kravnumre i mock-dataene, og skjemaet krever dem fra Claude. |
| Hovedsetningen i FR-33 («ett per krav») sier imot ryddingen | Ryddingen fjerner bare forslag som allerede bryter regelen i prompten («Lag aldri brevforslag om krav som mangler»). |
| «Hopp til brevutkast» blir stående når det er 0 forslag | Lenken går til overskriften, der M21 forklarer hvorfor det ikke er noen. |
| Meldingstesten leser ikke EXPERIENCE.md | De andre meldingstestene (`validate.test.js`, `cv-text.test.js`) er skrevet på samme måte. |
| Mockupen viser ikke A1, A2 og A4 | Mockupen viser sett 1-flyten, og der finnes ingen av de tilstandene. |
| `eksempelId` har et forvirrende navn | Navnet var der før, og flere spec-filer bruker det. |
| Gamle lagrede analyser er ikke ryddet på nytt | Avvist i hovedgjennomgangen. |
| Storyene sporer ikke testene for R1–R5 | Planfilene sporer dem (avsnittet «Code Review»). |

## Avvist

| Funn | Hvorfor avvist |
|---|---|
| Testresultatene fra sky-økten kan ikke gjenskapes (innpakning av Playwright) | Kjørt lokalt med repoets egen konfigurasjon: 371/371 og 62/62, og Docker virker. |
| Analyser lagret før 5-1 er ikke ryddet | Gjelder bare Claude-analyser i utvikleres egne databaser fra én dag. Sensor starter med en tom database, og eksempelanalysen seedes gjennom `vurder()`. Rydding ved lesing ville gitt ekstra kode. |
| Et forslag som er tomt etter `trim()`, gir doble mellomrom | Kan ikke skje. Skjemaet krever tekst i brevforslag (`harTekst`), og mock-svarene har tekst. |
| README og PRD lover «ett brevforslag per dekket eller delvis krav», men koden sikrer det ikke | README sier det samme som PRD FR-33. At Claude følger det, sjekkes i evalueringen, slik sporingstabellen i PRD-en sier. |
| NFR-11 håndheves bare på kravnumre, ikke på innholdet | Koden kan ikke vurdere innholdet. PRD-en legger det til evalueringen med ekte modell (4-3). Den delen som kan rettes i koden, er A3. |
| Neste steg og formuleringsforslag har samme etikett | Følger EXPERIENCE.md: begge er en KI-boks med «Forslag fra KI». |
| Playwright for sett 1 bruker den seedede analysen og ikke skjemaet | Seedingen og ruten går gjennom samme `vurder()`. API-testen dekker ruten for sett 1, og e2e dekker visningen. |
| Skjøre e2e-tester (felles testbruker, `findLast`, kopiert innlogging) | Hver e2e-kjøring har en ny datamappe (`mkdtemp` i `playwright.config.js`). Innloggingen er skrevet på samme måte i 8 spec-filer fra før. |
| Ny `:root`-blokk i `app.css` og overskrifter rett i `analyse.html` | Følger mønsteret i filene: andre overskrifter står rett i HTML-en, og `app.css` hadde flere `:root`-blokker fra før. |
| «Bygger på krav …» er ikke sortert i mock-dataene | Mock-dataene er sortert. Feilen gjelder bare Claude-modus (R4). |
| At «Prosess» ble gjort i sky-økt med forhåndsgodkjenning | CLAUDE.md krever at gruppa godkjenner sprintplanen, og det er gjort. David godkjente planen for storyen. KI-loggen er U1. |
| Verification Gap: ingen hull for de sporede ID-ene | Ikke et funn. Hver ID har en test som ville sett en feil. |
| Planen for 5-2 sier at M13a står i 3 s | Samme feil som R1. Den rettes der. |
