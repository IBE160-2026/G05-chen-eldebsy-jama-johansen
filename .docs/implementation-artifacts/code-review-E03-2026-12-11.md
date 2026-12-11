---
title: "Code review E03 CV og annonse (3-1, 3-2, 3-3)"
dato: 2026-12-11
reviewer: Mahad Jama (med Claude, bmad-code-review)
bygget_av: Mahad H Jama (3-1), David Chen (3-2, 3-3)
commits: 7fecbae..3ac2501 (3-1) og 8a95328..cb92437 (3-2, 3-3), uten commitene for 2-3 og 6-2 som ligger imellom
status: rettet og sett over, storyene er satt til done
---

# Code review E03 CV og annonse

## Slik ble det gjort

- H5-gjennomgang med de samme fire uavhengige reviewerne som for E01 og E02: Blind Hunter, Edge Case Hunter, Verification Gap og Intent Alignment.
- Diffen var de to commit-rekkene for E03 (1712 linjer). Commitene for 2-3 og 6-2 som ligger imellom, var ikke med.
- Fasiten var epicen, storyene 3-1, 3-2 og 3-3 med planene, PRD-en, EXPERIENCE.md og arkitekturen (AD-5, AD-11, API).
- Hvert funn er sjekket mot koden på HEAD (df7dff0). Senere stories (4-1, 4-2, 6-1) har endret `lib/routes/analyser.js` og `public/js/ny-analyse.js`, så noen funn var allerede rettet.
- Appen lytter bare på 127.0.0.1 (AD-13). Funn som krever en angriper på nettet, er derfor vurdert som lave eller utsatt.
- Testene før gjennomgangen:
  - `npm test`: 366 av 366 grønne.
  - `npm run test:e2e`: 56 av 58. De to som feiler, ligger i `test/e2e/ny-analyse.spec.js` (FR-19, linje 19, og FR-21, linje 64). Grunnen er at `core.autocrlf=true` sjekker ut `testdata/*.txt` med CRLF, mens nettleseren gjør linjeskiftene i et tekstfelt om til LF. Feilen ligger i testmiljøet, ikke i appen. Den rettes i R5.

### Avvik fra PRD-en (prompten fra guiden ble brukt i 3-2 og 3-3)

| Sjekk | Resultat |
|---|---|
| Ingen nøkkelord (ikke med i v1) | I orden. Ingen nøkkelord i `lib/`, `public/` eller `test/`. Davids logg sier at det ble holdt utenfor med vilje. |
| Ingen `sprint-status.yaml` | I orden. Fila finnes ikke. Storyene står i ticket-strukturen, og prompten ble tolket slik CLAUDE.md sier. |
| Demomodus bruker fasit-svar, ikke ordlikhet | I orden. `lib/testset.js` gjenkjenner settene med eksakt tegnavtrykk (AD-5) og gir det faste mock-svaret. Det er ingen likhetsmåling. |
| Mobil er 360 px, ikke 375 px | I orden. «375» finnes ingen steder. 3-3 ble sett på 360 px, og testen for 360 px hører til 7-1. |
| Tone etter OQ-6 | I orden. `mock-svar/sett-1.json` har alle tre tonene, og sett 2–5 og `eksempel.json` har bare nøytral. `velgTone()` faller tilbake til nøytral, og ruten avviser ukjent tone (FR-22). |

**Oppsummert:** 2 må avgjøres (avgjort og rettet), 7 skal rettes (rettet), 10 utsatt (8 fra gjennomgangen og 2 fra gjennomgangen av rettelsene), 13 avvist. Gjennomgangen av rettelsene ga 5 rettelser til.

## Må avgjøres (gruppa)

