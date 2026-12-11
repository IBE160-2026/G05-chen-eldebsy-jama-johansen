---
name: CV-assistenten
status: final
updated: 2026-12-11
sources:
  - ../prd-cv-assistent/prd-cv-assistent.md
  - ../decisions.md
  - decisions.md
  - DESIGN.md
---

# CV-assistenten: opplevelse og oppførsel (v1)

Denne fila sier hvordan appen oppfører seg: sider, navigasjon, tilstander, tekster, tilgjengelighet og brukerreiser. [DESIGN.md](DESIGN.md) sier hvordan den ser ut. Disse to filene gjelder foran wireframes og mockups hvis noe er motstridende. PRD-en gjelder foran begge.

## Foundation

- Responsiv webapp for én rolle (student). Express serverer statiske HTML-, CSS- og JavaScript-filer, uten rammeverk og uten byggesteg ([decisions.md, punkt 1](../decisions.md#1-språk-og-rammeverk-nodejs-22--express-enkel-frontend-i-htmlcssjavascript)).
- Konsept A «Rapporten»: én kolonne og toppmeny. Resultatet leses ovenfra og ned ([UX-1](decisions.md#ux-1--konsept-a-rapporten)).
- Valgt wireframe: [konsept-a-rapporten.svg](wireframes/konsept-a-rapporten.svg). Klikkbar mockup med tilstander: [mockups/kjerneflyt.html](mockups/kjerneflyt.html).
- Alt grensesnitt er på norsk bokmål (`<html lang="nb">`, NFR-14).

## Information Architecture

| Side | Sti `[ASSUMPTION: stiene kan endres i arkitekturen]` | Innlogging | Kommer fra | Formål | PRD |
|---|---|---|---|---|---|
| Logg inn | `/logg-inn` | Nei | Start, utlogging, utløpt sesjon | Logge inn | UJ-1, UJ-2, FR-8 |
| Opprett konto | `/registrer` | Nei | Lenke på «Logg inn» | Lage konto | UJ-1, FR-6, FR-7 |
| Ny analyse | `/ny-analyse` | Ja | Etter innlogging, toppmenyen | CV, annonse, tone, «Prøv med eksempel» | UJ-3, UJ-4, E03 |
| Resultat | `/analyse/{id}` | Ja | Etter analyse, historikken | Score, gap-analyse, brevforslag, utkast | UJ-3, E04, E05 |
| Analysehistorikk | `/historikk` | Ja | Toppmenyen | Se, åpne og slette egne analyser | UJ-5, FR-36–FR-39 |
| Personvern | `/personvern` | Nei (sletteknappene krever innlogging) | Toppmenyen, lenke på «Logg inn» | Hva som lagres, og «Dine data» | UJ-5, FR-41, UX-4 |

- **Toppmeny:** «Ny analyse», «Analysehistorikk», «Personvern», «Logg ut». Uten innlogging bare «Logg inn» og «Personvern».
- **Etter innlogging eller registrering:** brukeren kommer til «Ny analyse» (FR-7).
- **Uten innlogging:** en beskyttet side sender brukeren til «Logg inn» (FR-10). Etter innlogging kommer brukeren til «Ny analyse».
- **Etter analysen:** brukeren kommer til resultatsiden, og analysen er allerede lagret.
- **Annen brukers analyse eller ukjent id:** siden viser «Fant ikke analysen» og en lenke til analysehistorikken (NFR-7).
- **Dialoger:** bare én om gangen, aldri en dialog over en annen.
- **Brytepunkt:** under 600 px blir toppmenyen knappen «☰ Meny». Under 600 px blir historikktabellen blokker.

## Voice and Tone

Godkjent i [UX-8](decisions.md#ux-8--meldingstekster-og-tone).

- Vi skriver «du». Korte setninger.
- En melding sier hva som skjedde og hva brukeren kan gjøre.
- Meldingene legger aldri skylda på brukeren og viser ingen tekniske detaljer.
- Ingen utropstegn, unntatt «Kopiert!».
- Knapper sier hva som skjer: «Analyser», «Kopier utkast», «Slett for godt». Ikke «OK» eller «Send».
- KI-tekst kalles «Forslag fra KI». Ordet «AI» brukes ikke i grensesnittet.

## Component Patterns

Se også [DESIGN.md#components](DESIGN.md#components).

- **Demobanner:** står øverst på hver side i demomodus, også «Logg inn» og «Personvern» (FR-2). Det ligger i `<header>` etter lenken «Hopp til hovedinnhold» og kan ikke lukkes. I Claude-modus finnes det ikke i HTML-en.
- **Skjema på «Ny analyse»:** tre nummererte deler, i denne rekkefølgen:
  1. **CV-en din:** filvalg for PDF og TXT, maks 5 MB.
  2. **Stillingsannonsen:** tekstfelt med teller «1 284 / 10 000 tegn (minst 100)».
  3. **Tone i brevforslagene:** radioknapper Formell / Nøytral / Personlig. Nøytral er valgt fra før (FR-22).

  Under de tre delene står infoboksen «Hvor teksten din går» (FR-40) og så knappen «Analyser». Øverst står en boks med «Vil du se hvordan det virker først?» og knappen «Prøv med eksempel».
- **«Prøv med eksempel»:** fyller alltid inn testsett 1 (utvikler), både CV og annonse ([UX-5](decisions.md#ux-5--prøv-med-eksempel-fyller-inn-sett-1-avgjør-oq-2-i-prd-en)). CV-delen viser da «Eksempel-CV: Sara Nguyen Lie (testsett 1)» i stedet for filvalget, og knappen «Bruk egen fil» bytter tilbake. Tonen endres ikke. Brukeren kan sende inn med en gang (FR-21).
- **Teksten om hvor CV-en sendes (FR-40):** i Claude-modus «CV-en og annonsen sendes til Anthropic (Claude) for analyse.» I demomodus «I demomodus sendes ingenting ut. Svaret kommer fra lagrede eksempelsvar.»
- **Resultatsiden, ovenfra og ned:**
  1. Stillingstittel (`h1`) og «Analysert `{dato}` · Tone: `{tone}`».
  2. Lenken «Hopp til brevutkast ↓» ([UX-3](decisions.md#ux-3--lenken-hopp-til-brevutkast)).
  3. Merknader når de gjelder: eksempelsvar (M11) og lang CV (M5).
  4. Scoreblokken.
  5. «Krav i annonsen (8)» med filterknappene og kravkortene i annonsens rekkefølge.
  6. «Forslag til søknadsbrevet (6)» med en felles KI-merking og brevforslagene.
  7. «Utkast» med «Kopier utkast».
- **Filterknapper ([UX-2](decisions.md#ux-2--filterknapper-over-kravene-fra-c)):**
  - Knappene er «Alle», «Mangler», «Delvis» og «Dekket», med antall. «Alle» er valgt fra før.
  - Filteret skjuler kort, men endrer aldri rekkefølgen.
  - Gir et filter ingen krav, står det «Ingen krav har status delvis.» (M19, med riktig status).
  - Filteret gjelder bare kravkortene, ikke brevforslagene. Det lagres ikke, så «Alle» er valgt hver gang siden åpnes.
- **Kravkort:**
  - **Dekket:** sitat og begrunnelse.
  - **Delvis:** sitat, begrunnelse og KI-boks med formuleringsforslag.
  - **Mangler:** «Ingen dekning i CV-en» og KI-boks med neste steg (FR-24, FR-32).
  - **Uten KI-forslag:** har KI-en ikke gitt noe forslag ved et delvis krav eller et krav som mangler (for eksempel når sitatsjekken har satt kravet ned fra dekket), står M20 i `meta` i stedet for KI-boksen. Teksten er fra appen og er ikke merket «Forslag fra KI» (FR-32).
  - **Ønskelige krav:** merket «Ønskelig» ved siden av statusen (FR-23).
- **Sitatet ble ikke bekreftet (FR-25):** sitatet er borte. I stedet står «Sitatet kunne ikke bekreftes i CV-en» i `meta` med «ⓘ», og statusmerket viser den nedjusterte statusen.
- **Brevforslag (FR-33, FR-34):**
  - Over lista står én KI-boks: «Forslag fra KI. Huk av det du vil bruke. Utkastet består bare av teksten du velger. Appen skriver ikke noe nytt.»
  - Hvert forslag er en avkrysningsboks der etiketten er hele forslagsteksten, med «Bygger på krav …» under.
  - Ingen forslag er huket av når siden åpnes.
  - Er analysen et eksempelsvar, står M11 også over KI-boksen (FR-4).
  - Er det ingen brevforslag, står M21 i stedet for KI-boksen og lista, og seksjonen «Utkast» vises ikke (FR-34).
- **Utkast (FR-34, FR-35):** under overskriften står «Bare teksten i forslagene fra KI som du har huket av.», så utkastet er merket som KI-tekst. Utkastet er teksten i de avhukede forslagene, i samme rekkefølge som i lista. Forslagene skilles med mellomrom og er ikke redigerbare. Utkastet oppdateres med en gang brukeren huker av eller fjerner et kryss. Uten avkrysning står «Huk av minst ett forslag for å lage et utkast.», og «Kopier utkast» har `aria-disabled="true"`.
- **Kopier:** kopierer utkastet til utklippstavlen. Knappen viser «Kopiert!» i 3 sekunder, og en skjult statusregion sier det samme. Feiler kopieringen, vises M13b, og utkastteksten blir markert.
- **Bekreftelse før sletting:** en `<dialog>` med `showModal()`.
  - Fokus starter på «Avbryt», og Esc betyr avbryt.
  - Etterpå går fokus tilbake til knappen som åpnet dialogen.
  - Tekstene står under [Meldingstekster](#meldingstekster) (D1–D3).
- **Analysehistorikk:** tabell med Dato, Stilling, Match og «Slett», med nyeste analyse først (FR-36). Stillingen er en lenke til analysen. Under tabellen står «Slett alle analyser» (UX-4).
- **Personvernsiden:** seks avsnitt med `h2`: Hva vi lagrer, Kryptert lagring, Hvem som ser teksten, Hvor lenge, Slik sletter du, og Hvis nøkkelen går tapt (FR-41). Til slutt kommer boksen «Dine data» med «Slett alle analyser» og «Slett konto» (UX-4). Boksen vises bare når brukeren er logget inn. «Slett alle analyser» vises bare når brukeren har minst én analyse, som i historikken.

## State Patterns

| Tilstand | Hvor | Hva brukeren ser | PRD |
|---|---|---|---|
| **Demomodus** | Alle sider | Banneret øverst. Infoboksen på «Ny analyse» har demoteksten | FR-1, FR-2, FR-40 |
| **Eksempelsvar** | Resultat | Boks over scoren og over brevforslagene: M11. Vises også når analysen åpnes fra historikken | FR-4 |
| **Laster (analyse pågår)** | Ny analyse | «Analyser» blir deaktivert og viser en spinner og «Analyserer …». Under knappen står «Analyserer … dette kan ta opptil 30 sekunder» i en statusregion (`role="status"`). Feltene er låst (`readonly`/`disabled`) til svaret kommer | FR-30 |
| **Feil i input** | Ny analyse | Feilmelding under feltet (M1–M4, M12, FR-13, FR-16). Fokus flyttes til første felt med feil. Annonsen og tonen står igjen. CV-feltet må velges på nytt, fordi nettleseren ikke beholder filen | FR-13–FR-20 |
| **KI-feil** | Ny analyse | Feilboks øverst i skjemaet: M6 eller M8, med knappen «Prøv igjen». Alt brukeren fylte inn, står igjen. Ingen analyse er lagret | FR-28, FR-29, NFR-13 |
| **Tidsavbrudd (60 s)** | Ny analyse | Samme feilboks med M7 og «Prøv igjen» | FR-29 |
| **Lang CV** | Resultat | Infoboks over scoren: M5 | FR-18 |
| **Tom historikk** | Analysehistorikk | M14 i stedet for tabellen. «Slett alle analyser» vises ikke | FR-36 |
| **Ingen analyser i «Dine data»** | Personvern | «Slett alle analyser» vises ikke, heller ikke etter M17. «Slett konto» vises som før | FR-39 |
| **Ingen treff i filteret** | Resultat | M19 | UX-2 |
| **Ingen forslag valgt** | Resultat, utkast | «Huk av minst ett forslag for å lage et utkast.» | FR-34 |
| **Ingen KI-forslag ved kravet** | Resultat, kravkort | M20 i `meta` i stedet for KI-boksen | FR-32 |
| **Ingen brevforslag** | Resultat | M21 i stedet for KI-boksen og brevforslagene. «Utkast» vises ikke | FR-34 |
| **Ikke funnet** | Resultat | `h1` «Fant ikke analysen» og lenken «Til analysehistorikken» | NFR-7 |
| **Utløpt sesjon** | Alle beskyttede sider | Brukeren sendes til «Logg inn», og M15 står over skjemaet | NFR-6 |
| **Etter sletting** | Historikk, Logg inn | Bekreftelse i en statusregion: M16, M17 eller M18 | FR-11, FR-38, FR-39 |
| **Lagret analyse åpnes** | Resultat | Det samme som etter analysen, uten nytt KI-kall og uten avkrysning | FR-37, FR-34 |

Feltene på «Ny analyse» blir sjekket i nettleseren før innsending (annonsens lengde, at filen finnes, filtype og størrelse). Serveren sjekker alt på nytt og bruker de samme tekstene.

## Interaction Primitives

- Alt kan gjøres med tastatur: Tab og Shift+Tab, Enter på lenker og knapper, Mellomrom på knapper, avkrysningsbokser og filterknapper, og piltaster i radiogruppen (FR-42).
- Det første fokuserbare elementet på hver side er lenken «Hopp til hovedinnhold». Den er synlig når den får fokus.
- «Hopp til brevutkast» flytter fokus til overskriften «Forslag til søknadsbrevet» (`tabindex="-1"`).
- Filterknappene er `<button aria-pressed>`. Når filteret endres, sier en statusregion «Viser 2 av 8 krav».
- Menyknappen på mobil er `<button aria-expanded aria-controls>`. Esc lukker menyen, og fokus går tilbake til knappen.
- Det finnes ingen hurtigtaster, ingen dra-og-slipp som eneste vei, ingen hover-innhold og ingen automatisk bytte av side.
- Ingen animasjoner, bortsett fra spinneren. Med `prefers-reduced-motion` står spinneren stille, og teksten bærer meldingen.

## Accessibility Floor

Mål: WCAG 2.1 nivå AA på alle skjermer i kjerneflyten (NFR-21). Det sjekkes med `@axe-core/playwright` og manuelt med bare tastatur, skjermleser (NVDA, Windows Skjermleser eller VoiceOver) og Lighthouse.

- **Struktur:** én `h1` per side, overskrifter i rekkefølge uten hopp, og landemerker `header`, `nav`, `main` og `footer`. `<title>` følger mønsteret «{Side} – CV-assistenten».
- **Skjema:** hvert felt har en synlig `<label>`. Hjelpetekst og feil er koblet til feltet med `aria-describedby`, og feil felt har `aria-invalid="true"`. Radioknappene for tone ligger i `<fieldset>` med `<legend>`.
- **Feil og status:** feilboksen bruker `role="alert"`. Venting, kopiering, filter og sletting bruker `role="status"`. Feil i felt får fokus.
- **Status og KI-merking:** statusmerket har tekst («Dekket», «Delvis», «Mangler»), og ikonet er `aria-hidden="true"`. KI-boksen har synlig tekst «Forslag fra KI», så skjermlesere leser merkingen.
- **Kravkort:** `<article>` med `h3`. Sitater er `<blockquote>` med «Sitat fra CV-en:» foran.
- **Score:** leses som «Match-score: 69 prosent. 5 dekket, 1 delvis, 2 mangler.» Stolpen er pynt (`aria-hidden`).
- **Kontrast:** tekst minst 4,5 : 1, og kanter på felt, ikoner og fokusring minst 3 : 1 (målt i [DESIGN.md#colors](DESIGN.md#colors)).
- **Fokus:** synlig fokusring på alt (3 px, 2 px avstand). Fokus blir aldri fanget, bortsett fra inne i en åpen dialog.
- **Forstørring:** 200 % tekst og 400 % zoom (320 px) uten vannrett rulling og uten at innhold forsvinner.
- **Mål for trykk:** minst 44 × 44 px.
- **Språk:** `lang="nb"`.

## Responsive & Platform

- **360 px (krav, NFR-22):** én kolonne med 16 px marg. Menyen blir «☰ Meny». Statusmerket står under kravtittelen. Historikken blir blokker med dato, stilling, match og «Slett». Knappene «Analyser» og «Kopier utkast» går over hele bredden.
- **Fra 600 px:** toppmeny med lenker, statusmerket til høyre for kravtittelen, og historikken som tabell.
- **1280 px:** som fra 600 px, med innholdet midtstilt på maks 720 px.
- Støttede nettlesere: siste versjon av Chrome, Edge, Firefox og Safari. Ingen frakoblet modus.

## Inspiration & Anti-patterns

- **Etter oss selv:** konseptene A, B og C ([wireframes/](wireframes/)). Vi kopierer ikke eksisterende produkter.
- **Unngå:** dashbord med mange tall, «AI-glitter» (gnister, gradienter, maskot), tekst som skrives ut bokstav for bokstav, farge som eneste bærer av mening, og knapper som skriver hele brevet.

## Key Flows

### Flow 1: Amina registrerer seg og er klar for analyse (UJ-1)

1. Amina åpner appen og ser «Logg inn» og demobanneret (i demomodus).
2. Hun velger «Ny bruker? Opprett konto», skriver e-post og et passord på 7 tegn og trykker «Opprett konto».
3. Under passordfeltet står M10, og fokus går dit. Hun skriver 8 tegn og prøver igjen.
4. Hun blir logget inn og kommer til «Ny analyse» (FR-7).
5. Over «Analyser» ser hun infoboksen «Hvor teksten din går» med riktig tekst for modusen (FR-40).
- **Feil:** hvis e-posten finnes fra før, står FR-6-teksten over knappen, og passordfeltet tømmes.
- **Sperret innlogging:** etter 5 feilede innlogginger med samme e-post på 15 minutter står sperremeldingen fra FR-8 i feilboksen (`role="alert"`) over «Logg inn», og passordfeltet tømmes. E-postfeltet står igjen.

### Flow 2: Sensor går gjennom kjerneflyten i demomodus (UJ-2)

1. Sensor logger inn med testbrukeren og ser demobanneret.
2. Under «Analysehistorikk» ligger eksempelanalysen av sett 1. Sensor åpner den og ser 69 %.
3. Under «Ny analyse» trykker sensor «Prøv med eksempel». CV og annonse fra sett 1 fylles inn.
4. Sensor trykker «Analyser». Ventetilstanden vises kort (under 2 s, NFR-19).
5. **Høydepunktet:** resultatet viser 8 krav med status, sitat og KI-forslag. Sensor filtrerer på «Mangler» og ser krav 5 og 7.
6. Sensor velger «Hopp til brevutkast», huker av tre forslag og trykker «Kopier utkast». Knappen viser «Kopiert!».
- **Annen tekst:** laster sensor opp en egen CV, får hen eksempelsvaret med M11 over scoren (FR-4).

### Flow 3: Jonas lager en analyse og et brevutkast (UJ-3)

1. Jonas velger CV-fila si, limer inn annonsen og lar tonen stå på «Nøytral».
2. Han trykker «Analyser» og ser «Analyserer … dette kan ta opptil 30 sekunder».
3. Resultatet viser 63 %, kravene i annonsens rekkefølge og KI-forslag ved kravene som er delvis eller mangler.
4. Han huker av fire brevforslag. Utkastet bygger seg opp underveis, og han kopierer det.
- **KI-feil eller tidsavbrudd:** han havner tilbake på skjemaet med feilboksen (M6 eller M7). Annonsen og tonen står igjen, og han trykker «Prøv igjen».

### Flow 4: Emil laster opp feil fil (UJ-4)

1. Emil velger `CV.docx`. Under filfeltet står «Bare PDF og TXT støttes i denne versjonen.» Annonsen står igjen.
2. Han velger en skannet PDF og får FR-16-teksten. En skadet PDF gir samme tekst. En tom fil gir M1, og en fil på over 5 MB gir M2.
3. Han limer inn «test» og får M3 under annonsefeltet. Ingen KI-kall blir gjort (FR-20).
4. En CV på 16 000 tegn går gjennom, og resultatet viser M5.

### Flow 5: Ingrid sletter dataene sine (UJ-5)

1. Ingrid åpner «Analysehistorikk» og ser tre analyser med dato, stilling og match.
2. Hun trykker «Slett» ved én analyse, og dialogen D1 åpnes. Hun trykker «Slett for godt», og statusregionen sier M16.
3. Hun trykker «Slett alle analyser» (D2), og historikken viser M14.
4. På «Personvern», under «Dine data», trykker hun «Slett konto» (D3). Hun blir logget ut og ser M18 på «Logg inn».
- **Avbryt:** «Avbryt» eller Esc i en dialog sletter ingenting, og fokus går tilbake til knappen.

## Meldingstekster

Godkjent i [UX-8](decisions.md#ux-8--meldingstekster-og-tone) og [UX-9](decisions.md#ux-9--sletting-dialoger-filter-appnavn-og-tekst-om-anthropic). Tekster merket «PRD» står ordrett i PRD-en og må ikke endres uten at PRD-en endres først.

| # | Når | Tekst | Kilde |
|---|---|---|---|
| — | Feil filformat | Bare PDF og TXT støttes i denne versjonen. | PRD, FR-13 |
| — | PDF uten tekst | Fant ingen tekst i PDF-en. Prøv en PDF med tekst eller en TXT-fil. | PRD, FR-16 |
| — | E-post finnes ved registrering | Kunne ikke opprette konto. Har du allerede en konto, prøv å logge inn. | PRD, FR-6 |
| — | Feil ved innlogging | Feil e-post eller passord | PRD, FR-8 |
| — | Innlogging sperret (5 feil på 15 minutter) | For mange feilede innlogginger. Vent 15 minutter og prøv igjen. | PRD, FR-8 |
| — | Sitat ikke bekreftet | Sitatet kunne ikke bekreftes i CV-en | PRD, FR-25 |
| — | Krav som mangler | Ingen dekning i CV-en | PRD, FR-24 |
| — | Venting | Analyserer … dette kan ta opptil 30 sekunder | PRD, FR-30 |
| — | Ukjent eller annens analyse | Fant ikke analysen | PRD, NFR-7 |
| — | Ingen stillingstittel | Uten tittel | PRD, FR-27 |
| M1 | Tom fil | Filen er tom. Velg en CV-fil med innhold. | UX-8, FR-14 |
| M2 | For stor fil | Filen er for stor. Grensen er 5 MB. | UX-8, FR-15 |
| M3 | Annonsen er for kort | Annonsen er for kort. Lim inn minst 100 tegn. | UX-8, FR-17 |
| M4 | Annonsen er for lang | Annonsen er for lang. Grensen er 10 000 tegn. | UX-8, FR-17 |
| M5 | Lang CV | CV-en er lengre enn 15 000 tegn. Analysen gjelder bare de første 15 000 tegnene. | UX-8, FR-18 |
| M6 | KI-feil (nøkkel, beløpsgrense, nett) | Analysen kunne ikke gjøres nå. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen om litt. | UX-8, FR-29 |
| M7 | Tidsavbrudd | Analysen tok for lang tid. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen. | UX-8, FR-29 |
| M8 | KI-svaret kan ikke leses | Svaret fra KI-en kunne ikke leses. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen. | UX-8, FR-28 |
| M9 | Ugyldig e-post | Skriv en gyldig e-postadresse, for eksempel navn@eksempel.no. | UX-8, FR-6 |
| M10 | For kort passord | Passordet må ha minst 8 tegn. | UX-8, FR-6 |
| M11 | Eksempelsvar | Dette er et eksempelsvar. Det gjelder ikke CV-en du lastet opp. | UX-8, FR-4 |
| M12 | Mangler CV / annonse | Velg en CV-fil. / Lim inn annonsen. | UX-8 |
| M13 | Kopiering | a: Kopiert! / b: Kunne ikke kopiere. Merk teksten og trykk Ctrl+C. | UX-8, FR-35 |
| M14 | Tom historikk | Du har ingen analyser ennå. + lenken «Start en ny analyse» | UX-8 |
| M15 | Utløpt sesjon | Du ble logget ut fordi du ikke har vært aktiv på 8 timer. Logg inn igjen. | UX-8, NFR-6 |
| M16 | Én analyse slettet | Analysen er slettet. | UX-9, FR-38 |
| M17 | Alle analyser slettet | Alle analysene dine er slettet. | UX-9, FR-39 |
| M18 | Konto slettet | Kontoen din og alle analysene dine er slettet. | UX-9, FR-11 |
| D1 | Dialog: slett én | Tittel «Slette analysen «`{tittel}`»?» · «CV-teksten, annonsen og resultatet slettes for godt. Det kan ikke angres.» · Avbryt / Slett for godt | UX-9, FR-38 |
| D2 | Dialog: slett alle | Tittel «Slette alle analysene dine?» · «Alle `{antall}` analyser med CV-tekst, annonser og resultater slettes for godt. Kontoen din blir værende.» · Avbryt / Slett alle for godt | UX-9, FR-39 |
| D3 | Dialog: slett konto | Tittel «Slette kontoen din?» · «Kontoen og alle analysene dine slettes for godt, og du blir logget ut. Det kan ikke angres.» · Avbryt / Slett konto for godt | UX-9, FR-11 |
| M19 | Ingen treff i filteret | Ingen krav har status `{status}`. | UX-9, UX-2 |
| M20 | Ingen KI-forslag ved kravet | KI-en ga ikke noe forslag for dette kravet. | Code review E05, FR-32 |
| M21 | Ingen brevforslag | Ingen brevforslag for denne analysen. | Code review E05, FR-34 |
