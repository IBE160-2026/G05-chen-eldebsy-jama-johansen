---
title: "Code review E04 Gap-analyse (4-1, 4-2)"
dato: 2026-12-11
reviewer: David Chen (med Claude, bmad-code-review)
bygget_av: Mahad H Jama (4-1, 4-2)
commits: 78729b2..d539e19 (4-1 og 4-2), uten .logs
status: rettet og sett over, storyene er satt til done
---

# Code review E04 Gap-analyse

## Slik ble det gjort

- H5-gjennomgang med de samme fire uavhengige reviewerne som for E01–E03: Blind Hunter, Edge Case Hunter, Verification Gap og Intent Alignment.
- Diffen var commit-rekka for 4-1 og 4-2 (44 filer, 3043 linjer).
- Fasiten var epicen, storyene 4-1 og 4-2 med planene, PRD-en, EXPERIENCE.md og arkitekturen (AD-2, AD-3, AD-10, AD-14). 4-3 er ikke bygget og er ikke med.
- Hvert funn er sjekket mot koden på HEAD (d1a5a9f). Senere arbeid (5-1, 6-1 og rettelsene fra E03) har endret noen av filene, så noen funn var allerede rettet.
- Testene før gjennomgangen: `npm test` 371 av 371, og Playwright 62 av 62.

**Oppsummert:** 4 må avgjøres (avgjort, A1 rettet), 8 funn foreslått rettet, der David valgte R1–R3 (rettet) og R4–R8 er utsatt, 2 utsatt fra før, 17 avvist. Gjennomgangen av rettelsene ga 2 rettelser til.

**Testene etter rettelsene:** `npm test` 376 av 376 og Playwright 62 av 62.

## Må avgjøres

- [x] **A1 – Tidsgrensen på 60 s gjelder hvert kall, ikke hele analysen.** Avgjort av David 2026-12-11: (a), 60 s for hele analysen. Rettet i 0b3990a (arkitektur 1.2.4, AD-14). [lib/analyze.js:20-21, 120-141, 163-164]
  - `kallMedTidsgrense()` kjøres inne i løkka med `MAKS_KALL = 2`. Går det første kallet tregt og svaret har feil struktur, kan analysen ta nesten 120 s før M7 eller M8.
  - PRD-en (FR-29) sier «HVIS KI-kallet feiler eller ikke svarer innen 60 sekunder». Venteteksten fra EXPERIENCE.md sier «opptil 30 sekunder».
  - **Alternativer:**
    - (a) Én frist for hele analysen. Det andre kallet får bare tiden som er igjen av de 60 sekundene.
    - (b) Behold 60 s per kall, og skriv i PRD-en og arkitekturen at grensen gjelder hvert kall.
    - (c) La det være som det er.
  - **Anbefalt:** (a). Det er slik PRD-en er skrevet, og det er en liten endring i `analyze()` med en test med falske tidtakere.
  - Kilde: blind-hunter, edge-case-hunter og intent-alignment.
- [x] **A2 – Prompten sier ikke hva KI-en skal gjøre med mer enn 20 krav, og ikke når ATS er «middels».** Avgjort av David 2026-12-11: (b), vent til evalueringen i 4-3 er kjørt. Føres i issues.md. [prompts/gap-analyse.md:17, 40]
  - Prompten sier «Gi mellom 1 og 20 krav», og `validerSvar()` avviser svar med flere. En annonse med flere enn 20 krav kan derfor gi M8 hver gang, og «Prøv igjen» hjelper ikke.
  - Prompten forklarer «høy» og «lav», men ikke «middels». Det gjør ATS-nivået tilfeldig og vanskelig å måle i 4-3.
  - **Alternativer:**
    - (a) Lag versjon 2 av prompten nå: «Har annonsen flere enn 20 krav, ta med de 20 viktigste, må-krav først», og én linje om «middels». Legg en ny rad i `docs/ki-prompt.md` (AD-10).
    - (b) Vent til evalueringen i 4-3 er kjørt, og endre prompten da.
  - **Anbefalt:** (a). 4-3 er ikke kjørt ennå, så ingen målinger blir ugyldige, og evalueringen måler da den prompten som skal leveres.
  - Kilde: blind-hunter.
