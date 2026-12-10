---
title: "Testbrukeren og eksempelanalysen finnes etter oppstart, kryptert"
ticket: 2
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 2-2

Planen ble godkjent av Mahad H Jama 2026-12-10, før koden ble skrevet, sammen med de fire forslagene under «Avvik». Testene ble skrevet først og sett røde.

## Filer

- `lib/crypto.js`: AES-256-GCM per felt med ny IV på 12 byte. Format `v1` · IV · tag · chiffertekst, AAD `analyse-id:feltnavn`. `lastNokkel()` leser `ENCRYPTION_KEY` eller `data/encryption.key`, eller lager fila med 0600. Ugyldig nøkkel gir `NokkelFeil` med én norsk linje
- `lib/analyses.js`: `lagre`, `liste`, `hent` og `harKilde`. Krypterer de fire feltene og filtrerer på `bruker_id`. Id-en er 16 byte base64url (AD-8)
- `lib/seed.js`: `TESTBRUKER` og `seed()`. Lager testbrukeren og eksempelanalysen av sett 1 (nøytral tone) når de mangler
- `lib/routes/analyser.js`: `GET /api/analyser` og `GET /api/analyser/:id`, med `404 ikke_funnet` og `500 kan_ikke_lese_data`
- `lib/users.js` (`finnId`), `lib/messages.js` (to tekster), `lib/log.js` (`dekrypteringFeilet` og `stopp`), `lib/app.js` (tar imot nøkkelen)
- `server.js`: konfig → nøkkel → database → seeding → lytt. `lib/db.js` lastes etter nøkkelsjekken, så Node 22 ikke skriver SQLite-advarselen når nøkkelen er ugyldig
- `README.md` (testbruker og nøkkel) og arkitekturen 1.2.1 (AD-12)
- Tester: nye `test/unit/crypto.test.js`, `seed.test.js`, `oppstart.test.js`, `test/api/analyser.test.js` og `test/e2e/testbruker.spec.js`. Endret: `test/helpers/start-app.js`

Ingen nye pakker.

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-5 Tom database | `seed.test.js`, `analyser.test.js`, `testbruker.spec.js` | Testbrukeren logger inn og har én analyse |
| FR-5 Slett eksempelanalysen, start på nytt | `seed.test.js` | Den finnes igjen. Det samme gjelder en slettet testbruker. Ingen dubletter |
| FR-5 README | Gjennomlesing | E-post, passord og «bare for fiktive data» står i «Konto og innlogging» |
| NFR-1 Søk i `app.db` etter linjer fra `cv.txt` | `seed.test.js` | Ingen treff, heller ikke for annonsen, stillingstittelen og en begrunnelse |
| NFR-1 Kryptert felt kopiert til en annen analyse-id | `seed.test.js`, `crypto.test.js` | `DekrypteringsFeil` med id og feltnavn |
| NFR-2 Start uten `ENCRYPTION_KEY` | `crypto.test.js`, `oppstart.test.js` | `encryption.key` lages med 0600, og neste oppstart bruker samme nøkkel. 0600 er sjekket i Node 22 på Linux og i Docker |
| NFR-2 `ENCRYPTION_KEY=abc`, 16 byte og ødelagt nøkkelfil | `oppstart.test.js` (barneprosess) | Exit-kode 1, én norsk linje, ingen stack trace og ikke nøkkelen. Også sjekket i Node 22 |
| NFR-1 Data kryptert med én nøkkel, startet med en annen | `analyser.test.js` | `GET /api/analyser/:id` og `/api/analyser` gir 500 `kan_ikke_lese_data`, og `/api/meta` svarer 200. Loggen har analyse-id og feltnavn, ikke innholdet |
| AD-8 En annen brukers analyse | `analyser.test.js`, `seed.test.js` | 404 «Fant ikke analysen» og en tom liste |

`npm test`: 155 av 155 grønne. `npm run test:e2e`: 16 av 16 grønne. Docker: `docker compose up --build` gir 200 på `/logg-inn`. Testbrukeren logger inn og henter analysen. Etter `down` og `up` er analysen der med samme id, og nøkkelfila er den samme (0600, eier `node`).

## Avvik og ting å vite

- `GET /api/analyser` og `/:id` hører til FR-36 og FR-37 (6-1), men Verification i 2-2 krever dem. Svaret har feltene som er lagret. `antall` og `sitatIkkeBekreftet` kommer i 4-1. Godkjent av Mahad.
- `match_score` for eksempelanalysen er `null` til `score.js` kommer i 4-1. Da må seedingen regne den ut (69 %). Står i issues.md. Godkjent av Mahad.
- AD-12 har fått et unntak for linjen om feil ved dekryptering, så den kan ha analyse-id og feltnavn slik AD-6 krever. Arkitekturen 1.2.1. Godkjent av Mahad.
- Testbrukeren er `sensor@eksempel.no` / `Testbruker123`. Ingen dokumenter bestemte dette fra før. Godkjent av Mahad.
- Feilmeldingen ved `500 kan_ikke_lese_data` er «De lagrede dataene kunne ikke leses.». EXPERIENCE.md har ingen tekst for denne feilen.
- Lokalt med Node 24 finnes ikke SQLite-advarselen, så feilen med to linjer ble bare funnet ved å kjøre testen i Node 22.
- 3-2 kan bruke `createAnalyses(db, nokkel).lagre()`, og 6-1 kan legge sletting til i `lib/analyses.js`.