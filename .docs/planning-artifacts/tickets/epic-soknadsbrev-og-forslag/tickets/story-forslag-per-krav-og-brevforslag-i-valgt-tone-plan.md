---
title: "Forslag per krav og brevforslag i valgt tone"
ticket: 1
status: done
assignee: "David Chen"
---

# Plan og gjennomgang: 5-1

David Chen godkjente planen på forhånd 2026-12-10. Storyen ble bygget i en sky-økt mens han var borte, innenfor grensene han satte: ingen endring i PRD-en, ingen ny stakk, ingen nye pakker og ingenting tatt bort fra guiden. Akseptkriteriene er klare og testbare, så storyen får `refined: true`.

## Filer

- `lib/analyze.js`: ny `ryddBrevforslag(brevforslag, krav)`. Den fjerner brevforslag der alle `kravNr` peker på krav som mangler etter sitatsjekken (FR-33, AD-3 punkt 4), og nummererer de som er igjen 1, 2, 3 … `vurder()` får `brevforslag` inn og gir dem ryddet tilbake, i rekkefølgen i AD-3: sitatsjekk, rydding, score, tittel. Demomodus, Claude-modus og seedingen går gjennom samme `vurder()`, så ingen kode kopieres
- `lib/seed.js`: bruker de ryddede brevforslagene fra `vurder()`
- `lib/messages.js`: tekstene fra EXPERIENCE.md: «Forslag fra KI», teksten i den felles KI-boksen over brevforslagene, «Hopp til brevutkast ↓», «Forslag til søknadsbrevet ({antall})» og «Bygger på krav …»
- `public/analyse.html`: lenken «Hopp til brevutkast ↓» øverst, og seksjonen «Forslag til søknadsbrevet» med `h2` som har `tabindex="-1"` og id `brev`
- `public/js/analyse.js`: KI-boksen «Forslag fra KI» ved hvert krav som er delvis eller mangler og har forslag (FR-32), lista med brevforslag med «Bygger på krav 1, 3» (FR-33), og at lenken flytter fokus til overskriften. All tekst settes med `textContent`
- `public/css/app.css`: fargene `ai` og `ai-bg` fra DESIGN.md, `.ai-boks` og brevforslagskortene
- Tester (skrives først):
  - `test/unit/brevforslag.test.js` (ny): sett 1 gir 6 brevforslag med kravnumre, alle på dekkede eller delvise krav. Sett 3 gir nøytrale brevforslag, bare på dekkede eller delvise krav, og ingen nevner truck (NFR-11). Forslag ved delvis og mangler, ikke ved dekket (FR-32). En stub med brevforslag på bare manglende krav får det fjernet, også etter at sitatsjekken har satt et krav ned til mangler. Et forslag som bygger på både et dekket og et manglende krav, blir stående. Samme rydding i Claude-modus med stub-klienten
  - `test/api/brevforslag.test.js` (ny): API-et gir brevforslagene med `kravNr`, i lagret tone, og et forslag på bare manglende krav blir aldri lagret
  - `test/e2e/brevforslag.spec.js` (ny): sett 1 viser 6 brevforslag med «Bygger på krav …», en felles KI-boks, KI-bokser ved krav 5, 6 og 7 og ingen ved de dekkede, og «Hopp til brevutkast» gir fokus på overskriften. Sett 3 gjennom skjemaet med tone formell viser «Tone: nøytral»

Ingen nye pakker. Ingen endring i PRD-en, prompten eller skjemaet.

## Valg

