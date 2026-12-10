---
title: "Brukeren laster opp CV som PDF eller TXT"
ticket: 1
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 3-1

Planen ble godkjent av Mahad H Jama 2026-12-10, før koden ble skrevet, sammen med de to valgene under «Valg». Før planen viste en prøve at `pdfjs-dist` gir samme tegnavtrykk for alle fem `cv.pdf` som for `cv.txt`. Testene ble skrevet først og sett røde.

## Filer

- `lib/cv-text.js`: `hentCvTekst(buffer)` gir `{ ok, tekst }` eller `{ ok: false, kode, melding }`. Sjekkene kommer i denne rekkefølgen: 0 byte (`tom_fil`), over 5 MB (`fil_for_stor`), `%PDF-` gjennom pdfjs (legacy-bygget, `isEvalSupported: false`, med en kopi av bufferen), og ellers UTF-8 med `fatal: true` og BOM fjernet (`feil_filtype`). En skadet PDF fanges og gir `pdf_uten_tekst` uten logging. `MAKS_FILSTORRELSE` eksporteres til multer i 3-2
- `lib/messages.js`: FR-13, FR-16, M1 og M2, ordrett fra EXPERIENCE.md
- `lib/app.js`: `GET /js/messages.js` serverer `lib/messages.js`, så nettleseren bruker de samme tekstene
- `public/ny-analyse.html`, `public/js/ny-analyse.js`, `public/css/app.css`: del 1 «CV-en din» som i mockupen. Nettleseren viser M1 og M2 under feltet
- `public/js/felles/skjema.js`: `nullstillFeil` virker uten feilboks
- `.gitattributes`: `*.pdf binary`, fordi `bilde.pdf` er ren ASCII og `autocrlf` ellers kunne endret xref-tabellen
- Tester: nye `test/unit/cv-text.test.js`, `test/e2e/cv-fil.spec.js`, `test/fixtures/bilde.pdf` (side med bare et rektangel) og `test/fixtures/skadet.pdf` (`%PDF-` og 2 KB byte med fast frø). Endret: `test/api/pages.test.js`

Ingen nye pakker.

## Valg

- 5 MB regnes som 5 × 1024 × 1024 byte, som multer `fileSize`
- En TXT med bare mellomrom gir M1, og en PDF med bare mellomrom gir FR-16-teksten

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-12 `cv.txt` og `cv.pdf` i sett 1–5 | `cv-text.test.js` | Alle linjene i `cv.txt` finnes. I PDF-en sjekkes hvert ord uten mellomrom, fordi uttrekket kan dele ord (AD-5) |
| FR-12 Tegnavtrykk | `cv-text.test.js` | `cv.pdf` gir samme avtrykk som `cv.txt` i alle fem settene, også i Node 22.24 |
| FR-12 `cv.pdf` + annonse til `analyze()` | `cv-text.test.js` | Mock-svaret for samme sett, ikke eksempelsvaret |
| FR-12 Ingen fil lagret | Gjennomlesing, `cv-text.test.js` | Bare buffer inn og tekst ut, ingen `fs` eller logg. Bufferen endres ikke |
| FR-13 `.docx` og `.png`, også med endelsen `.pdf` | `cv-text.test.js` | FR-13-teksten |
| FR-14 0 byte | `cv-text.test.js`, `cv-fil.spec.js` | M1 på serveren og i nettleseren |
| FR-15 5 MB + 1 byte | `cv-text.test.js`, `cv-fil.spec.js` | M2. Nøyaktig 5 MB godtas |
| FR-16 `bilde.pdf` | `cv-text.test.js` | FR-16-teksten |
| FR-16 `skadet.pdf` | `cv-text.test.js` | FR-16-teksten, ingen krasj |
| FR-13 UTF-8 med «Ærlig, økonomi, Åse» | `cv-text.test.js` | Teksten er uendret, og BOM fjernes |
| FR-13 Samme tekst i Latin-1 | `cv-text.test.js` | FR-13-teksten |
| UX Samme tekster | `pages.test.js`, `cv-fil.spec.js` | `/js/messages.js` er `lib/messages.js`, og nettleseren viser tekstene derfra |

`npm test`: 186 av 186 grønne. `npm run test:e2e`: 17 av 17 grønne. Storyen gjelder ikke Docker, så `docker compose` ble ikke kjørt. `cv-text.test.js` ble likevel kjørt i `node:22.24.0-bookworm-slim`, samme bilde som Dockerfile.
