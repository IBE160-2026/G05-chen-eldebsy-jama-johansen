---
title: "Brukeren ser, åpner og sletter egne analyser"
ticket: 1
status: done
assignee: "David Chen"
---

# Plan og gjennomgang: 6-1

Bygget etter guidens steg 18 («Historikk og personvern»). David Chen godkjente planen i chatten 2026-12-11 («ja») før testene ble skrevet. Storyen ble bygget i en sky-økt. Akseptkriteriene er klare og testbare, så storyen får `refined: true`.

## Filer

- `lib/analyses.js`: `slett(brukerId, id)` gir om en rad ble slettet, og `slettAlle(brukerId)` gir antallet. Begge filtrerer på `bruker_id` (NFR-7, AD-8). `secure_delete` er allerede på (AD-15)
- `lib/routes/analyser.js`: `DELETE /api/analyser/:id` gir `204`, eller `404 ikke_funnet` for ukjent id og for andres analyser. `DELETE /api/analyser` gir `204` og beholder kontoen. Sesjon og Origin-sjekk ligger allerede foran rutene i `app.js` (AD-7)
- `lib/messages.js`: M14, M16, M17, D1 og D2 ordrett fra EXPERIENCE.md
- `public/js/felles/slett-alle.js` (ny): D2 og `DELETE /api/analyser`, brukt av både historikken og personvernsiden, så koden ikke kopieres
- `public/historikk.html` og `public/js/historikk.js` (ny):
  - tabell med Dato, Stilling (lenke til `/analyse/:id`), Match og «Slett», nyeste først
  - M14 med lenken «Start en ny analyse» når lista er tom, og da vises ikke «Slett alle analyser»
  - D1 og D2 med `bekreft()` fra `public/js/felles/dialog.js`, og M16 og M17 i en statusregion
- `public/personvern.html` og `public/js/personvern.js`: «Slett alle analyser» med D2 i «Dine data», ved siden av «Slett konto» (UX-4)
- `public/css/app.css`: tabellen blir blokker under 600 px
- Tester (skrives først):
  - `test/api/historikk.test.js`: to brukere ser bare egne analyser, nyeste først. Å åpne en analyse gir 0 KI-kall (spion på klienten). Slett én gjelder bare egne, og en annen brukers id gir 404 og analysen står igjen. Slett alle beholder kontoen og rører ikke andres. Uten innlogging 401, og uten Origin 403
  - `test/e2e/historikk.spec.js`: lista og åpne fra den. D1 med «Avbryt» og med Esc sletter ingenting. Bekreftet D1 gir M16. D2 fra historikken og fra «Dine data» gir M17 og M14. Verify-flyten i storyen. Testene som sletter, bruker en ny bruker, så testbrukerens eksempelanalyse står igjen for de andre testene

Ingen nye pakker. Ingen endring i PRD eller stakk.

## Valg

- **Steg 18 i guiden:** «gamle sesjoner ryddes bort automatisk» er allerede bygget i 2-1 (`ryddUtlopte()` hver time i `lib/sessions.js`), og personvernsiden er 6-2 (in-review). Ingenting av det bygges på nytt
- **D2 viser antallet** analyser, slik teksten i EXPERIENCE.md krever («Alle {antall} analyser …»)
- **Knappen «Slett»** heter «Slett {tittel}» for skjermlesere, med tittelen skjult for øyet, slik som i mockupen
- **Etter sletting** står M16 eller M17 i en statusregion (`role="status"`), og fokus går til statusregionen (`#slettestatus`, `tabindex="-1"`), fordi knappen som åpnet dialogen er borte. Endret i 7-2 (B4.7): fokus på overskriften fikk Windows Skjermleser til å lese overskriften i stedet for M16 og M17

## Akseptkriteriene

Testene ble skrevet først og sett røde: 3 av 7 API-tester (de som sletter) og alle 7 Playwright-testene. De fire andre API-testene var grønne fra start, fordi lista, åpning, 401 og 403 fantes fra før. Testene sikrer at det fortsatt er slik.

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-36 Liste | `historikk.test.js`, `historikk.spec.js` | Dato, stilling (lenke) og match-score, nyeste først: sett 3 (63 %) over sett 1 (69 %) |
| FR-36 Tom | `historikk.spec.js` | M14 med lenken «Start en ny analyse», ingen tabell og ingen «Slett alle analyser» |
| FR-37 Åpne | `historikk.test.js`, `historikk.spec.js` | Spionen på mock-klienten teller 1 kall (da analysen ble laget) etter tre åpninger og lista. Lenken åpner analysen med 6 brevforslag |
| FR-38 Slett én | `historikk.test.js`, `historikk.spec.js` | `204`, og raden er borte fra databasen. D1 sletter bare den ene og viser M16. Slettet to ganger gir 404 |
| FR-38 Avbryt | `historikk.spec.js` | «Avbryt» og Esc i D1 og «Avbryt» i D2 sletter ingenting, og fokus går tilbake til knappen |
| FR-39 Dine data | `historikk.spec.js` | «Slett alle analyser» i «Dine data» åpner D2 med antallet |
| FR-39 Slett alle | `historikk.test.js`, `historikk.spec.js` | `204`, alle egne er borte, andres står igjen, og kontoen og innloggingen virker. M17 og M14 i historikken, M17 i «Dine data» |
| NFR-7 Egne | `historikk.test.js` | B ser bare egne. B som sletter As analyse, får 404 «Fant ikke analysen», og analysen står igjen |
| NFR-4, AD-15 | `historikk.test.js` | Raden er borte. `secure_delete` er på fra før (`lib/db.js`) |
| AD-7 | `historikk.test.js` | Uten innlogging 401, uten eller med feil Origin 403, og ingenting slettes |
| NFR-3 | `historikk.test.js` | Loggen har verken stillingstittel eller CV-tekst etter sletting |
| UX Under 600 px | Skjermbilde på 360 px | Hver rad er en blokk med «Dato:» og «Match:», og «Slett» går over hele bredden |
| Verify i storyen | `historikk.spec.js` og et eget skript mot en egen server | Testbrukeren åpner eksempelanalysen fra historikken (Playwright). Hele Verify, med sletting via D2, M17 og M14, ble kjørt med testbrukeren mot en egen server på port 3201, fordi de andre testfilene bruker testbrukerens analyse samtidig |

`npm test`: 366 av 366 grønne. Playwright: 58 av 58 grønne (i sky-økten med den forhåndsinstallerte Chromium via en lokal innpakning av `playwright.config.js`, som ikke ligger i repoet). axe (WCAG 2.1 AA) fant ingen brudd i historikken på 1280 og 360 px, i D2 eller i tom historikk, og siden ruller ikke vannrett på 360 px. Storyen gjelder ikke Docker.

## Code Review

### 2026-12-11 (Mahad H Jama, bmad-code-review)

Funnene står i `.docs/implementation-artifacts/code-review-6-1-og-7-1-2026-12-11.md`: 2 må avgjøres (A1 og A2, avgjort av Mahad), 14 skal rettes (R1–R9 gjelder 6-1, R10–R14 gjelder 7-1), 2 utsatt (U1 og U2, i `.logs/mahad-jama/issues.md`) og 28 avvist.

Alle punktene er rettet: A1, R1, R3–R9 og G2–G5 for 6-1 (R2 var ikke en feil, men har fått en test). Commitene står i code-review-6-1-og-7-1-2026-12-11.md. Storyen er satt til done 2026-12-11 etter code review 6-1 og 7-1.
