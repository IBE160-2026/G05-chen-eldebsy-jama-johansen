# Team app: AI CV- og søknadsassistent (IBE160, G05)

## Kontekst (les bare det oppgaven trenger)
- Brief: .docs/planning-artifacts/briefs/brief-IBE160-2026-09-26/brief.md (gjelder foran addendum.md)
- Faglærers tilbakemelding: samme mappe, tilbakemelding-product-brief.md
- Gruppens beslutninger: .docs/planning-artifacts/decisions.md (stakk, database, Docker, KI-modell)
- BMAD v7 (`active_initiative = "planning-artifacts"` i _bmad/config.toml): hvert BMAD-dokument
  (PRD, UX, arkitektur, epics) får sin egen undermappe under .docs/planning-artifacts/,
  f.eks. .docs/planning-artifacts/prd-<navn>/prd-<navn>.md.
- Sprintstatus: BMAD v7 sin ticket-struktur (epics/stories med tickets.toml under
  .docs/planning-artifacts/), ikke sprint-status.yaml. Der vår steg-for-steg-guide (docs/team-app-guide.html) eller denne fila sier
  sprint-status.yaml, betyr det ticket-strukturen. Status: `uv run _bmad/method/scripts/tickets.py status`
- Fiktive testsett med fasit: testdata/
- .docs/planning-artifacts/architecture/technology.md er faglærers eksempel fra et annet prosjekt. Bare et forslag.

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
2. Oppdater dokumentasjon som berøres: README.md, ticket-strukturen (status på story/epic) og en ny rad i
   docs/ki-bruk-og-kvalitetssikring.md (dato, hvem, hva vi ba om, hva KI leverte, vår vurdering).
   Små rettelser i samme steg får ikke egen rad. Før dem inn i raden for steget de hører til.
3. Commit i små, forståelige commits: «<story-ID>: <hva>» (f.eks. «1-2: Legg til SQLite»),
   eller «Plan: …», «Dok: …», «Test: …», «Fiks: …», «Prosess: …». Sjekk at .env, data/, nøkler
   og ekte CV-er IKKE er med.
4. Skriv sesjonslogg med sesjonslogg-skillen. Brukerens prompt skal stå ordrett under «Oppgave».
5. `git pull --no-rebase`. Kom det nye endringer, kjør testene igjen. Så `git push`.
   Ved merge-konflikt: stopp, forklar konflikten og spør. Ikke løs den på egen hånd.
6. Aldri: force push, rebase, reset --hard, sletting av grener, endring av gamle commits eller
   falske datoer.
7. Slutt med 3 korte punkter: hva er gjort, testresultat, og hva brukeren selv må gjøre (hvis noe).

## Sesjonslogg

Når en oppgave eller økt avsluttes, før sluttoppsummeringen, bruk `sesjonslogg`-skillen: dokumenter Oppgave + Plan + Resultat + åpne punkter i `.logs/<bruker>/`, og før åpne punkter i `.logs/<bruker>/issues.md`. Skillen committer loggfila lokalt; push gjør du selv. Gruppens egne regler for commit og språk gjelder foran dette.

Gruppens regel: Claude pusher selv som siste punkt i Standard avslutning.
