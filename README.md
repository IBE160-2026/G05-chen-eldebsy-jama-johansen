# G05 — HDEM

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Medlemmer

- David Chen
- Hatem M Eldebsy
- Mahad H Jama
- Emelie Klingstrøm Johansen

## Kjøre appen lokalt

Krever Node.js 22 (se `.nvmrc`). Uten `.env` starter appen i demomodus med lagrede eksempelsvar, og ingenting sendes ut.

```
npm ci
npm start
```

Åpne http://127.0.0.1:3000. Databasen lages i `data/app.db`, som aldri committes.

Vil du bruke Claude, kopierer du `.env.example` til `.env` og fyller inn `ANTHROPIC_API_KEY`. Alle variablene er forklart i `.env.example`.

Docker (`docker compose up --build`) kommer i story 1-2.

## Tester

```
npm test
```

Testene bruker `node:test`, en database i minnet og ingen API-nøkkel eller nett.