- [x] **A3 – Et krav som sitatsjekken setter ned, beholder begrunnelsen og forslaget fra den gamle statusen.** Avgjort av David 2026-12-11: (a), la det være. [lib/quotes.js:22, lib/ai/schema.js:80]
  - Dekket blir delvis uten forslag, fordi skjemaet setter forslaget til null for dekket. Delvis blir mangler og beholder begrunnelsen som sier at CV-en delvis dekker kravet.
  - Kortet viser «Sitatet kunne ikke bekreftes», så brukeren ser at noe er galt.
  - **Alternativer:**
    - (a) La det være. Meldingen forklarer at sitatet ikke ble funnet.
    - (b) Sett en fast tekst i forslaget når status går ned, for eksempel «Vis med et konkret eksempel fra CV-en at du har dette».
  - **Anbefalt:** (a). Begrunnelsen kommer fra KI-en og kan ikke skrives om i kode uten å finne på noe. Meldingen er ærlig om at sitatet ikke ble funnet.
  - Kilde: edge-case-hunter.
- [x] **A4 – Skjemaet godtar delvis og mangler uten forslag.** Avgjort av David 2026-12-11: (a), godta det. [lib/ai/schema.js:71, 80]
  - Prompten ber om forslag ved delvis og mangler, men `validerKrav()` godtar `forslag: null`. Et svar uten forslag lagres som gyldig.
  - **Alternativer:**
    - (a) Godta det. Kortet viser bare kravet uten forslag, og 4-3 måler hvor ofte det skjer.
    - (b) Regn det som feil struktur, så `analyze()` prøver én gang til og ellers gir M8.
  - **Anbefalt:** (a). Et manglende forslag er ikke verdt et nytt kall eller M8. Hele analysen ville da gått tapt for én tom tekst.
  - Kilde: blind-hunter.

## Skal rettes

David valgte 2026-12-11 å rette R1–R3 og A1. R4–R8 er ikke rettet og står under «Utsatt». Hver rettelse har en test som var rød før rettelsen, og en «Fiks:»-commit. R2 og R3 endrer de samme linjene og har derfor én commit.

- [x] **R1 (middels) – Analysehistorikken viser «null %» for analyser lagret før 4-1.** Rettet i 84655ca. [lib/analyses.js:52-57, public/js/historikk.js:89]
  - `hent()` regner ut scoren når `match_score` er tom, men `liste()` gjør det ikke. Med en database fra før 4-1 viser historikken «null %», mens resultatsiden viser 69 %.
  - Testen for analyser uten score sjekker bare `hent()`.
  - **Retting:** `liste()` regner ut scoren på samme måte når den er tom. Testen i `resultat.test.js` sjekker også lista.
  - Kilde: verification-gap og edge-case-hunter.
- [x] **R2 (middels) – Ved M8 står det ikke i loggen hvorfor svaret ble avvist.** Rettet i 5b674f4 (arkitektur 1.2.5, AD-12). [lib/analyze.js:144-153, lib/log.js:62-68]
  - `tolk()` kaster bort feilen fra `JSON.parse` og fra `validerSvar()`. Loggen sier bare `ki_ugyldig_svar`. Når 4-3 kjøres med ekte nøkkel, er det ingen måte å se om problemet er JSON, `max_tokens` eller skjemaet.
  - **Retting:** logg en fast årsak uten innhold: `json`, `max_tokens` eller `skjema`. Test i `log.test.js` og `analyze-claude.test.js`.
  - Kilde: blind-hunter.
- [x] **R3 (middels) – Tokens for kall som feiler, blir ikke registrert.** Rettet i 5b674f4. [lib/analyze.js:160-189]
  - Tokens summeres bare for analyser som lykkes. Feiler det andre kallet, er tokens fra begge kallene borte. OKR-4 (kostnad) blir målt for lavt, og akkurat de dyreste analysene mangler.
  - **Retting:** ta med `tokensInn` og `tokensUt` i loggen ved KI-feil. Tokens er tall og inneholder ikke personopplysninger.
  - Kilde: blind-hunter.
- [x] **R4 (middels, testhull) – Merket «Ønskelig» på kravkortet har ingen test (FR-23).** Utsatt: David valgte å ikke rette nå (2026-12-11). Ført i issues.md. [public/js/analyse.js:92]
  - **Retting:** Playwright-test i `resultat.spec.js` som setter `onskelig: true` på ett krav og ser «Ønskelig» bare på det kortet.
  - Kilde: verification-gap og intent-alignment.