- [x] **A1 – Når sesjonen har gått ut, sender ikke «Ny analyse» brukeren til «Logg inn».** Avgjort av Mahad 2026-12-11: (a). Rettet i de4b5ab. [public/js/ny-analyse.js:175-179]
  - Gir `POST /api/analyser` 401, viser skjemaet «Du må logge inn.» i feilboksen og blir stående.
  - EXPERIENCE.md (State patterns, «Utløpt sesjon») sier at brukeren skal sendes til «Logg inn» med M15. `historikk.js` og `analyse.js` sender videre ved 401.
  - Hvis brukeren sendes videre, forsvinner annonsen som er limt inn. FR-19 gjelder avvist input, ikke utløpt sesjon, men hensikten er den samme.
  - **Alternativer:**
    - (a) Send til `/logg-inn` ved 401, som på de andre sidene og som UX-en sier.
    - (b) Bli stående, men vis M15 med en lenke til «Logg inn», så brukeren kan kopiere annonsen først. EXPERIENCE.md må da oppdateres.
    - (c) La det være som det er.
  - **Anbefalt:** (a). Det er det UX-en sier og det de andre sidene gjør, og det er et lite inngrep. Annonsen må limes inn på nytt etter 8 timer uten aktivitet, og det går an å leve med.
  - Kilde: blind-hunter.
- [x] **A2 – AD-11 og koden er uenige om logging av skadet PDF og om filnavnet.** Avgjort av Mahad 2026-12-11: (a), fordi filnavnet kan inneholde brukerens navn. Rettet i ac7cd3d (arkitektur 1.2.3). [lib/cv-text.js:110, lib/routes/analyser.js:77]
  - AD-11 sier at feilen fra en skadet PDF skal «logges uten filinnhold». Koden logger ingenting, og kommentaren sier at det er med vilje.
  - AD-11 sier at filnavnet brukes til visning og gjøres om til UTF-8. `filnavnUtf8()` kjøres, men navnet blir aldri vist, lagret eller sendt tilbake. Testen med «CV Åse Ødegård.pdf» ville derfor gått gjennom uten omgjøringen også.
  - **Alternativer:**
    - (a) Rett AD-11 etter koden: ingen logging av PDF-feil, og filnavnet brukes ikke. Omgjøringen kan bli stående, så navn med æøå fortsatt er trygge den dagen navnet tas i bruk.
    - (b) Rett koden etter AD-11: logg en hendelse `pdf_uleselig` uten innhold, og vis filnavnet (for eksempel i skjemaet eller resultatet).
  - **Anbefalt:** (a). Å vise filnavnet er ikke et krav i PRD-en. At ingenting logges, er tryggest for NFR-3.
  - Kilde: blind-hunter og intent-alignment.

## Skal rettes

Mahad sa ja til å rette alle 2026-12-11. Hver rettelse har en test som var rød før rettelsen eller når koden ble brutt med vilje, og en egen «Fiks:»-commit. Unntaket er R7 og A2, som bare gjelder dokumentasjon.

- [x] **R1 (middels) – Linjeskift i annonsen telles dobbelt på serveren.** Rettet i a46477e. [lib/validate.js:35-36, lib/routes/analyser.js:97, public/js/ny-analyse.js:3]
  - Når skjemaet sendes, gjør nettleseren hvert linjeskift i tekstfeltet om til CRLF. Dette er sjekket i Chromium: `FormData` med «a\nb\nc» blir sendt som «a\r\nb\r\nc».
  - Nettleseren teller med LF og serveren med CRLF. En annonse på 9 950 tegn med 60 linjer godtas derfor i nettleseren, men serveren avviser den med M4. Annonsen lagres også med CRLF.
  - Toppkommentaren i `ny-analyse.js` sier at grensene er de samme som på serveren, og det stemmer altså ikke.
  - **Retting:** gjør `\r\n` og `\r` om til `\n` i `validerAnnonse` og før annonsen lagres. Test i `validate.test.js` og i `ny-analyse.test.js`: en annonse som er 10 000 tegn med LF, sendes med CRLF og gir 201.
  - Kilde: edge-case-hunter, sjekket i nettleseren.
