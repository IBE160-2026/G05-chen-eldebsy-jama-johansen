# Tilgjengelighet: manuell sjekk (story 7-2, NFR-21)

> **Ikke utfylt.** Denne malen fylles ut av et gruppemedlem, ikke av KI-en. Alle felt med «–» er tomme til sjekken er gjort.

Målet er WCAG 2.1 nivå AA på alle skjermer i kjerneflyten (NFR-21, EXPERIENCE.md, «Accessibility Floor»). Det automatiske står i testene: axe på alle sider og tilstander (`test/e2e/tilgjengelighet.spec.js`, story 7-1) og kjerneflyten med bare tastatur (`test/e2e/tastatur.spec.js`, story 7-2). Det som må sjekkes for hånd, er skjermleseren og Lighthouse.

| | |
|---|---|
| Sjekket av | – |
| Dato | – |
| Nettleser og versjon | – |
| Operativsystem og skjermleser | – |
| Commit (`git rev-parse --short HEAD`) | – |

## Slik gjør du det

Start appen i demomodus (`docker compose up --build`, eller `npm start` uten nøkkel) og logg inn med testbrukeren `sensor@eksempel.no` / `Testbruker123`. Bruk bare fiktive data fra `testdata/`.

### Windows Skjermleser (Narrator)

1. Slå på Skjermleser med `Ctrl + Windows + Enter`. Bruk Chrome. Skjermleser-tasten er `Caps Lock` eller `Insert`.
2. Gå gjennom hver side ovenfra og ned i skannemodus (`Skjermleser + Mellomrom` slår den av og på) med `pil ned`, og med `Tab` for skjemaelementer og knapper.
3. Sjekk overskrifter (`H` i skannemodus), landemerker (`D` i skannemodus: `header`, `nav`, `main`, `footer`) og skjemakontroller.
4. Sjekk at Skjermleser leser:
   - sidetittelen «{Side} – CV-assistenten» og språket norsk,
   - etiketten, hjelpeteksten og feilmeldingen for hvert felt,
   - statusmeldingene (venting, «Kopiert!», filteret «Viser 2 av 8 krav», sletting) uten at fokus flyttes,
   - feilboksen (`role="alert"`) med en gang den kommer,
   - statusmerket som ord («Dekket», «Delvis», «Mangler»), ikke bare ikonet,
   - «Forslag fra KI» før KI-teksten,
   - scoren som «Match-score: 69 prosent. 5 dekket, 1 delvis, 2 mangler.»,
   - dialogene D1–D3 med tittel og tekst når de åpnes.
5. Skriv funn og rettinger i tabellen under. Skriv «Ingen funn» hvis alt var i orden.

### Lighthouse (Chrome DevTools)

1. Åpne siden i Chrome, åpne DevTools (`F12` eller `Ctrl + Shift + I`) og velg fanen «Lighthouse».
2. Kryss av bare for «Accessibility», velg «Desktop» og trykk «Analyze page load». Kjør også én gang med «Mobile».
3. Skriv tilgjengelighetsscoren (0–100) og hver feil Lighthouse viser under «Accessibility». «Additional items to manually check» trenger ikke stå her.
4. Sider bak innlogging: logg inn først i samme fane, så kjør Lighthouse på siden.

## Skjermleser per side

| Side | Tilstand | Funn | Retting (commit eller «ikke rettet, fordi …») |
|---|---|---|---|
| Logg inn (`/logg-inn`) | Utlogget, og med M15 | – | – |
| Opprett konto (`/registrer`) | Tomt, og med feil i feltene | – | – |
| Ny analyse (`/ny-analyse`) | Tomt, feil i felt, «Prøv med eksempel», venting, M6–M8 | – | – |
| Resultat (`/analyse/{id}`) | Testsett 1, filter, avhuking, «Kopiert!» | – | – |
| Analysehistorikk (`/historikk`) | Med tabell, tom, D1, D2 | – | – |
| Personvern (`/personvern`) | Utlogget, innlogget med «Dine data», D3 | – | – |

## Lighthouse per side

| Side | Score desktop | Score mobil | Funn | Retting (commit eller «ikke rettet, fordi …») |
|---|---|---|---|---|
| Logg inn | – | – | – | – |
| Opprett konto | – | – | – | – |
| Ny analyse | – | – | – | – |
| Resultat | – | – | – | – |
| Analysehistorikk | – | – | – | – |
| Personvern | – | – | – | – |

## Oppsummering

*Ikke utfylt.* Kort: hva fant vi, hva rettet vi, og hva står igjen (med grunn).