- **Brevforslagene i 5-1 har ingen avkrysningsboks.** Avhuking, utkast og «Kopier utkast» er 5-2 (FR-34, FR-35). 5-1 viser lista og den felles KI-boksen
- **Nummerering etter rydding:** de gjenværende forslagene nummereres på nytt, så «forslag 1 og 3» i 5-2 alltid peker på det brukeren ser
- **Et krav som sitatsjekken setter ned fra dekket til delvis, har ikke noe formuleringsforslag** (KI-en gir aldri forslag til et dekket krav, se «Åpent for 5-1» i planen for 4-1). Appen skriver ikke egen tekst i stedet, fordi all KI-tekst skal komme fra KI-en og NFR-11 forbyr å finne på noe. Kortet viser «Sitatet kunne ikke bekreftes i CV-en» som før. Dette er et åpent spørsmål til gruppa (se under)
- **Et krav som settes ned fra delvis til mangler**, beholder KI-forslaget og viser det i KI-boksen
- **Tonen:** OQ-6 er allerede løst i `velgTone()` (E01). 5-1 legger bare til testene: sett 3 i node:test og i nettleseren, og eksempelsvaret i node:test
- **Lenken «Hopp til brevutkast»** bruker `href="#brev"`, og et klikk flytter i tillegg fokus til overskriften med `focus()`, slik UX krever

## Åpne spørsmål til gruppa (fra guidens steg 17, ikke bygget)

Guidens prompt for steg 17 sier noe som PRD-en og storyene ikke har med i v1. Etter Davids grenser er ingenting av dette bygget eller fjernet fra noe dokument. Gruppa avgjør, og et ja betyr at PRD-en endres først.

1. **Nøkkelord:** guiden sier at brevet bygger på «CV, annonse, tone og nøkkelord». PRD-en har ingen egen nøkkelordliste. ATS-relevansen per krav dekker nøkkelordene i dag (briefen, «Open Questions»: nøkkelord/tone)
2. **Redigere brevet:** guiden sier at brukeren kan redigere brevet. EXPERIENCE.md sier at utkastet «ikke er redigerbart», og FR-34 sier «uten ny tekst»
3. **Laste ned som .txt:** guiden sier at brevet kan lastes ned som .txt. Ingen FR har det. «Kopier utkast» (FR-35) er med
4. **Malbrev i demomodus:** guiden sier at demomodus gir «et enkelt malbrev med feltene fylt ut, merket «Demomodus»». PRD-en (FR-3, FR-4, OQ-6) sier at demomodus bruker brevforslagene i mock-svarene, og demobanneret står på alle sider
5. **Delvis etter sitatsjekk uten forslag:** skal kortet ha en fast tekst fra appen når KI-en ikke ga noe formuleringsforslag? Det trenger i så fall en ny meldingstekst i EXPERIENCE.md

## Akseptkriteriene