- [x] **R2 (lav, først vurdert som middels) – Skjemaet kan sende annonsen og filnavnet i URL-en.** Rettet i 6c57742. [public/ny-analyse.html:31]
  - `<form id="analyse-skjema">` har verken `method` eller `action`. Trykker brukeren «Analyser» før modulen er lastet, eller hvis JavaScript feiler, sender nettleseren en GET til `/ny-analyse?cv=<filnavn>&annonse=<hele annonsen>&tone=…`.
  - Annonsen og filnavnet (ofte med navnet til brukeren) havner da i adresselinja og i nettleserhistorikken, og skjemaet virker ikke.
  - **Rettet vurdering:** først skrev vi at URL-en også havner i app-loggen. Det stemmer ikke. `lib/log.js` skriver bare felt fra en hviteliste, og `ruteUtenId()` fjerner spørrestrengen. Derfor er funnet lavt, ikke middels. Commitmeldingen for 6c57742 sier «og loggen». Den er ikke endret, fordi gamle commits ikke endres.
  - **Retting:** `method="post" action="/api/analyser" enctype="multipart/form-data"`. Uten JavaScript går skjemaet da til API-et, og ingenting havner i URL-en. Testen ligger i `test/e2e/uten-js.spec.js`: uten JavaScript er innsendingen en POST med multipart til `/api/analyser`, og annonsen står ikke i URL-en. Den var rød (GET) før rettelsen.
  - Kilde: edge-case-hunter.
- [x] **R3 (lav) – Telleren viser et annet tall enn grensen, og verdien testes ikke.** Rettet i 2e0cdc8. [public/js/ny-analyse.js:97-98, public/ny-analyse.html:50, test/e2e/ny-analyse.spec.js:50]
  - Telleren teller teksten uten trim, mens nettleseren og serveren trimmer før de sjekker. Den kan vise «100 / 10 000 tegn» samtidig som brukeren får M3.
  - EXPERIENCE.md sier «1 284 / 10 000 tegn (minst 100)». «(minst 100)» mangler.
  - Testen ser bare etter «/ 10 000 tegn», som står i HTML-en fra start. Den blir grønn selv om telleren aldri oppdateres.
  - **Retting:** tell med `antallTegn()` og bruk teksten fra EXPERIENCE.md. Test: telleren har riktig tekst etter innliming og etter «Prøv med eksempel».
  - Kilde: blind-hunter, verification-gap og edge-case-hunter.
- [x] **R4 (middels) – Ruten er ikke testet med 10 000 tegn som tar mer enn én byte, eller med multers feltgrense.** Rettet i aef535f. [lib/routes/analyser.js:45, 54-55]
  - Den eneste grensetesten bruker `'a'.repeat(10_000)`, altså 10 000 byte. Settes `fieldSize` ned til for eksempel 16 kB, blir en gyldig annonse med æøå eller emoji avvist med M4, og ingen test blir rød.
  - Grenen `LIMIT_FIELD_VALUE` gir M4 med `felt: 'annonse'`, men ingen test går gjennom den.
  - **Retting:** to tilfeller i `ny-analyse.test.js`. 10 000 emoji (40 kB) gir 201, og en annonse over 200 kB gir 400 `annonse_for_lang` med `felt: 'annonse'` uten KI-kall. Rettelsen er bare tester. De sjekkes ved å bryte koden med vilje.
  - Kilde: verification-gap.
- [x] **R5 (middels) – `ny-analyse.spec.js` feiler på Windows og kan feile når testene kjører samtidig.** Rettet i cb841b0. [test/e2e/ny-analyse.spec.js:9, 74-76, .gitattributes]
  - CRLF: se over. Rettes med `testdata/** text eol=lf` i `.gitattributes`, så testdata alltid sjekkes ut med LF.
  - Telling: FR-21-testen ser at antallet analyser for testbrukeren har økt med én, og leser `analyser[0]`. `resultat.spec.js`, `brevforslag.spec.js` og `utkast.spec.js` lager analyser for den samme brukeren på samme server i andre workers. **Retting:** hent analysen med id-en fra URL-en i stedet for å telle.
  - Kilde: egen kjøring og blind-hunter.
- [x] **R6 (lav) – Testen «også med endelsen .pdf» tester ikke endelsen.** Rettet i 6a30ab7. [test/unit/cv-text.test.js:84-86]
  - Testen kaller `hentCvTekst(innhold, { filnavn: 'cv.pdf' })`, men funksjonen tar bare imot bufferen. De tre kallene er altså det samme kallet.
  - **Retting:** fjern argumentet og gi testen en tittel som sier hva den tester. Legg til et rutetilfelle med `.docx` sendt som `cv.pdf` og sjekk FR-13-teksten (i dag er det bare PNG, og bare `kode` sjekkes).
  - Kilde: blind-hunter, verification-gap og edge-case-hunter.
