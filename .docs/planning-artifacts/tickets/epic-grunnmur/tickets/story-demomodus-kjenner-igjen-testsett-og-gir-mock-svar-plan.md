---
title: "Demomodus kjenner igjen testsett og gir mock-svar"
ticket: 3
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 1-3

Planen ble godkjent av Mahad H Jama 2026-12-10, før koden ble skrevet. Testene ble skrevet først og sett røde.

## Filer

- `lib/testset.js`: tegnavtrykk (NFKC, små bokstaver, bare bokstaver og tall, tegnene sortert, SHA-256) og oppslag i samme sett (AD-5)
- `lib/ai/mock-client.js`: leser avtrykkene og mock-svarene én gang ved oppstart
- `lib/analyze.js`: eneste inngang til KI, med velging av tone. Claude-grenen kommer i 4-2, og sitatsjekk og score kommer i 4-1
- `mock-svar/sett-1.json` … `sett-5.json`, `eksempel.json`
- `server.js`: mock-klienten lages i demomodus
- `test/unit/testset.test.js`, `test/unit/mock-svar.test.js`, `test/unit/analyze.test.js`, `test/helpers/testdata.js`, `test/fixtures/ikke-testsett-cv.txt`
- `README.md`: avsnittet «Demomodus og testsettene»

Ingen nye pakker.

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-3 Treff: `cv.txt` og `annonse.txt` fra sett 1–5 gir svaret for samme sett | `testset.test.js`, `analyze.test.js` | Grønn for alle fem |
| FR-3 Normalisert avtrykk: `\r\n`, doble mellomrom og tabulatorer, nye linjeskift og byttet linjerekkefølge | `testset.test.js` | Grønn for alle fem. Også `cv.txt` med CRLF fra Windows-utsjekken og LF i Docker |
| FR-3 Streng: annet navn, én linje fjernet, én linje lagt til, ett ord lagt til, ett årstall endret, ett tegn endret | `testset.test.js`, `analyze.test.js` | Ingen treff, og eksempelsvaret kommer |
| FR-3 Samme sett: CV fra sett 2 og annonse fra sett 1 (og omvendt) | `testset.test.js`, `analyze.test.js` | Ingen treff, og eksempelsvaret kommer |
| FR-3 TXT og PDF | — | `cv.pdf` sjekkes i 3-1, som storyen sier |
| FR-3 Mot fasit: samme krav (tekst) og statuser som `fasit.md` | `mock-svar.test.js` | Grønn for alle fem |
| FR-3 Toner (OQ-6): sett 1 har tre toner, sett 2–5 bare nøytral, og sett 3 med formell gir `tone: "noytral"` | `mock-svar.test.js`, `analyze.test.js` | Grønn |
| FR-4 Eksempelsvar med `eksempelsvar: true` for `ikke-testsett-cv.txt` | `analyze.test.js` | Grønn |
| FR-4 Uten sitatsjekk: sitatene er urørt | `analyze.test.js` (`krav` er lik fila) | Grønn. Sitatsjekken finnes ikke ennå. 4-1 må hoppe over eksempelsvaret |
| FR-4 Tone: personlig gir `tone: "noytral"` | `analyze.test.js` | Grønn |
| NFR-18 Én inngang, klienten utenfra, ingen import av `@anthropic-ai/sdk` utenom `lib/ai/claude-client.js` | `analyze.test.js` (søk i `lib/`, `public/`, `server.js`) | Grønn |
| NFR-19 Under 2 s i demomodus | `analyze.test.js` | Grønn, noen få ms |

`npm test`: 85 av 85 grønne. `npm run test:e2e`: 7 av 7 grønne. Docker: `docker compose up --build` gir `healthy` og `{"modus":"demo"}`. Containeren har `mock-svar/` og `testdata/`, og `analyze()` kjenner igjen sett 3 der.

## Avvik og ting å vite

- Tone-verdien i koden er `noytral` (arkitekturen, API og datamodell), ikke `nøytral` som storyen først sa. Storyen er rettet, og visningsteksten er «Tone: nøytral». Godkjent av Mahad.
- `analyze()` gir `{ tone, stillingstittel, eksempelsvar, krav, brevforslag, modell: 'mock', svartidMs }`. Ruten i 3-2 legger `eksempelsvar` i `merknader` slik API-et i arkitekturen viser.
- I fila har mock-svarene `brevforslag` per tone (`{ noytral: [...] }`). `analyze()` velger tonen og gir en liste.
- Ekstra sjekk utover storyen: hvert sitat i mock-svarene står ordrett i `cv.txt`, så sitatsjekken i 4-1 ikke nedjusterer fasit-svarene. Hvert brevforslag bygger bare på krav som er dekket eller delvis.
- Begrunnelser, ATS-forklaringer, forslag og brevforslag i `mock-svar/` er skrevet av KI. Gruppa bør lese dem gjennom (NFR-11).
- Docker: storyen endrer ikke Docker eller lagring, så `down`/`up` med data ble ikke sjekket på nytt (det ble gjort i 1-2).
