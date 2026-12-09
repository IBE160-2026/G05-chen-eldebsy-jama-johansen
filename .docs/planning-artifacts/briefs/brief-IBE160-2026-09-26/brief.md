---
title: "Product Brief: AI CV & Job Application Assistant"
status: rev. 3
created: 2026-09-26
updated: 2026-12-09
---

# Product Brief: AI CV & Job Application Assistant

**Fag:** IBE160 Programmering med KI — Høgskolen i Molde, høsten 2026
**Gruppe:** G05 — David Chen, Hatem M Eldebsy, Mahad H Jama, Emelie Klingstrøm Johansen
**Status:** rev. 2 (2026-12-08), oppdatert etter faglærers tilbakemelding av 2026-10-06 ([tilbakemelding-product-brief.md](tilbakemelding-product-brief.md)). Rev. 2 gjelder foran «Decision Points» i [addendum.md](addendum.md).
**Rev. 3 (2026-12-09):** kort merknad om at [PRD v1](../../prd-cv-assistent/prd-cv-assistent.md) avgjør de fire åpne spørsmålene under «Open Questions». Resten av briefen er uendret.

## Executive Summary

Jobbsøknader er en høyinnsats-prosess med lite tilbakemelding: en student skriver om samme CV og søknadsbrev for hver utlysning, får ikke noe signal på om det faktisk matcher det arbeidsgiveren ser etter, og finner det bare ut gjennom stillhet eller avslag. AI CV- og jobbsøknadsassistenten bryter dette mønsteret. En student logger inn, laster opp CV-en sin og limer inn en konkret stillingsannonse; verktøyet lager en gap-analyse mot kravene i annonsen, med synlig begrunnelse for hvert krav, og et søknadsbrev i forslagsmodus. Én CV blir til en tilpasset søknad på minutter i stedet for timer, samtidig som studenten ser hvordan KI-drevet rekrutteringsscreening vurderer en kandidat.

Utover den umiddelbare nytteverdien rammer oppgaveteksten dette eksplisitt som et læringsverktøy: det skal gi studenter "en realistisk opplevelse av hvordan AI brukes i rekruttering." Denne rammingen er et førsteklasses designmål her, ikke en bieffekt — verktøyet skal vise sin resonnering (hvorfor en kvalifikasjon flagges som mangelfull, hvorfor en formulering er mer ATS-relevant enn en annen), ikke bare levere en svart-boks-omskriving.

## The Problem

Studenter som søker på internships og jobber møter samme friksjon gjentatte ganger:

- **Hver søknad bør skreddersys, men skreddersøm er tidkrevende.** Å matche CV og søknadsbrev til en spesifikk annonses språk og krav krever reell innsats, så de fleste studenter gjenbruker en generisk versjon i stedet — som også leses som generisk av arbeidsgiveren.
- **Det finnes ingen tilbakemeldingsloop.** En student lærer sjelden *hvorfor* de ikke gikk videre i prosessen. De kan ikke se gapet mellom det de hevder og det annonsen krever, eller om dokumentet en gang overlever automatisk screening.
- **ATS-screening er en svart boks.** De fleste arbeidsgivere filtrerer nå søknader gjennom et Applicant Tracking System før et menneske leser dem, men studenter har ingen innsikt i hvordan denne filtreringen fungerer eller om formatering/formuleringer jobber mot dem.
- **Innsatsen er personlig.** En CV inneholder reelle personopplysninger (identitet, adresse, full arbeidshistorikk, noen ganger bilde/personnummer) — studenter overlater dette til et verktøy ofte uten å vite hvordan det lagres.

## The Solution

Et verktøy som tar studentens CV og en spesifikk stillingsannonse, og gir en gap-analyse og et søknadsbrevforslag pluss resonneringen bak dem — bak en innlogging, med personopplysningene håndtert varsomt (se `addendum.md` for den GDPR-tilpassede håndteringen).

**Kjerneflyten i v1, sett fra studenten:**

1. **Logg inn.** Studenten logger inn (sensor bruker en ferdig testbruker beskrevet i README).
2. **Last opp CV og lim inn annonsen.** Studenten laster opp CV-en som PDF eller TXT og limer inn annonseteksten i et tekstfelt.
3. **Les gap-analysen.** Skjermen viser kravene appen fant i annonsen. For hvert krav står status (dekket / delvis dekket / mangler), en begrunnelse som peker på hva i CV-en som dekker kravet eller ikke, og hvor relevant kravet er for ATS-screening.
4. **Få søknadsbrev i forslagsmodus.** Appen foreslår avsnitt og formuleringer til søknadsbrevet, knyttet til kravene i gap-analysen. Studenten velger selv hva som tas med. Appen skriver ikke om hele brevet.
5. **Kopier resultatet.** Studenten kopierer teksten videre til sitt eget dokument.

**Data inn (v1):** CV (PDF eller TXT), stillingsannonse som innlimt tekst.

