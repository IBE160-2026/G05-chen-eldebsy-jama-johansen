---
title: "Brukeren setter sammen og kopierer et brevutkast"
ticket: 2
status: in-progress
assignee: "David Chen"
---

# Plan og gjennomgang: 5-2

David Chen godkjente planen på forhånd 2026-12-10. Storyen ble bygget i en sky-økt mens han var borte, innenfor grensene han satte: ingen endring i PRD-en, ingen ny stakk, ingen nye pakker og ingenting tatt bort fra guiden. Akseptkriteriene er klare og testbare, så storyen får `refined: true`.

## Filer

- `public/js/felles/utkast.js` (ny, arkitekturen: «Avhuking og utkast skjer bare i nettleseren»): `lagUtkast(brevforslag, valgteNr)` gir teksten i de avhukede forslagene i rekkefølgen de står i lista, skilt med ett mellomrom, uten ny tekst. Ren funksjon uten DOM, så node:test kan teste den direkte
- `lib/messages.js`: «Huk av minst ett forslag for å lage et utkast.», «Kopier utkast», M13a «Kopiert!» og M13b «Kunne ikke kopiere. Merk teksten og trykk Ctrl+C.» fra EXPERIENCE.md
- `public/analyse.html`: seksjonen «Utkast» med `h2`, teksten «Bare teksten i forslagene du har huket av.», utkastboksen, knappen «Kopier utkast» og en skjult statusregion
- `public/js/analyse.js`: hvert brevforslag blir en avkrysningsboks der etiketten er hele forslagsteksten. Utkastet oppdateres med en gang. Uten avkrysning står teksten over, og knappen har `aria-disabled="true"`. «Kopier utkast» bruker `navigator.clipboard.writeText` og viser «Kopiert!» i 3 sekunder. Feiler det, vises M13b, og utkastteksten blir markert. Avhukingen lagres verken på serveren eller i `localStorage`
- `public/css/app.css`: avkrysningsboksen i brevforslagskortet, 2 px kant i `primary` når det er huket av, utkastboksen (`draft`) og knappen over hele bredden på 360 px
- Tester (skrives først):
  - `test/unit/utkast.test.js` (ny): forslag 3 og 1 huket av gir forslag 1 + forslag 3. Ingen huket av gir tom tekst. Ukjente nr ignoreres. Utkastet er bare tekst fra forslagene
  - `test/e2e/utkast.spec.js` (ny): huk av 1 og 3 i sett 1, «Kopier utkast», og utklippstavlen har forslag 1 og 3 i rekkefølge (Verify). M13a og «Kopiert!». Ingen avhuket etter ny åpning, og ingenting i `localStorage`. Uten avkrysning: teksten og `aria-disabled`. Kopiering som feiler gir M13b og markert tekst

Ingen nye pakker.

## Valg

- **Skilletegn:** forslagene skilles med ett mellomrom, slik EXPERIENCE.md sier («Forslagene skilles med mellomrom»)
- **Rekkefølge:** rekkefølgen i lista, ikke rekkefølgen brukeren huket av i
- **Knappen uten avkrysning** er `aria-disabled`, ikke `disabled`, så den fortsatt kan få fokus. Et trykk da sier «Huk av minst ett forslag for å lage et utkast.» i statusregionen
- **Utkastet kan ikke redigeres** (EXPERIENCE.md). Se åpne spørsmål

## Åpne spørsmål til gruppa (fra guidens steg 17, ikke bygget)

Samme spørsmål som i planen for 5-1. De som gjelder utkastet:

1. **Redigere brevet:** guiden sier at brukeren kan redigere brevet. EXPERIENCE.md sier at utkastet ikke er redigerbart, og FR-34 sier «uten ny tekst». Et redigerbart felt ville la brukeren skrive selv, men da er det ikke lenger bare KI-forslag
2. **Laste ned som .txt:** guiden sier at brevet kan lastes ned som .txt. Ingen FR har det. «Kopier utkast» (FR-35) er med
3. **Malbrev i demomodus** og **nøkkelord:** se planen for 5-1

## Akseptkriteriene

Fylles ut etter at testene er kjørt.
