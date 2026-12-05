# CLAUDE.md med sensorveiledning og regler

## 2026-12-05 kl. 16:31 — Mahad Jama

### Oppgave
Brukerens prompt, ordrett:

````text
Du er context engineer for Team app. Oppdater CLAUDE.md i roten av repoet.

1. Les CLAUDE.md som den er nå. Faglærers avsnitt «## Sesjonslogg» skal stå uendret.
2. Legg OVER det avsnittet inn denne blokken ordrett (alt mellom START og SLUTT, uten de to
   markørlinjene):
----- START -----
# Team app: AI CV- og søknadsassistent (IBE160, G05)

## Kontekst (les bare det oppgaven trenger)
- Brief: .docs/planning-artifacts/briefs/brief-IBE160-2026-09-26/brief.md (gjelder foran addendum.md)
- Faglærers tilbakemelding: samme mappe, tilbakemelding-product-brief.md
- Gruppens beslutninger: .docs/planning-artifacts/decisions.md (stakk, database, Docker, KI-modell)
- BMAD-dokumentene (PRD, UX, arkitektur, epics) lages i .docs/planning-artifacts/.
  Sprintstatus: .docs/implementation-artifacts/sprint-status.yaml
- Fiktive testsett med fasit: testdata/
- architecture/technology.md er faglærers eksempel fra et annet prosjekt. Bare et forslag.

## Sensorveiledning (dette gir karakter)
Prosess og KI-styring 30 % (mange små commits, lagrede prompter, sesjonslogger fra alle) ·
Funksjonalitet 20 % (appen måles mot brief og PRD, og avvik er kardinalfeil) · Design og UX 10 % ·
Kodekvalitet 10 % · Ryddig repo 5 % (ingen hemmeligheter eller byggefiler) · Testing · README
(sensor kjører appen med Docker).

## Regler
- Følg BMAD-rekkefølgen: brief → PRD → UX → arkitektur → epics/stories → sprintplan → kode.
  Ingen appkode før sprintplanen er godkjent av gruppa.
- Stakken står i decisions.md og arkitekturen. Ikke bytt den. Spør før nye pakker legges til.
- Database: SQLite. Kjøring: `docker compose up --build` må alltid virke.
- Appen må virke uten API-nøkkel (demomodus med mock-svar). Testene skal aldri trenge nøkkel eller nett.
- v1 er kjerneflyten fra faglærers tilbakemelding: innlogging, CV som PDF/TXT, annonse som
  innlimt tekst, gap-analyse med synlig begrunnelse (ATS-relevans er en del av den), søknadsbrev i
  forslagsmodus, på norsk. Ikke med i v1: DOC/DOCX, annonse som lenke, tidligere søknader, full
  omskriving, PDF-eksport, flere språk. Ikke legg dem til.
- Personvern: aldri ekte CV-er, .env, data/ eller nøkler i git. Ikke logg CV-tekst.
- Gjør bare oppgaven du får. Vis en kort plan før store endringer. Spør hvis noe er uklart.
- Endres et krav: oppdater PRD først, så UX/arkitektur og stories, så koden.
- Svar på norsk. Si kort hva du gjør og hva du trenger svar på.

## Standard avslutning (gjør alltid når en oppgave er ferdig)
1. Kjør testene (`npm test` når koden finnes). Er noe rødt: rett det, eller forklar hvorfor.
   Push aldri med røde tester.
2. Oppdater dokumentasjon som berøres: README.md, sprint-status.yaml og en ny rad i
   docs/ki-bruk-og-kvalitetssikring.md (dato, hvem, hva vi ba om, hva KI leverte, vår vurdering).
3. Commit i små, forståelige commits: «<story-ID>: <hva>» (f.eks. «1-2: Legg til SQLite»),
   eller «Plan: …», «Dok: …», «Test: …», «Fiks: …», «Prosess: …». Sjekk at .env, data/, nøkler
   og ekte CV-er IKKE er med.
