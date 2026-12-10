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