**Data ut (v1):** gap-analyse med begrunnelse og ATS-relevans per krav, søknadsbrev i forslagsmodus. Alt på norsk.

**Om ATS-relevans:** moderne ATS-plattformer matcher i økende grad på semantisk relevans, ikke rå nøkkelord, og straffer nøkkelord-spamming (se `addendum.md` for kildebelagt detalj). Derfor er ATS-tilbakemeldingen ikke en egen modul med egen score. Den er en del av gap-analysen: for hvert krav viser appen om CV-en dokumenterer det med formuleringer en ATS kjenner igjen, og foreslår evidensbasert formulering mot annonsens faktiske krav, ikke nøkkelord-injeksjon.

## Language Model, Key, Cost and Demo Mode

- **Språkmodell:** Claude fra Anthropic, kalt via Anthropics API. Konkret modellversjon velges i arkitekturen.
- **Nøkkel:** API-nøkkelen ligger i `.env`, som aldri committes. Repoet har en `.env.example` som viser hvilke variabler som trengs, uten verdier.
- **Kostnad:** nøkkelen har en beløpsgrense satt hos Anthropic (f.eks. 20 dollar). Grensen gjør at gruppen aldri kan få en større regning enn den, også om noe går galt under utvikling.
- **Demomodus:** uten nøkkel starter appen i demomodus. Da kommer svarene fra lagrede mock-svar i stedet for fra språkmodellen, og appen viser tydelig at den kjører i demomodus. Sensor kan dermed kjøre hele kjerneflyten med `docker compose up --build` uten egen nøkkel.
- **Tester:** de automatiske testene bruker alltid mock-svar og trenger aldri nøkkel eller nett.
- **Én modul for KI-kall:** alle kall til språkmodellen samles på ett sted i koden, slik at de kan byttes ut med mock. Promptene lagres i repoet så sensor ser hvordan vi styrer KI-en.
- **Personvern:** med nøkkel sendes CV-teksten og annonseteksten til Anthropics API for å lage svaret. I demomodus sendes ingenting ut. CV-tekst logges ikke.

## What Makes This Different

Gap-analyse og søknadsbrev tilpasset annonsen er ikke det det eksisterende markedet har standardisert — ATS-nøkkelordscoring er nå hygienefaktor (JobScan, Rezi, Teal, Kickresume og andre gjør det alle). Der dette prosjektet kan differensiere, innenfor et prosjektomfang for et fag:

- **Transparens som en funksjon, ikke en begrensning.** Fordi oppgavens reelle mål inkluderer å lære bort hvordan KI-rekrutteringsscreening fungerer, er det å vise *resonneringen* bak hvert krav og forslag (ikke bare den omskrevne teksten) både det pedagogiske poenget og en reell differensiator mot kommersielle verktøy som gjemmer sin scoringslogikk. Dette er kjernen i v1.
- **"Hva du bør gjøre med gapet," ikke bare "her er gapet."** Eksisterende verktøy flagger manglende kvalifikasjoner; få kobler det med et konkret neste steg (en ferdighet å nevne, et prosjekt/en erfaring å synliggjøre som studenten allerede har). Avgjort i rev. 3: med i v1 (se Open Questions).
- **Bygget for studentens egen dokumenthistorikk (senere trinn).** Å ta inn tidligere søknader lar verktøyet lære studentens egen stemme i stedet for å generere generisk KI-klingende tekst. Dette er ikke med i v1.

## Who This Serves

**Primærbruker:** studenter i alle fagfelt som forbereder jobb- eller praksissøknader, som har en CV og søker på en konkret annonse og vil ha hjelp til å tilpasse søknaden — ikke få den skrevet fra bunnen. Appen skal virke for alle typer jobber, ikke bare IT-stillinger. Gruppa har valgt den brede målgruppen bevisst: kjerneflyten (krav i annonsen mot innhold i CV-en) er den samme uansett fagfelt, og testsettene skal derfor dekke stillinger fra flere fagfelt.

**Hvordan suksess ser ut for dem:** de forstår *hvorfor* materialet deres matcher eller ikke matcher en annonse, de får brukbare forslag til søknadsbrevet som de fortsatt kjenner igjen som sin egen skriving, og de går fra verktøyet med en klarere forståelse av hva en reell ATS gjør med søknaden deres.

## Success Criteria

Kriteriene under kan sjekkes med automatiske tester eller med faste testsett. Testsettene (fiktiv CV + annonse + fasit over krav og hvilke som mangler) legges i `testdata/` senere.