4. Skriv sesjonslogg med sesjonslogg-skillen. Brukerens prompt skal stå ordrett under «Oppgave».
5. `git pull --no-rebase`. Kom det nye endringer, kjør testene igjen. Så `git push`.
   Ved merge-konflikt: stopp, forklar konflikten og spør. Ikke løs den på egen hånd.
6. Aldri: force push, rebase, reset --hard, sletting av grener, endring av gamle commits eller
   falske datoer.
7. Slutt med 3 korte punkter: hva er gjort, testresultat, og hva brukeren selv må gjøre (hvis noe).
----- SLUTT -----
3. Legg til én linje rett under faglærers avsnitt:
   «Gruppens regel: Claude pusher selv som siste punkt i Standard avslutning.»
4. Kontroll: les CLAUDE.md og svar meg med én setning om hva som er med i v1, og hva som IKKE er med.
5. Lag docs/ki-bruk-og-kvalitetssikring.md med overskriftene «1. Slik bruker vi KI»,
   «2. Logg over KI-bruk» (tabell: dato | hvem | hva vi ba om | hva KI leverte | vår vurdering),
   «3. Kvalitetssikring» og «4. Gruppens egen gjennomgang». Fyll inn første rad for dette steget.
6. Commit «Prosess: CLAUDE.md med sensorveiledning og regler». Skriv sesjonslogg med
   sesjonslogg-skillen (denne prompten ordrett under Oppgave). Så git pull --no-rebase og git push.
SLUTT med 3 punkter: hva er gjort, og hva jeg må gjøre.
````