Testene ble skrevet først og sett røde: node-testene feilet fordi `ryddBrevforslag` ikke fantes, API-testen for rydding feilet, og 4 av 5 Playwright-tester feilet. Testen for et nedjustert krav uten forslag var grønn fra start, fordi den sjekker at noe ikke vises.

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-32 Delvis | `test/unit/brevforslag.test.js`, `test/e2e/brevforslag.spec.js` | Krav 6 i sett 1 har formuleringsforslag i KI-boksen «Forslag fra KI». Alle delvise krav i sett 1–5 har forslag |
| FR-32 Mangler | `test/unit/brevforslag.test.js`, `test/e2e/brevforslag.spec.js` | Krav 5 og 7 i sett 1 og krav 7 og 8 i sett 3 har neste steg. Ingen KI-boks ved dekkede krav |
| FR-33 Brevforslag i valgt tone | `test/unit/brevforslag.test.js`, `test/api/brevforslag.test.js` | Sett 1 gir 6 forslag i formell, nøytral og personlig, ett per dekket eller delvis krav (krav 1, 2, 3, 4, 6, 8) |
| FR-33 Demomodus (OQ-6) | `test/unit/brevforslag.test.js`, `test/api/brevforslag.test.js`, `test/e2e/brevforslag.spec.js` | Sett 3 med formell eller personlig og eksempelsvaret med personlig gir nøytrale forslag og «Tone: nøytral». Eksempelsvaret er bare testet i node:test |
| FR-33 Kravnumre | `test/unit/brevforslag.test.js`, `test/e2e/brevforslag.spec.js` | Hvert forslag har `kravNr`, og siden viser «Bygger på krav 1» … «Bygger på krav 8» |
| FR-33 Rydding | `test/unit/brevforslag.test.js`, `test/api/brevforslag.test.js` | Et forslag på bare krav 5, eller på 5 og 7, fjernes, og resten nummereres 1–6. Et forslag på 2 og 5 blir stående. Et krav som sitatsjekken setter ned til mangler, tar med seg forslaget sitt (5 igjen). Det samme i Claude-modus med stub, og ingenting av dette blir lagret |
| UX Hopp | `test/e2e/brevforslag.spec.js` | «Hopp til brevutkast ↓» gir fokus på «Forslag til søknadsbrevet (6)», med mus og med Enter |
| FR-33 To testsett | `test/unit/brevforslag.test.js`, `test/e2e/brevforslag.spec.js` | Sett 1 (utvikler) og sett 3 (butikk), i node:test og i nettleseren |
| NFR-11 Sett 3 | `test/unit/brevforslag.test.js`, `test/e2e/brevforslag.spec.js` | Ingen brevforslag nevner «truck» eller «T1», og ingen bygger på krav 7 eller 8. Om Claude holder seg til CV-en, kan bare evalueringen (4-3) sjekke |
| NFR-14 Norsk | Mock-svarene og `messages.js` | Alle forslag og tekster er på norsk |
| Verify i storyen | `test/e2e/brevforslag.spec.js` og skjermbilde | Sett 1 i demomodus viser 6 brevforslag med kravnumre og et neste steg ved krav 5 og 7 |
| Ikke endret | `git diff` | Brevforslagene kommer fortsatt fra samme KI-kall. Prompten, skjemaet og PRD-en er ikke endret |

`npm test`: 353 av 353 grønne. Playwright: 46 av 46 grønne (i sky-økten med den forhåndsinstallerte Chromium via en lokal innpakning av `playwright.config.js`, som ikke ligger i repoet). En axe-sjekk (WCAG 2.1 AA) av resultatsiden fant ingen brudd på 1100 px eller 360 px, og siden ruller ikke vannrett på 360 px. Storyen gjelder ikke Docker.

## Code Review

### 2026-12-11

Code review E05 (Mahad, bmad-code-review): 5 må avgjøres, 6 skal rettes, 1 utsatt og 13 avvist for hele epicen. Alt står i [code-review-E05-2026-12-11.md](../../../../implementation-artifacts/code-review-E05-2026-12-11.md). Her er funnene for 5-1:

- [x] [Review][Decision] A2 Et delvis krav kan stå uten formuleringsforslag, og README lover at det alltid har ett. Anbefalt: (a) en fast tekst fra appen i stedet for KI-boksen
- [x] [Review][Decision] A3 «Bygger på krav» viser krav som mangler. Anbefalt: (b) ryddingen fjerner forslaget hvis det bygger på et krav som mangler
- [x] [Review][Decision] A4 Ingen tom-tilstand ved 0 brevforslag. Anbefalt: (a) ny meldingstekst, og utkastet skjules
- [x] [Review][Patch] R3 Tonen for sett 2, 4 og 5 er ikke testet gjennom analyze() [test/unit/brevforslag.test.js]
- [x] [Review][Patch] R4 Samme kravnummer to ganger eller feil rekkefølge i «Bygger på krav» [lib/analyze.js:66]
- [x] [Review][Patch] R5 Ingen test for at KI-tekst vises som tekst [public/js/analyse.js:110]
- [x] [Review][Patch] R6 Planen peker på feil testfil og nevner en nettlesertest som ikke finnes [denne fila]
- [x] [Review][Patch] G3 Testhjelperen og toppkommentaren fulgte den gamle regelen (gjennomgang av rettelsene) [test/unit/brevforslag.test.js, lib/analyze.js:8]

Alle punktene er rettet. Commitene står i code-review-E05-2026-12-11.md. Storyen er satt til done 2026-12-11 etter code review E05.
