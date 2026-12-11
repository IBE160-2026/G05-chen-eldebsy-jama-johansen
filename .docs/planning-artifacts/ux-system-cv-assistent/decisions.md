---
title: "UX-beslutninger for v1"
status: godkjent
created: 2026-12-09
grunnlag:
  - ../prd-cv-assistent/prd-cv-assistent.md
  - ../decisions.md
  - wireframes/konsept-a-rapporten.svg
  - wireframes/konsept-b-arbeidsbenken.svg
  - wireframes/konsept-c-veiviseren.svg
---

# UX-beslutninger for v1

**Gruppe:** G05 (David Chen, Hatem M Eldebsy, Mahad H Jama, Emelie Klingstrøm Johansen)

Her står valgene vi tok i UX-arbeidet og hvorfor. UX-spesifikasjonen
([ux-system-cv-assistent.md](ux-system-cv-assistent.md), [DESIGN.md](DESIGN.md) og [EXPERIENCE.md](EXPERIENCE.md))
bygger på dem. Skal et valg endres, oppdaterer vi denne fila først og noterer endringen nederst.

## UX-1 — Konsept: A «Rapporten»

**Valgt av:** Mahad Jama, 2026-12-09.

Vi tegnet tre konsepter som lo-fi SVG-wireframes. Alle tre er tatt vare på i [wireframes/](wireframes/).

| Konsept | Fil | Status |
|---|---|---|
| A — Rapporten: én kolonne, toppmeny, resultatet leses ovenfra og ned | [konsept-a-rapporten.svg](wireframes/konsept-a-rapporten.svg) | **Valgt** |
| B — Arbeidsbenken: sidemeny, kravtabell og brevpanel i to kolonner | [konsept-b-arbeidsbenken.svg](wireframes/konsept-b-arbeidsbenken.svg) | Forkastet |
| C — Veiviseren: tre steg inn, faner og filter i resultatet | [konsept-c-veiviseren.svg](wireframes/konsept-c-veiviseren.svg) | Forkastet, men filteret er hentet inn |

**Hvorfor A:** én kolonne med vanlige overskrifter virker best på mobil (360 px), med tastatur og med skjermleser.
Det er også raskest å bygge på den tiden vi har.

**Hvorfor ikke B:** to kolonner og et fast panel gir mest kode og er trangt på 360 px.

**Hvorfor ikke C som helhet:** veiviseren gir flere klikk inn, og faner krever ekstra ARIA og tastaturstyring.
Vi henter bare filteret (UX-2).

## UX-2 — Filterknapper over kravene (fra C)

Over kravlista i resultatet står filterknappene **Alle / Mangler / Delvis / Dekket**.

- Standard er «Alle».
- Kravene står i samme rekkefølge som i annonsen. Vi sorterer ikke «mangler først», slik C gjorde.

**Hvorfor:** studenten kan raskt se bare det som mangler, uten at vi mister annonsens rekkefølge.

## UX-3 — Lenken «Hopp til brevutkast»

Øverst i resultatet står lenken «Hopp til brevutkast». Den går til brevforslagene og utkastet nederst på siden.

**Hvorfor:** den løser svakheten i A, at utkastet ligger langt nede på en lang side.

## UX-4 — Sletting under «Dine data» på personvernsiden

«Slett alle analyser» og «Slett konto» står under «Dine data» på personvernsiden, slik som i A.
Vi bruker ikke kontomenyen fra C.

«Slett alle analyser» står i tillegg under tabellen i analysehistorikken, også det som i A, sammen med
«Slett» for hver analyse. Begge knappene for «Slett alle analyser» gjør det samme og ber om bekreftelse først.

## UX-5 — «Prøv med eksempel» fyller inn sett 1 (avgjør OQ-2 i PRD-en)

«Prøv med eksempel» fyller alltid inn testsett 1 (utvikler). Det er det samme settet som testbrukerens
eksempelanalyse.

**Hvorfor:** én knapp uten valg er enklest. Sensor ser samme sett i eksempelanalysen og i ny analyse.

## UX-6 — Farger: P1 «Blekk og papir»

**Valgt av:** Mahad Jama, 2026-12-09. Vi sammenlignet tre paletter i skissen [.working/farger.html](.working/farger.html):
P1 Blekk og papir, P2 Fjord og P3 Lyng.

P1 har hvit bakgrunn, nesten svart tekst (`#1d232a`) og mørk marineblå (`#1f4e79`) som eneste aksentfarge.
Statusfargene er grønn (dekket), rav (delvis) og rød (mangler), og KI-tekst er merket med lilla.

**Hvorfor:** den er rolig og profesjonell, og det passer for CV og jobbsøknader. Den har høyest kontrast for
brødtekst (15,8 : 1). Alle tre palettene klarte AA for all tekst (minst 4,5 : 1).