- [x] **R5 (middels, testhull) – «Prøv igjen» ved M7 og M8 er ikke testet i nettleseren (FR-29).** Utsatt: David valgte å ikke rette nå (2026-12-11). Ført i issues.md. [public/js/ny-analyse.js:31]
  - Bare M6 er testet. Fjernes `ki_tidsavbrudd` eller `ki_ugyldig_svar` fra `KI_FEIL`, vises meldingen uten knapp, og ingen test feiler.
  - **Retting:** test i `venting.spec.js` med 504/M7 og 502/M8. Feilboksen skal ha «Prøv igjen», og feltene skal være låst opp.
  - Kilde: verification-gap og intent-alignment.
- [x] **R6 (middels, testhull) – At `ANTHROPIC_MODEL` og effort når Claude-klienten, er ikke testet.** Utsatt: David valgte å ikke rette nå (2026-12-11). Ført i issues.md. [server.js:44-57]
  - Valget av klient ligger i `server.js`, og ingen test går gjennom det i Claude-modus. Testen for modellen ser bare standardverdien i stubben.
  - **Retting:** flytt valget av klient til en liten funksjon i `lib/ai/` og test at `klient.modell` er `ANTHROPIC_MODEL`, og at standarden er `claude-haiku-5-5`.
  - Kilde: verification-gap.
- [x] **R7 (lav) – To tester sjekker mindre enn navnet sier.** Utsatt: David valgte å ikke rette nå (2026-12-11). Ført i issues.md. [test/unit/claude-client.test.js:70-73, 75-]
  - «AD-14: SDK-en lages med maxRetries 0 …» sjekker bare `klient.type`. Regelen holdes av `maxRetries: 0` per kall, og det er testet før.
  - AD-2-testen finner bare `import … from '@anthropic-ai/sdk'`, ikke `import('@anthropic-ai/sdk')` eller `require`.
  - **Retting:** gi den første testen et navn som sier hva den sjekker, og utvid søket i AD-2-testen.
  - Kilde: blind-hunter og verification-gap.
- [x] **R8 (lav) – `/analyse/<id>/` og en ødelagt %-kode gir «Noe gikk galt» i stedet for «Fant ikke analysen».** Utsatt: David valgte å ikke rette nå (2026-12-11). Ført i issues.md. [public/js/analyse.js:258-261]
  - Med skråstrek til slutt blir id-en tom, og siden henter lista. Med en ødelagt %-kode kaster `decodeURIComponent` en feil.
  - **Retting:** ta siste del av stien som ikke er tom, og vis «Fant ikke analysen» når id-en ikke kan leses. Test i `resultat.spec.js`.
  - Kilde: edge-case-hunter og blind-hunter.

## Utsatt (føres i issues.md)

- [x] **A2 – Prompt v2 (flere enn 20 krav og ATS «middels»).** Venter til evalueringen i 4-3 er kjørt, etter Davids valg.
- [x] **R4–R8** over: ikke rettet etter Davids valg.

- [x] **U1 – Uverifisert: ligaturer og myk bindestrek i PDF kan gjøre at ekte sitater avvises.** [lib/quotes.js:11-13] `normaliser()` bruker NFC, ikke NFKC, og fjerner ikke myk bindestrek eller orddeling over linjeskift. Hvis pdfjs gir «ﬁ» eller myk bindestrek, får et ekte sitat lavere status (middels). Avgjøres ved å kjøre en PDF med ligaturer gjennom uttrekket, for eksempel i 4-3.
- [x] **U2 – Et låst skjema kan komme tilbake med «Tilbake»-knappen (bfcache).** [public/js/ny-analyse.js] Det er samme funn som U8 i code review E03, som skal sjekkes i 7-2.

## Avvist