### Plan
- Les CLAUDE.md (CRLF, bare faglærers «## Sesjonslogg»).
- Sett blokken ordrett inn over avsnittet, og legg gruppens push-regel på en egen linje under. Behold CRLF.
- Sjekk med `git diff` at det bare er nye linjer.
- Lag `docs/ki-bruk-og-kvalitetssikring.md` med de fire overskriftene og første rad i loggen.
- Commit, skriv sesjonslogg, kjør `git pull --no-rebase` og `git push`.

### Resultat
- `CLAUDE.md`: blokken står over «## Sesjonslogg», og faglærers avsnitt er uendret (diffen har 0 slettede linjer). Linjen «Gruppens regel: Claude pusher selv …» står rett under avsnittet.
- `docs/ki-bruk-og-kvalitetssikring.md` er laget med de fire overskriftene, og første rad i loggen er fylt inn. Feltet «vår vurdering» står åpent for gruppa.
- Commit `0384616` «Prosess: CLAUDE.md med sensorveiledning og regler».
- Kontroll av v1: med i v1 er innlogging, CV som PDF/TXT, annonse som innlimt tekst, gap-analyse med synlig begrunnelse (inkludert ATS-relevans) og søknadsbrev i forslagsmodus på norsk. Ikke med er DOC/DOCX, annonse som lenke, tidligere søknader, full omskriving, PDF-eksport og flere språk.
- Ingen tester ennå, fordi det ikke finnes kode.

### Åpne punkter
- CLAUDE.md viser til filer og mapper som ikke finnes ennå: `.docs/planning-artifacts/decisions.md`, `testdata/` og `.docs/implementation-artifacts/sprint-status.yaml`.
- CLAUDE.md sier `architecture/technology.md`, men fila ligger i `.docs/planning-artifacts/architecture/technology.md`. Teksten ble beholdt ordrett. Gruppa avgjør om stien skal rettes.
- `.gitignore` har ikke med `data/`, selv om CLAUDE.md sier at data/ aldri skal i git.
- Ny KI-fil ligger i `docs/`, mens resten av dokumentasjonen ligger i `.docs/`. Avklar om det er ønsket.
- Gruppa må fylle inn «vår vurdering» i første rad og avsnitt 4 i `docs/ki-bruk-og-kvalitetssikring.md`.

## 2026-12-05 kl. 16:56 — Mahad Jama

### Oppgave
Brukerens prompt, ordrett:

````text
Gjør disse endringene og følg Standard avslutning:
1. Rett stien til technology.md i CLAUDE.md til .docs/planning-artifacts/architecture/technology.md.
2. Legg data/ inn i .gitignore.
3. KI-dokumentet blir liggende i docs/.
4. Skriv dette ordrett som «vår vurdering» i første rad i docs/ki-bruk-og-kvalitetssikring.md: Sjekket kontrollsvaret: v1-avgrensningen stemmer med faglærers tilbakemelding (én kjerneflyt fra CV og annonse til gap-analyse og søknadsbrev i forslagsmodus). Claude fant tre avvik. Vi rettet stien til technology.md og la data/ i .gitignore. Henvisningene til decisions.md, testdata/ og sprint-status.yaml lar vi stå, fordi filene lages i senere steg. KI-dokumentet blir liggende i docs/.
````

### Plan
- Rett stien i `CLAUDE.md`. Faglærers avsnitt endres ikke.
- Legg `data/` i `.gitignore` under avsnittet om hemmeligheter, og kontroller med `git check-ignore`.
- Sett inn vurderingen ordrett i første rad, og legg til en ny rad for dette steget (Standard avslutning punkt 2).
- Commit, skriv sesjonslogg, kjør `git pull --no-rebase` og `git push`.

### Resultat
- `CLAUDE.md` linje 10 peker nå på `.docs/planning-artifacts/architecture/technology.md`.
- `.gitignore` har fått `data/`. `git check-ignore -v data/x.pdf` bekrefter at mappa ignoreres.
- `docs/ki-bruk-og-kvalitetssikring.md`: vurderingen står ordrett i første rad, og andre rad (dette steget) er lagt til.
- KI-dokumentet blir liggende i `docs/`.
- Commit `cef58ae` «Prosess: Rett sti til technology.md, ignorer data/ og legg inn vurdering».
- Ingen tester, fordi det ikke finnes kode ennå. README og sprint-status.yaml berøres ikke.
- I `issues.md` er punktene om technology-stien, `data/` og plasseringen av KI-dokumentet lukket.

### Åpne punkter
- `decisions.md`, `testdata/` og `sprint-status.yaml` lages i senere steg. Punktet står fortsatt i issues.md.
- Gruppa fyller inn avsnitt 4 og «vår vurdering» i andre rad i `docs/ki-bruk-og-kvalitetssikring.md`.

## 2026-12-05 kl. 16:59 — Mahad Jama

### Oppgave
Brukerens prompt, ordrett:

````text
Slå sammen rad 2 med rad 1 i docs/ki-bruk-og-kvalitetssikring.md, siden rettelsene hører til steg 2. Behold vurderingen i rad 1. Små rettelser i samme steg skal fra nå av ikke få egen rad. Legg denne regelen i Standard avslutning i CLAUDE.md, og følg Standard avslutning.
````

### Plan
- Flett innholdet fra rad 2 inn i kolonnene «Hva vi ba om» og «Hva KI leverte» i rad 1, slett rad 2 og la vurderingen i rad 1 stå urørt.
- Legg regelen inn i punkt 2 i Standard avslutning i `CLAUDE.md`.
- Commit, skriv sesjonslogg, kjør `git pull --no-rebase` og `git push`.

### Resultat
- `docs/ki-bruk-og-kvalitetssikring.md`: én rad for steget. Rettelsene av technology-stien og `data/` står nå i rad 1, og vurderingen der er uendret.
- `CLAUDE.md`, Standard avslutning punkt 2: «Små rettelser i samme steg får ikke egen rad. Før dem inn i raden for steget de hører til.»
- Ny rad i KI-loggen for denne økten ble ikke lagt til, fordi den nye regelen gjør dette til en liten rettelse i samme steg.
- Commit `bd99e69`. Ingen tester, fordi det ikke finnes kode ennå.
- Punktet om vurdering i rad 2 er lukket i issues.md, fordi rad 2 er fjernet.

### Åpne punkter
- `decisions.md`, `testdata/` og `sprint-status.yaml` lages i senere steg (står allerede i issues.md).
- Gruppa fyller inn avsnitt 4 i `docs/ki-bruk-og-kvalitetssikring.md` (står allerede i issues.md).