- [x] **R7 (lav) – API-tabellen i arkitekturen mangler to feil fra ruten.** Rettet i 3b7562a (arkitektur 1.2.2). [arch-spine-cv-assistent.md:508]
  - `POST /api/analyser` gir også `400 ugyldig_tone` (FR-22, 3-3) og `400 ugyldig_foresporsel` (eksempel som ikke er sett 1, eller eksempel sammen med en fil). Ingen av dem står i tabellen.
  - **Retting:** legg dem inn i tabellen.
  - Kilde: intent-alignment.

## Utsatt (føres i issues.md)

- [x] **U1 – PDF-uttrekket har ingen grense for antall sider eller tid.** [lib/cv-text.js:69-90] En laget PDF under 5 MB kan holde hovedtråden opptatt. Appen lytter bare på 127.0.0.1 (AD-13), og brukeren må være innlogget. En tidsgrense eller et tak på antall sider kan legges inn senere.
- [x] **U2 – En «TXT» med NUL og andre kontrolltegn godtas.** [lib/cv-text.js:116-118] Den er gyldig UTF-8, og et eksempel er UTF-16 uten BOM med bare ASCII. Den gir søppeltekst, ikke feil. Kan stoppes med en sjekk av kontrolltegn.
- [x] **U3 – En PDF med byte foran `%PDF-` får FR-13-teksten i stedet for å bli lest.** [lib/cv-text.js:105] Slike filer er sjeldne. AD-11 krever `%PDF-` først.
- [x] **U4 – Et ødelagt multipart-skjema gir 500 i stedet for 400.** [lib/routes/analyser.js:52, lib/app.js:92-106] Feil fra busboy har ingen status. En vanlig nettleser sender ikke slike skjemaer.
- [x] **U5 – Grensene og «Noe gikk galt. Prøv igjen.» er kopiert inn i klienten.** [public/js/ny-analyse.js:12-15] Teksten er skrevet rett inn i seks filer (app.js, analyse.js, skjema.js, slett-alle.js, historikk.js, personvern.js) og gjelder altså mer enn E03. Tas samlet, for eksempel i 7-1: legg teksten i `lib/messages.js`, og lag en test som sammenligner grensene i klienten med serverens.
- [x] **U6 – Noen tester mangler.** `skadet.pdf` og Latin-1 sendes ikke gjennom ruten (FR-20). Når serveren avviser annonsen, testes ikke fokus og tone i nettleseren. 413 i nettleseren testes ikke.
- [x] **U7 – Davids sesjonslogg for 3-2 og 3-3 gjengir den første prompten med egne ord.** [.logs/david-chen/989-…md] CLAUDE.md krever den ordrett. Bare David har den, så David må rette det.
- [x] **U8 – Uverifisert: et låst skjema kan komme tilbake med «Tilbake»-knappen (bfcache) eller etter omlasting i Firefox.** [public/js/ny-analyse.js:116-132] Låsingen kom med 4-2, ikke E03. Sjekkes i nettleseren i 7-2 (tastatur og flyt).
- [x] **U9 – M15 vises aldri når et API-kall får 401.** [lib/auth.js:39-42, public/js/ny-analyse.js, historikk.js, analyse.js] API-et skiller ikke mellom utløpt og manglende sesjon, og alle sidene sender til `/logg-inn` uten `?utlopt=1`. Dette gjelder flere epicer. Funnet i gjennomgangen av rettelsene.
- [x] **U10 – En CV i TXT med CRLF får `\r` talt med i grensen på 15 000 tegn.** [lib/validate.js:avkortCv] En Windows-fil kan derfor bli kuttet og få M5 litt for tidlig, og den lagres med CRLF. Det er samme type feil som R1, men for CV-en. Funnet i gjennomgangen av rettelsene.

## Avvist

