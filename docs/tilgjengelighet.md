# Tilgjengelighet: manuell sjekk (story 7-2, NFR-21)

> **Utfylt av Mahad H Jama (gruppemedlem) 2026-12-11.** Svarene er Mahads egne observasjoner. KI-en har bare skrevet dem inn, og har ikke sjekket noe med skjermleser eller Lighthouse.

Målet er WCAG 2.1 nivå AA på alle skjermer i kjerneflyten (NFR-21, EXPERIENCE.md, «Accessibility Floor»). Det automatiske står i testene: axe på alle sider og tilstander (`test/e2e/tilgjengelighet.spec.js`, story 7-1) og kjerneflyten med bare tastatur (`test/e2e/tastatur.spec.js`, story 7-2). Det som må sjekkes for hånd, er skjermleseren og Lighthouse.

| | |
|---|---|
| Sjekket av | Mahad H Jama |
| Dato | 2026-12-11 |
| Nettleser og versjon | Chrome 158.0.8127.109 (InPrivate-vindu for Lighthouse) |
| Operativsystem og skjermleser | Windows 11, Windows Skjermleser (Narrator) |
| Commit (`git rev-parse --short HEAD`) | `8a8d226` (appen som ble sjekket, `npm start` i demomodus). Rettelsene står i `da6ffba` og `93ac12c`. |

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

## Tastatur per side (del A)

Mahad gikk gjennom kjerneflyten med bare tastatur i Chrome, i tillegg til Playwright-testen `test/e2e/tastatur.spec.js`.

| Steg | Resultat | Funn |
|---|---|---|
| A1 Logg inn | Hopplenke først, riktig rekkefølge, synlig fokusring, innlogging med `Enter`. Feil passord gir «Feil e-post eller passord», og fokus står i passordfeltet | Ingen |
| A2 Ny analyse | Filvelger åpnes med Mellomrom, annonse limes inn med `Ctrl + V`, tone byttes med piltaster, tom annonse gir feil ved feltet med fokus | Ingen (CV-teksten ble limt inn i annonsefeltet ved en feil. Det var brukerfeil, ikke appen) |
| A3 Resultat | Venting, så 69 %. Hopplenke først. Filter «Mangler» viser 2 krav. Fokus syns hele veien. «Hopp til brevutkast» virker | Ingen |
| A4 Brevutkast | Forslag 1 og 3 huket av med Mellomrom, utkast i valgt rekkefølge, «Kopiert!», riktig tekst i Notisblokk | Etter vindusbytte til Notisblokk og tilbake stod fokus på Chromes faneliste, ikke på «Kopier utkast». **Ikke rettet, fordi:** det er nettleseren. `public/js/analyse.js:235-254` endrer bare knappteksten, og knappen deaktiveres ikke og tegnes ikke på nytt. Mahad godtok vurderingen uten en ekstra kontrollsjekk |
| A5 Dialoger D1 og D2 | Fokus på «Avbryt», `Escape` lukker, fokus tilbake på knappen, ingenting slettet. `Tab` går til Chromes adressefelt, aldri til siden bak | Ingen (slik Chrome lager en modal dialog) |
| A6 Personvern, D3, meny, utlogging | D3 som D1. Menyen ved 400 % zoom åpnes med `Enter`, `Escape` lukker og fokus går tilbake til «☰ Meny». «Logg ut» går til «Logg inn» | Ingen melding etter utlogging. **Ikke et funn:** verken PRD (FR-9) eller EXPERIENCE.md krever en melding. M15 og M18 er de eneste meldingene på «Logg inn» |

## Skjermleser per side

Alle punktene ble sjekket med Windows Skjermleser i Chrome. «Ja» betyr at Skjermleser leste teksten fra appen som forventet (rolleord som «overskrift» og «knapp» regnes ikke med).

