# G05 — HDEM

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Medlemmer

- David Chen
- Hatem M Eldebsy
- Mahad H Jama
- Emelie Klingstrøm Johansen

## Kjøre appen med Docker (for sensor)

Krever Docker. Du trenger ingen konto og ingen API-nøkkel.

```
docker compose up --build
```

Åpne http://localhost:3000. Uten `.env` kjører appen i demomodus med lagrede eksempelsvar, og ingenting sendes ut. Et banner øverst på hver side viser det.

- Porten er bare åpen på maskinen selv (`127.0.0.1`), ikke på lokalnettet.
- Databasen ligger i Docker-volumet `cv-data`, så dataene er der fortsatt etter `docker compose down` og `up`.
- `docker compose down -v` sletter volumet og nullstiller appen.
- `docker compose ps` viser `healthy` når appen svarer. Helsesjekken spør `/api/meta` hvert 30. sekund.

## Demomodus og testsettene

I demomodus kaller appen aldri Claude. Den gir et lagret svar fra `mock-svar/`:

- Er CV og annonse fra samme testsett i `testdata/` (sett 1–5), får du svaret for settet. Det har samme krav og statuser som `fasit.md`.
- Er teksten noe annet, får du ett fast eksempelsvar, merket med at det ikke gjelder CV-en din.

Gjenkjenningen er streng. Mellomrom, linjeskift og rekkefølgen på linjene betyr ikke noe, så `cv.pdf` kjennes også igjen. Men ett endret tegn, for eksempel et annet navn eller årstall, gir eksempelsvaret (`lib/testset.js`). Bare sett 1 har brevforslag i alle tre tonene. De andre settene og eksempelsvaret gir nøytral tone.

## Kjøre appen uten Docker

Krever Node.js 22 (se `.nvmrc`). Også her starter appen i demomodus uten `.env`.

```
npm ci
npm start
```

Åpne http://127.0.0.1:3000. Databasen lages i `data/app.db`, som aldri committes.

Vil du bruke Claude, kopierer du `.env.example` til `.env` og fyller inn `ANTHROPIC_API_KEY`. Alle variablene er forklart i `.env.example`. `.env` brukes også av Docker.

## Tester

```
npm test                            # node:test: logikk og API, database i minnet
npx playwright install chromium     # én gang, laster ned nettleseren
npm run test:e2e                    # Playwright: appen i nettleseren, i demomodus
```

Ingen av testene trenger API-nøkkel eller nett. Playwright starter `node server.js` på port 3100 med en midlertidig datamappe og uten nøkkel. GitHub Actions kjører begge på hver push (`.github/workflows/test.yml`).
