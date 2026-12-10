---
title: "Resultatsiden viser gap-analysen med sitatsjekk og match-score"
ticket: 1
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 4-1

Planen ble godkjent av Mahad H Jama 2026-12-10 før koden ble skrevet. Akseptkriteriene ble sjekket i planen og er klare og testbare, så storyen fikk `refined: true`. Testene ble skrevet først og sett røde (23 av 254 node-tester, fordi `lib/score.js`, `lib/quotes.js` og de nye feltene ikke fantes).

## Filer

- `lib/score.js` (ny): `antall(krav)` og `matchScore(krav)`. Regnes med heltall, (2 × dekket + delvis) × 50 / antall, så 62,5 alltid blir 63 (FR-26)
- `lib/quotes.js` (ny): `normaliser()` (NFC, alle mellomrom og linjeskift blir ett mellomrom) og `sjekkSitater(krav, cvTekst)`. Et sitat som ikke står ordrett i CV-teksten, fjernes, `sitatIkkeBekreftet` settes, og statusen går ett nivå ned (FR-25)
- `lib/analyze.js`: `vurder()` gjør sitatsjekk, score og «Uten tittel» i rekkefølgen i AD-3. Eksempelsvaret hopper over sitatsjekken (NFR-12). `analyze()` gir `matchScore`
- `lib/routes/analyser.js` og `lib/seed.js`: lagrer `matchScore`. Seedingen bruker `vurder()`, så testbrukerens analyse får 69
- `lib/analyses.js`: `hent()` gir `antall` og `sitatIkkeBekreftet` på hvert krav. En analyse uten lagret score (seedet før 4-1) får scoren regnet ut fra kravene
- `lib/messages.js`: «Sitatet kunne ikke bekreftes i CV-en», «Ingen dekning i CV-en», «Uten tittel», M11, M19 og «Til analysehistorikken»
- `public/analyse.html`, `public/js/analyse.js` (ny), `public/css/app.css`: resultatsiden med tittel, dato og tone, M11 og M5 over scoren, scoreblokken, filteret og kravkortene. All tekst settes med `textContent`
- Tester: `test/unit/score.test.js`, `test/unit/quotes.test.js`, `test/api/resultat.test.js` og `test/e2e/resultat.spec.js` (nye), og nye tilfeller i `test/unit/analyze.test.js`. `test/unit/cv-text.test.js` forventer nå `sitatIkkeBekreftet: false`

Ingen nye pakker.

## Valg

- Forslag per krav (KI-boksen), brevforslagene, opprydding i dem (FR-33) og lenken «Hopp til brevutkast» hører til E05 (5-1 og 5-2) og er ikke med
- Settes et krav ned fra delvis til mangler, viser kortet både «Ingen dekning i CV-en» (FR-24) og «Sitatet kunne ikke bekreftes i CV-en» (FR-25)
- Et krav som mangler, får alltid `sitat: null`. Et tomt sitat ved dekket eller delvis regnes som ikke bekreftet
- Sammenligningen skiller mellom store og små bokstaver, fordi sitatet skal være ordrett
- `h2`-stilen gjelder bare resultatsiden (`#resultat h2`), så sidene til andre stories ikke endres før E07

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-26 Fasitene for sett 1–5 | `score.test.js`, `analyze.test.js` | 69, 69, 63, 63 og 38. 62,5 blir 63 |
| FR-26 KI-en avgjør ikke scoren | `analyze.test.js` | `matchScore: 100` i svaret blir ignorert, og scoren er 69 |
| FR-25 Oppdiktet sitat på dekket krav | `quotes.test.js`, `analyze.test.js`, `resultat.test.js` | Delvis, `sitat: null`, `sitatIkkeBekreftet: true`. Scoren går fra 69 til 63 i både analysen og lista |
| FR-25 Delvis med oppdiktet sitat | `quotes.test.js` | Mangler |
| FR-25 Sitat fra `cv.pdf` med andre linjeskift | `quotes.test.js` | «Har laget flere studentprosjekter …» går over et linjeskift i PDF-en og blir godtatt, også med tabulator og CRLF i sitatet. Alle sitatene i mock-svarene for sett 1–5 godtas mot både `cv.txt` og `cv.pdf` |
| FR-25 Visning | `resultat.spec.js` | «Sitatet kunne ikke bekreftes i CV-en» og den nye statusen, uten sitat |
| FR-23 Alle felt på alle krav | `resultat.test.js` | Status, begrunnelse, ATS-nivå og forklaring, `onskelig` og sitat finnes på alle 8 krav i testbrukerens analyse |
| FR-23 Ønskelig | `analyse.js` | Merket «Ønskelig» ved `onskelig: true`. Mock-svarene for sett 1 har ingen ønskelige krav, så det er ikke sett i nettleseren |
| FR-24 Sett 1 i nettleseren | `resultat.spec.js` | 2 krav med «Ingen dekning i CV-en» og 6 sitater med «Sitat fra CV-en:» |
| FR-27 Tom tittel | `analyze.test.js`, `resultat.test.js` | «Uten tittel» lagres og vises i analysen og i lista |
| NFR-7 B åpner A sin analyse | `resultat.test.js`, `resultat.spec.js` | 404 «Fant ikke analysen». Siden viser `h1` «Fant ikke analysen» og lenken «Til analysehistorikken» |
| FR-4 M11 | `resultat.spec.js` | En egen CV gir eksempelsvaret med M11 over scoren |
| FR-18 M5 | `resultat.spec.js` | `cvAvkortet` viser M5 |
| UX-2 Filter | `resultat.spec.js` | «Mangler» viser krav 5 og 7 og sier «Viser 2 av 8 krav». Et filter uten treff viser «Ingen krav har status delvis.» |
| Verify i storyen | `resultat.spec.js` og skjermbilder | 69 %, 8 krav med sitat eller «Ingen dekning i CV-en», og «Mangler» med 2 krav |

`npm test`: 275 av 275 grønne. Playwright: 37 av 39. De to som feiler, er fra 3-2 og 3-3 og feiler også uten endringene i 4-1. Med `core.autocrlf=true` på Windows har `annonse.txt` CRLF, men tekstfeltet gir LF. CI kjører på Linux. En midlertidig axe-sjekk (WCAG 2.1 AA) av resultatsiden fant ingen brudd på 1100 px eller 360 px, og siden ruller ikke vannrett på 360 px. Storyen gjelder ikke Docker.

## Åpent for 5-1

- Et krav som sitatsjekken senker fra dekket til delvis, har `forslag: null`, fordi KI-en ikke ga noe forslag til et dekket krav. FR-32 krever et formuleringsforslag ved delvis, så 5-1 må bestemme hva kortet viser da.
