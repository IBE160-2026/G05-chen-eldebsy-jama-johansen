---
title: "Appen er åpen om Anthropic og personvern"
ticket: 2
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 6-2

Mahad H Jama godkjente planen 2026-12-10, før koden ble skrevet. Han godkjente også å rette teksten om kryptering, så den stemmer med koden. Skissen sa «CV-tekst og resultater», men `lib/analyses.js` krypterer også annonsen og stillingstittelen. Testene ble skrevet først. 3 node-tester og 5 Playwright-tester var røde.

## Filer

- `lib/pages.js`: `ANTHROPIC_TEKST` med de to tekstene fra UX-9. `<!--ANTHROPIC-TEKST-->` byttes ut fra modus én gang ved oppstart, slik som banneret (AD-9).
- `public/ny-analyse.html`: infoboksen «Hvor teksten din går» står i skjemaet, etter CV-delen. Annonsen og tonen (3-2, 3-3) skal stå over den, og «Analyser» under den.
- `public/personvern.html`: seks avsnitt med `h2` fra EXPERIENCE.md og skissen. «Dine data» står under dem og vises bare for innloggede brukere (fra 2-3).
- `public/css/app.css`: `.infoboks`.
- `playwright.config.js`: en andre server på 3101 i Claude-modus med en falsk nøkkel. Der lastes bare sider.
- Tester:
  - Nye: `test/e2e/personvern.spec.js`, med 5 tester.
  - Endret: `test/api/pages.test.js`, med 4 nye tester. En test fra 2-3 sjekker nå `id="dine-data"` i stedet for teksten «Dine data», fordi «Slik sletter du» nevner boksen.
- Utenfor storyen: `test/e2e/slett-konto.spec.js` (2-3) feilet også på `main` med `ERR_ABORTED`, fordi `page.goto` kolliderte med navigasjonen etter «Logg ut». Testen venter nå på `/logg-inn` først. Appkoden er ikke endret.

Ingen nye pakker.

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-40 Claude-modus | `pages.test.js`, `personvern.spec.js` (port 3101) | «CV-en og annonsen sendes til Anthropic (Claude) for analyse.» i infoboksen. Demoteksten og plassholderen finnes ikke |
| FR-40 Demomodus | `pages.test.js`, `personvern.spec.js` | «I demomodus sendes ingenting ut. Svaret kommer fra lagrede eksempelsvar.» Claude-teksten finnes ikke |
| FR-41 Innhold | `pages.test.js`, `personvern.spec.js` | Hva som lagres, AES-256-GCM, og at CV og annonse sendes til Anthropic med Claude |
| FR-41 Sletting | `pages.test.js`, `personvern.spec.js` | «Dataene ligger til du sletter dem selv», og avsnittet «Slik sletter du» |
| FR-41 Nøkkel | `pages.test.js`, `personvern.spec.js` | «Mister appen krypteringsnøkkelen, kan dataene ikke leses igjen.» |
| FR-41 Dine data | `pages.test.js`, `personvern.spec.js` | Uten innlogging finnes verken boksen eller «Slett konto». Med innlogging er «Dine data» den sjuende og siste `h2` |
| NFR-9 Ingen CDN | `personvern.spec.js` | Alle seks sidene ble lastet i demomodus, og alle forespørslene gikk til 127.0.0.1:3100 |

`npm test`: 200 av 200 grønne. `npm run test:e2e`: 26 av 26 grønne, kjørt to ganger. Storyen gjelder ikke Docker, så `docker compose` ble ikke kjørt.

## Åpne punkter

- «Slik sletter du» nevner sletting i analysehistorikken. Den kommer først i 6-1.
- For en utlogget bruker viser «Slik sletter du» til «Dine data nedenfor», men boksen vises bare etter innlogging. Teksten er ordrett fra skissen. 7-1 kan vurdere den.