1. **Gap-analysen treffer fasiten:** for testsett 1–5 finner appen minst 80 % av kravene i fasiten, og minst 80 % av dem får riktig status (dekket / delvis / mangler). Måles med ekte språkmodell og rapporteres i dokumentasjonen.
2. **Begrunnelsen er alltid synlig:** hvert krav i gap-analysen har krav, status, begrunnelse og ATS-relevans. Testes automatisk ved å sjekke strukturen på svaret (med mock-svar).
3. **Søknadsbrevet er i forslagsmodus:** hvert forslag til søknadsbrevet viser til minst ett krav fra gap-analysen. Testes automatisk med mock-svar.
4. **Kjører uten nøkkel:** med `docker compose up --build` og uten API-nøkkel kan sensor logge inn med testbrukeren og gå gjennom hele kjerneflyten i demomodus.
5. **Tester trenger aldri nøkkel eller nett:** hele testpakken kjører grønt uten nøkkel og uten nettilgang.
6. **Filopplasting:** tekst hentes ut fra CV-ene i testsettene både som PDF og TXT. En ugyldig fil (feil format, tom fil, for stor fil) gir en forståelig feilmelding på norsk, og appen krasjer ikke.
7. **Innlogging:** en bruker som ikke er logget inn, får ikke tilgang til opplasting eller resultater, og ser bare sine egne data.
8. **Sletting:** en bruker kan slette alle sine dokumenter og resultater, og etterpå finnes de ikke i databasen.

## Scope

**v1 (det som leveres og vurderes):**

- Innlogging, med en testbruker for sensor.
- Opplasting av CV som PDF eller TXT.
- Stillingsannonse som innlimt tekst.
- Gap-analyse med synlig begrunnelse per krav, der ATS-relevans er en del av gap-analysen.
- Søknadsbrev i forslagsmodus.
- Ett språk: norsk (grensesnitt og KI-svar).
- Språkmodell-oppsett med demomodus, mock-svar og `.env.example` (se Language Model, Key, Cost and Demo Mode).
- Sletting av egne dokumenter og resultater.

**Senere trinn (ikke v1):**

- CV som DOC/DOCX.
- Annonse som lenke (henting og tolking av nettsider).
- Tidligere søknader som input, og læring av studentens egen stemme.
- Full omskriving av søknadsbrev eller CV.
- PDF-eksport.
- Engelsk og andre språk.

**Eksplisitt utenfor:** enhver betalings-/e-handelsflyt (per oppgaveteksten); faktisk innsending av søknader på studentens vegne (verktøyet forbereder materiale, det sender ikke søknader); rekrutterer-vendte funksjoner (dette er et rent studentvendt verktøy).

**Beslutningspunktene fra oppgaveteksten er avgjort:** forslag fremfor omskriving (full omskriving er et senere trinn), ingen fileksport i v1 (studenten kopierer teksten; PDF-eksport er et senere trinn), og norsk som eneste språk i v1.

## Vision

Hvis dette verktøyet fungerer som tiltenkt for faget, er det naturlige neste steget at det blir noe studenter faktisk tar i bruk før hver reelle søknad, ikke bare en engangsdemo for vurdering — de to funksjonene som ville bære det (å koble hvert gap med et konkret neste steg, og å lære en students egen stemme fra søknadshistorikken) er nøyaktig de delene det nåværende kommersielle landskapet (JobScan, Rezi, Teal, Kickresume) ikke gjør godt, så det er der en langsiktig versjon henter sin differensiering, i stedet for å konkurrere på ATS-scoring, som allerede er standardisert. Disse hører til senere trinn og skal ikke snike seg inn i v1.

Ved Høgskolen i Molde spesifikt er et verktøy som er ærlig om hva KI-screening faktisk gjør — i stedet for å love et magisk nøkkelordtrick — også et lite, konkret motsvar til kynismen studenter ofte har til "AI i rekruttering": det kunne plausibelt leve videre etter dette faget som noe skolens karriereveiledning peker studenter til, hvis gruppen ønsket å ta det så langt.

## Open Questions

> **Avgjort i rev. 3 (2026-12-09)** av [PRD v1](../../prd-cv-assistent/prd-cv-assistent.md):
>
> - **Neste steg for gap:** med i v1. Krav som mangler, får et neste steg, og krav som er delvis dekket, får et formuleringsforslag.
> - **Kryptering i ro:** med i v1. CV-tekst og resultater krypteres (se også [decisions.md](../../decisions.md)).
> - **Tone/stil:** med i v1 som ett enkelt valg for søknadsbrevet (formell, nøytral eller personlig, med nøytral som standard).
> - **Nøkkelord som input:** senere trinn.
>
> Spørsmålene under står igjen slik de var i rev. 2.

- **«Hva du bør gjøre med gapet» i v1?** Skal gap-analysen foreslå et konkret neste steg for krav som mangler, eller er det et senere trinn?
- **Kryptering i ro:** oppgaveteksten anbefaler kryptert lagring. Skal v1 kryptere lagrede CV-er, eller holder det med innlogging, sletting og at bare brukeren selv ser sine data?
- **Nøkkelord og tone/stil som input:** oppgaveteksten nevner dem som data inn. Forslag: senere trinn, siden v1-flyten er CV + annonse.