| Side | Tilstand | Funn | Retting (commit eller «ikke rettet, fordi …») |
|---|---|---|---|
| Logg inn (`/logg-inn`) | Utlogget, demobanner, feil innlogging (én gang) | Alt ja: tittel, én h1, landemerker (banner, navigasjon, hoved, innholdsinformasjon), etiketter, demobanner, «Feil e-post eller passord» leses opp av seg selv. Mahad var ikke 100 % sikker på uttalen. M15 er ikke sjekket med skjermleser | – |
| Opprett konto (`/registrer`) | Tomt, ugyldig e-post (M9), for kort passord (M10) | Alt ja: tittel, h1, etiketter, «Minst 8 tegn», feilen leses og fokus går til feltet. Feilteksten står ved feltet. Demobanneret leses før siden | – |
| Ny analyse (`/ny-analyse`) | Tomt, tom innsending (M12), analyse med venting | Tittel, etiketter, hjelpetekster, teller, tone, M12 og ventetekst: ja. `H` fant ikke «3 Tone i brevforslagene», fordi det er en `legend` i en `fieldset` og ikke en overskrift. **Ikke et funn, ikke rettet:** det er riktig mønster og står slik i EXPERIENCE.md og mockupen. M6–M8 og «Prøv med eksempel» er ikke sjekket med skjermleser | – |
| Resultat (`/analyse/{id}`) | Testsett 1, filter, avhuking, «Kopiert!» | Alt ja: tittel, overskrifter, scoren, status som ord, «Sitat fra CV-en:», «Forslag fra KI» før forslaget, «Viser 2 av 8 krav», «avmerket»/«ikke avmerket», «Kopiert!». M11 er ikke vist for testsett 1, og er ikke sjekket | – |
| Analysehistorikk (`/historikk`) | Med tabell, D1, D2, sletting | Tittel, kolonner, «Slett {tittel}», D1- og D2-tekstene: ja. **Funn (B4.7):** etter «Slett for godt» leste ikke Skjermleser «Analysen er slettet.». Den begynte å lese fra «Analysehistorikk». Årsak: `visStatus` satte fokus på overskriften rett etter at statusen ble skrevet | Rettet i `da6ffba`: fokus går til statusregionen (`#slettestatus`, `tabindex="-1"`), og testen sjekker det. **Sjekket på nytt av Mahad med Windows Skjermleser etter rettelsen: «Analysen er slettet.» leses opp av seg selv begge gangene ved to slettinger på rad** |
| Personvern (`/personvern`) | Utlogget, innlogget med «Dine data», D3 | Alt ja: tittel, alle overskrifter, «Dine data» som region, knappene, D3-teksten, utlogget uten «Dine data» | – |

## Lighthouse per side

Chrome DevTools, bare kategorien «Accessibility», InPrivate-vindu (uten utvidelser), kjørt mot commit `8a8d226`.

| Side | Score desktop | Score mobil | Funn | Retting (commit eller «ikke rettet, fordi …») |
|---|---|---|---|---|
| Logg inn | 100 | 100 | Ingen feilede sjekker (desktop 26 beståtte, mobil 24) | – |
| Opprett konto | 100 | 100 | Ingen | – |
| Ny analyse | 100 | 100 | Ingen | – |
| Resultat | 100 | 100 | Ingen | – |
| Analysehistorikk | 100 | 100 | Ingen feilede sjekker. Under «Best practices» står det manuelle punktet «Identical links have the same purpose»: to lenker heter «Sommerutvikler – web» men går til ulike analyser. **Ikke et funn mot kravet:** punktet teller ikke i tilgjengelighetsscoren, WCAG 2.1 AA (2.4.4) tillater at lenkeformålet kommer fra raden, og det er testdata (tester har lagt inn fire like analyser). Skillet som krever unike tekster alene, er AAA (2.4.9) | Ikke rettet, fordi det ikke bryter kravet |
| Personvern | 100 | 100 | Ingen | – |

Lighthouse ble kjørt før rettelsen i `93ac12c` (feilboksen i «Ny analyse» ved M6–M8). Den tilstanden er ikke kjørt med Lighthouse. Den er dekket av axe i 7-1.

## Oppsummering

- **Hva vi fant:** ett funn med skjermleseren (B4.7, «Analysen er slettet.» ble ikke lest opp), og ingenting med bare tastatur eller Lighthouse (100 på alle seks sider, desktop og mobil).
- **Hva vi rettet:** B4.7 i `da6ffba`, med test først. Fokus går til statusregionen i stedet for overskriften. Det gjelder både M16 og M17.
- **Hva står igjen:**
  - B4.7 er sjekket på nytt med Windows Skjermleser etter rettelsen (`da6ffba`): «Analysen er slettet.» leses opp av seg selv begge gangene ved to slettinger på rad (Mahad H Jama, 2026-12-11).
  - Ikke sjekket med skjermleser: M15, M6–M8, «Prøv med eksempel», M11 og «Slett konto» til siste slutt (D3 ble åpnet og lukket, ikke bekreftet).
  - Sjekket bare med Windows Skjermleser, ikke NVDA eller VoiceOver. PRD NFR-21 krever «en skjermleser».
- Sammenligningen med mockupen står i [skjermbilder/README.md](skjermbilder/README.md). Den ga ett avvik fra DESIGN.md (feilboksen for M6–M8 manglet fet overskrift), rettet i `93ac12c`.