| Funn | Hvorfor avvist |
|---|---|
| Korte sitater («Java») går gjennom sitatsjekken | FR-25 krever bare at sitatet står ordrett. Det gjør det. |
| Taggfjerningen kan fjerne tekst over flere linjer ved `<cv-…` | Lav og svært sjelden. Sitatsjekken bruker den opprinnelige teksten. Å begrense mønsteret til én linje svekker vernet mot tagger som er delt over linjer. |
| `analyze(undefined)` gir TypeError | Ingen kaller gjør det. Ruten og seedingen sender alltid et objekt. |
| En status utenfor de tre i mock-svarene gir `undefined` | Mock-svarene er faste filer og testes. Eksempelsvar går ikke gjennom sitatsjekken. |
| Stubben importeres fra `test/` og krasjer i Docker | Krever `NODE_ENV=test` og `KI_KLIENT=stub` i Docker. Ingen gjør det. |
| Kallet fortsetter når brukeren lukker siden | Analysen lagres og kan åpnes fra historikken. Det er greit. |
| `max_tokens` gir et nytt kall som trolig også blir kuttet | FR-28 sier ett nytt forsøk ved feil struktur. 4-3 måler om det skjer. |
| Brevforslag kan peke på krav som sitatsjekken satte ned | Rettet i 5-1: `ryddBrevforslag()` kjøres etter sitatsjekken. |
| Like kravnumre i et brevforslag godtas | Bare utseende. Ingen feil i utkastet. |
| To Playwright-tester er røde med CRLF | Rettet i E03 (R5, `.gitattributes` og LF i testen). |
| Ticket-status er ikke med i diffen | Status ligger i `tickets.toml`, og 4-1 og 4-2 står i review. |
| Testen for M6–M8 leser ikke EXPERIENCE.md | Samme mønster som i resten av appen. Tekstene er sjekket mot EXPERIENCE.md. |
| NFR-3-testen leser bare app-loggen | Appen skriver ikke til konsollen andre steder. Claude-klienten er sjekket for `console`. |
| Typen på ekte SDK-feil er kanskje ikke `err.type` | Gjelder bare et felt i logglinja (lav). Sjekkes med ekte nøkkel i 4-3. |
| En score i Claude-svaret blir stille borte | Det er riktig etter FR-26. Skjemaet har ikke feltet. |
| FR-25-meldingen, M19 og M5 testes i nettleseren med omskrevet API-svar | Verifikasjonstabellen ber om node:test for logikken. Nettleseren tester bare visningen, og det er nok. |
| NFR-7 i nettleseren gjelder bare ukjent id | Det er det tabellen ber om. 404 for en annens analyse er testet i API-et. |

## Gjennomgang av rettelsene (punkt 5)

- To nye, uavhengige reviewere (Blind Hunter og Edge Case Hunter) gikk gjennom bare diffen for rettelsene (d1a5a9f..5b674f4, 385 linjer). Hvert funn er sjekket mot koden.
- **Rettet:**

| Funn | Rettelse |
|---|---|
| Ingen test for at det ikke blir noe nytt kall når første kall har brukt opp hele fristen (A1) | Test med falsk klokke. Sett rød uten sjekken av tiden som er igjen. c25bbe1 |
| To kommentarer om KI-loggen nevnte ikke årsak og tokens (R2, R3) | Rettet. dc994cc |
| Lista hentet det krypterte resultatet for alle analyser, ikke bare de uten score (R1) | Henter det bare når `match_score` mangler. dc994cc |
| Endringsloggen i arkitekturen sa ikke hvem som godkjente 1.2.5 | Rettet. dc994cc |

- **Avvist:**

| Funn | Hvorfor avvist |
|---|---|
| Fristen bruker `Date.now()`, som kan hoppe hvis klokka stilles | Lav og sjelden. `performance.now()` kan ikke gjøres falsk i node:test, så testen av A1 ville da trengt ekte ventetid. |
| Et nytt kall kan starte med bare noen få millisekunder igjen | Lav. Kallet avbrytes med en gang og gir M7, som er riktig. |
| `tidsgrenseMs` kan være NaN | Ingen kaller gir den. Bare testene sender den inn. |
| Ett ulesbart resultat stopper hele historikken, og ugyldig JSON gir 500 | Det gjelder allerede for tittelen (AD-6). Resultatet er alltid JSON med `krav`, og `hent()` leser det på samme måte. |
| `liste()` og `hent()` kan regne scoren ulikt | `matchScore()` bruker bare statusen, og den er lik i begge. |
| Tidsavbrudd i det nye forsøket logger ikke årsaken fra det første kallet eller antall kall | Lav. Tokens viser at det første kallet ble gjort. |
| Ingen API-test for tokens ved `ki_feil` og `ki_tidsavbrudd` | Testet i `analyze-claude.test.js` og `log.test.js`. Ruten sender feltene videre likt for alle tre feilene. |
| Endringsloggen i arkitekturen er ikke i rekkefølge (1.1.1) | Gjaldt fra før, og ikke denne endringen. |
| R3 burde vært ført inn i PRD-en først | Ingen krav er endret. NFR-3 gjelder fortsatt, og logging er en del av arkitekturen (AD-12). |