| Funn | Hvorfor avvist |
|---|---|
| `POST /api/analyser` har ingen try/catch rundt `analyze()` | Rettet i 4-2 (analyser.js:99-107), og Express 5 fanger feil i async-handlere. |
| Ingen ventetilstand mens analysen pågår | Kom i 4-2: spinner, `aria-busy` og ventetekst. |
| README lover M5, men ingen side viser den | `analyse.js:56` viser M5 siden 4-1. |
| `aiClient` er `null` i Claude-modus | `server.js:50-56` lager Claude-klienten. |
| Appen starter ikke uten `testdata/` | Med vilje. `.dockerignore` beholder `testdata/`, og `testset.js` trenger mappa uansett (FR-3). |
| «Prøv med eksempel» overskriver annonsen | Det er det FR-21 ber om («fyller inn»). |
| En endret eksempelannonse gir eksempelsvaret | Riktig etter FR-4. Teksten er ikke lenger et testsett. |
| Spionen sitter bare på mock-veien | Ruten sjekker alt før `analyze()` uansett modus. Testen viser at `analyze()` ikke kalles. |
| Filen står igjen når nettleseren selv finner en feil | Bedre enn kravet. Storyen sier bare at den må velges på nytt når nettleseren har mistet den. |
| `felt: 'tone'` har ikke noe element med `id="tone"` | Skjemaet kan bare sende de tre tonene. Feilboksen viser meldingen hvis det skjer likevel. |
| `ugyldigTone` står ikke i EXPERIENCE.md | Valgt og forklart i planen for 3-3. Brukeren kan ikke få den fra skjemaet. |
| Feilbehandleren kan logge CV-tekst | Den logger bare kode, rute og status (app.js:30-42, 92-106). |
| Planen og loggen for 3-1 er uenige om filer med bare mellomrom | Det er samme valg, sagt kortere i loggen. KI-loggraden for 3-3 har også en vurdering mot akseptkriteriene. |

## Gjennomgang av rettelsene (punkt 7)

- To nye, uavhengige reviewere (Blind Hunter og Edge Case Hunter) gikk gjennom bare diffen for rettelsene (df7dff0..de4b5ab, 380 linjer). Hvert funn er sjekket mot koden.
- **Rettet:**

| Funn | Rettelse |
|---|---|
| `.gitattributes` gjelder bare nye utsjekkinger, så eksisterende kloner har fortsatt CRLF i testdata og røde tester (R5) | `ny-analyse.spec.js` gjør annonsen om til LF selv. Sett rød med CRLF i `annonse.txt` og grønn etter rettelsen. d2deb85 |
| A1 var bare rettet for «Analyser». «Prøv med eksempel» viste «Noe gikk galt» ved 401 | Sender også til «Logg inn», med test som var rød først. Testkommentaren sier nå at Mahad avgjorde A1, som rapporten og arkitekturen. ee60ef4 |
| CRLF-testen i API-et sendte LF og stolte på at `FormData` i Node gjør det om til CRLF (R1) | Sender CRLF direkte. Sett rød uten `normaliserAnnonse`. d4f309d |
| Telleren ble bare testet mot en kopi av formelen i koden (R3) | Faste verdier: «0 / 10 000 tegn (minst 100)» fra start, og «1 284» for tekst med mellomrom rundt. Sett rød med telling uten trim. d4f309d |
| Kommentaren i `uten-js.spec.js` sa at app-loggen skriver URL-en (R2) | Rettet. App-loggen fjerner spørrestrengen. d4f309d |
| `ugyldig_foresporsel` gjelder også skjemaer multer avviser (R7) | API-tabellen er utvidet. 82adffd |

- **Utsatt:** U9 og U10 over.
- **Avvist:**

| Funn | Hvorfor avvist |
|---|---|
| Uten JavaScript får brukeren rå JSON fra `/api/analyser` | Hele appen krever JavaScript (innlogging, historikk, resultat). R2 skulle hindre at annonsen havner i URL-en, og det gjør den. |
| Ved 401 forsvinner annonsen som er limt inn | Valgt i A1. Det skjer bare etter 8 timer uten aktivitet. |
| Omgjøringen av filnavnet er død kode, og story 3-2 sier «før det brukes» | Avgjort i A2: den blir stående, så navn med æøå er trygge. Navnet vises, lagres og logges ikke. |
| MIME-typen `application/pdf` er ikke testet | Ruten leser aldri `mimetype` (sjekket med grep). |
| Annonsen normaliseres to ganger i ruten | Billig, og det er klart i koden. |
| DOCX- og PNG-bytene finnes i to testfiler | Lavt. Det er små faste byte-rekker. |
| KI-logg, tickets og rapporten var ikke i git ennå | Kommer i standard avslutning. |

- **Testene etterpå:** `npm test` 371 av 371, `npm run test:e2e` 62 av 62.