## UX-7 — Typografi: systemskrift

**Valgt av:** Mahad Jama, 2026-12-09.

Vi bruker systemskriften (`system-ui`: Segoe UI på Windows, San Francisco på Mac, Roboto på Android).

- Brødtekst er minst 16 px med linjeavstand 1,5.
- Tekst skal kunne forstørres til 200 % uten at noe forsvinner (WCAG 1.4.4).
- Sitater fra CV-en står i kursiv.

**Hvorfor:** ingen nye filer, ingen lisens og ingen nettkall, og det er raskest å bygge. Vi valgte bort en egen
skriftfil (Atkinson Hyperlegible). Den ville gitt likt utseende overalt, men den krever filer i repoet og ja fra gruppa.
Skrifter fra Google Fonts kan ikke brukes, fordi demomodus ikke skal sende noe ut (NFR-9).

## UX-8 — Meldingstekster og tone

**Godkjent av:** Mahad Jama, 2026-12-09.

Vi skriver «du». Hver melding sier kort hva som skjedde og hva brukeren kan gjøre. Meldingene legger aldri skylda på
brukeren, viser ingen tekniske detaljer og har ikke utropstegn (unntatt «Kopiert!»). Tekster som står ordrett i
PRD-en, brukes slik de står. Den fullstendige lista er i [EXPERIENCE.md](EXPERIENCE.md#meldingstekster).

Mahad ba om tre endringer. To av dem var i konflikt med PRD-en, og vi valgte å følge PRD-en på alle tre:

| Endring Mahad ba om | Hva PRD-en sier | Valg |
|---|---|---|
| M15: «Du er logget ut fordi innloggingen varer i 8 timer.» | NFR-6: sesjonen utløper etter 8 timer **uten aktivitet** | PRD: «Du ble logget ut fordi du ikke har vært aktiv på 8 timer. Logg inn igjen.» |
| Ny melding når e-posten allerede er registrert | FR-6 har teksten ordrett | PRD: «Kunne ikke opprette konto. Har du allerede en konto, prøv å logge inn.» |
| PDF uten tekst: «Vi fant ingen tekst i filen …» | FR-16 har teksten ordrett | PRD: «Fant ingen tekst i PDF-en. Prøv en PDF med tekst eller en TXT-fil.» |

**Kjent begrensning:** meldingen fra FR-6 sier ikke at e-posten finnes. Men den vises bare når e-posten finnes, så en som
prøver mange adresser, kan fortsatt gjette seg til det. Det kan bare hindres med e-postbekreftelse, og den er ikke med i v1.

## UX-9 — Sletting, dialoger, filter, appnavn og tekst om Anthropic

**Godkjent av:** Mahad Jama, 2026-12-09.

- **Meldinger:** M16–M19 og dialogtekstene D1–D3 brukes slik de står i [EXPERIENCE.md](EXPERIENCE.md#meldingstekster).
- **Appnavn:** det korte navnet i toppmenyen og i `<title>` er **«CV-assistenten»**. Det lange navnet fra PRD-en, «AI CV- og
  søknadsassistent», brukes i README og dokumentasjon.
- **Tekst om Anthropic (FR-40):**
  - I Claude-modus står «CV-en og annonsen sendes til Anthropic (Claude) for analyse.»
  - I demomodus står «I demomodus sendes ingenting ut. Svaret kommer fra lagrede eksempelsvar.»
  - Vi sjekket NFR-8 og UJ-1 i PRD-en. Ingen av dem har en fast ordlyd. De sier bare hva teksten skal si, og det dekker
    teksten vår.

## Endringer

| Dato | Endring | Av |
|---|---|---|
| 2026-12-09 | Første versjon: UX-1 til UX-9 | Mahad Jama |
| 2026-12-11 | Nye meldingstekster i EXPERIENCE.md, som hører til UX-8: M20 «KI-en ga ikke noe forslag for dette kravet.» og M21 «Ingen brevforslag for denne analysen.». M11 står også over brevforslagene i et eksempelsvar, og hjelpeteksten under «Utkast» er «Bare teksten i forslagene fra KI som du har huket av.». Fra code review E05 (A1, A2, A4, A5 og G1) | Mahad Jama |
| 2026-12-11 | «Slett alle analyser» i «Dine data» vises bare når brukeren har minst én analyse, som i historikken (UX-4, FR-39). Før viste D2 «Alle 0 analyser …». Fra code review 6-1 og 7-1 (A1) | Mahad Jama |

## Godkjent av

| Navn | Dato |
|---|---|
| Mahad Jama | 2026-12-09 |
| David Chen | 2026-12-10 |
