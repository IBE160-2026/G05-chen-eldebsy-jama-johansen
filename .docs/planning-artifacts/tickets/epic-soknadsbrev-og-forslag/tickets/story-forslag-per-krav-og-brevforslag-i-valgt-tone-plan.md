---
title: "Forslag per krav og brevforslag i valgt tone"
ticket: 1
status: in-progress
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
  - `test/unit/analyze.test.js`: sett 1 gir 6 brevforslag med kravnumre, alle på dekkede eller delvise krav. Sett 3 gir nøytrale brevforslag, bare på dekkede eller delvise krav, og ingen nevner truck (NFR-11). Forslag ved delvis og mangler, ikke ved dekket (FR-32). En stub med brevforslag på bare manglende krav får det fjernet, også etter at sitatsjekken har satt et krav ned til mangler. Et forslag som bygger på både et dekket og et manglende krav, blir stående. Samme rydding i Claude-modus med stub-klienten
  - `test/unit/seed.test.js` eller `test/api/resultat.test.js`: API-et gir brevforslagene med `kravNr`
  - `test/e2e/brevforslag.spec.js` (ny): sett 1 viser 6 brevforslag med «Bygger på krav …», en felles KI-boks, KI-bokser ved krav 5, 6 og 7 og ingen ved de dekkede, og «Hopp til brevutkast» gir fokus på overskriften. Sett 3 gjennom skjemaet med tone formell viser «Tone: nøytral»

Ingen nye pakker. Ingen endring i PRD-en, prompten eller skjemaet.

## Valg

- **Brevforslagene i 5-1 har ingen avkrysningsboks.** Avhuking, utkast og «Kopier utkast» er 5-2 (FR-34, FR-35). 5-1 viser lista og den felles KI-boksen
- **Nummerering etter rydding:** de gjenværende forslagene nummereres på nytt, så «forslag 1 og 3» i 5-2 alltid peker på det brukeren ser
- **Et krav som sitatsjekken setter ned fra dekket til delvis, har ikke noe formuleringsforslag** (KI-en gir aldri forslag til et dekket krav, se «Åpent for 5-1» i planen for 4-1). Appen skriver ikke egen tekst i stedet, fordi all KI-tekst skal komme fra KI-en og NFR-11 forbyr å finne på noe. Kortet viser «Sitatet kunne ikke bekreftes i CV-en» som før. Dette er et åpent spørsmål til gruppa (se under)
- **Et krav som settes ned fra delvis til mangler**, beholder KI-forslaget og viser det i KI-boksen
- **Tonen:** OQ-6 er allerede løst i `velgTone()` (E01). 5-1 legger bare til testene for sett 3 og eksempelsvaret i nettleseren
- **Lenken «Hopp til brevutkast»** bruker `href="#brev"`, og et klikk flytter i tillegg fokus til overskriften med `focus()`, slik UX krever

## Åpne spørsmål til gruppa (fra guidens steg 17, ikke bygget)

Guidens prompt for steg 17 sier noe som PRD-en og storyene ikke har med i v1. Etter Davids grenser er ingenting av dette bygget eller fjernet fra noe dokument. Gruppa avgjør, og et ja betyr at PRD-en endres først.

1. **Nøkkelord:** guiden sier at brevet bygger på «CV, annonse, tone og nøkkelord». PRD-en har ingen egen nøkkelordliste. ATS-relevansen per krav dekker nøkkelordene i dag (briefen, «Open Questions»: nøkkelord/tone)
2. **Redigere brevet:** guiden sier at brukeren kan redigere brevet. EXPERIENCE.md sier at utkastet «ikke er redigerbart», og FR-34 sier «uten ny tekst»
3. **Laste ned som .txt:** guiden sier at brevet kan lastes ned som .txt. Ingen FR har det. «Kopier utkast» (FR-35) er med
4. **Malbrev i demomodus:** guiden sier at demomodus gir «et enkelt malbrev med feltene fylt ut, merket «Demomodus»». PRD-en (FR-3, FR-4, OQ-6) sier at demomodus bruker brevforslagene i mock-svarene, og demobanneret står på alle sider
5. **Delvis etter sitatsjekk uten forslag:** skal kortet ha en fast tekst fra appen når KI-en ikke ga noe formuleringsforslag? Det trenger i så fall en ny meldingstekst i EXPERIENCE.md

## Akseptkriteriene

Fylles ut etter at testene er kjørt.
