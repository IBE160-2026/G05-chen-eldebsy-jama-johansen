---
title: "Annonsen valideres, og avvist input står igjen uten KI-kall"
ticket: 2
status: in-review
assignee: "David Chen"
---

# Plan og gjennomgang: 3-2

Planen ble godkjent av David Chen 2026-12-10, før koden ble skrevet. Testene ble skrevet først og sett røde (8 av 10 API-tester og 3 av 3 Playwright-tester).

## Filer

- `lib/validate.js`: `validerAnnonse` (100–10 000 tegn etter trim, tegn telles som Unicode-tegn, tom gir M12) og `avkortCv` (de første 15 000 tegnene, uten å dele et tegn utenfor BMP)
- `lib/messages.js`: M3, M4, M5, M12 (`M12cv`, `M12annonse`), ordrett fra EXPERIENCE.md
- `lib/cv-text.js`: `filnavnUtf8` gjør filnavnet fra multer om fra latin1 til UTF-8 (AD-11)
- `lib/routes/analyser.js`: `POST /api/analyser` med multer `memoryStorage` (5 MB, 1 fil). Feltene sjekkes i skjemaets rekkefølge (CV, så annonse), og første feil gis med `felt`. Gyldig input går til `analyze()` og lagres kryptert med `kilde: 'bruker'`. Svar `201 { id }`
- `lib/app.js`: KI-klienten sendes inn i ruteren
- `public/ny-analyse.html`, `public/js/ny-analyse.js`, `public/css/app.css`: annonsefeltet med teller, tonen (Nøytral valgt), feilboks og «Analyser». Skjemaet sendes med `fetch`, så annonsen og tonen står igjen. Ved feil på CV-en tømmes filfeltet
- Tester: nye `test/api/ny-analyse.test.js` og `test/e2e/ny-analyse.spec.js`, og nye tilfeller i `test/unit/validate.test.js` og `test/unit/cv-text.test.js`

Ingen nye pakker (`multer` 2.5.0 lå i `package.json` fra 1-1).

## Valg

- Tonen tas imot her, men ugyldig tone avvises først i 3-3 (FR-22). Til da faller `analyze()` tilbake til nøytral
- Annonsen trimmes før den telles og lagres
- En for lang annonse som sprenger multers feltgrense (200 kB), gir også M4

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-17 99, 100, 10 000 og 10 001 tegn | `validate.test.js`, `ny-analyse.test.js` | M3 / 201 / 201 / M4 |
| FR-18 CV på 15 001 tegn | `ny-analyse.test.js` | `analyze()` får 15 000 tegn, og `cvAvkortet: true` |
| FR-19 Avvist fil med annonse og tone «formell» | `ny-analyse.spec.js` | Annonsen og «Formell» står igjen, fokus på CV-feltet |
| FR-20 Hvert avvisningstilfelle i FR-13–FR-17 og M12 | `ny-analyse.test.js` | Spionen på KI-klienten er ikke kalt, og ingen analyse er lagret |
| FR-15 5 MB + 1 byte | `ny-analyse.test.js` | 413 og M2 |
| FR-10 Uten cookie | `ny-analyse.test.js` | 401, og 403 fra en annen origin |
| Rute Gyldig CV og annonse fra sett 1 | `ny-analyse.test.js`, `ny-analyse.spec.js` | 201, analysen finnes for brukeren, og nettleseren går til `/analyse/:id` |
| AD-11 `cv.pdf` som `CV Åse Ødegård.pdf` | `ny-analyse.test.js`, `cv-text.test.js` | 201 og samme analyse som med vanlig navn |
| M12 Mangler CV eller annonse | `ny-analyse.test.js`, `ny-analyse.spec.js` | M12 ved feltet, fokus på første felt |
| NFR-3 Ingen CV-tekst i loggen | `ny-analyse.test.js` | Verken CV-tekst eller annonse står i loggen |

`npm test`: 231 av 231 grønne. Playwright: 29 av 29 grønne. `/analyse/:id` viser bare sideskallet til 4-1 er bygget.
