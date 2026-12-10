---
title: "Brukeren sletter kontoen for godt"
ticket: 3
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 2-3

Mahad H Jama godkjente planen 2026-12-10, før koden ble skrevet. Han godkjente også at personvernsiden skal vise menyen for innlogget bruker (punkt fra 2-1). Testene ble skrevet først. 7 node-tester og 3 Playwright-tester var røde.

## Filer

- `lib/users.js`: `slett(id)` sletter raden i `brukere`. Sesjonene og analysene går med via `ON DELETE CASCADE` (AD-15).
- `lib/routes/konto.js`: `DELETE /api/konto` gir `204` og fjerner cookien. Ruten står bak `krevInnlogging` (401) og Origin-sjekken (403) i `lib/app.js`.
- `lib/messages.js`: M18 og D3, ordrett fra EXPERIENCE.md.
- `lib/pages.js`: plassholderne fylles per forespørsel:
  - `<!--STATUS-->` på «Logg inn» viser M15 (`?utlopt=1`) eller M18 (`?slettet=1`). Plassholderen het før `<!--UTLOPT-->`.
  - `<!--MENY-->` på personvernsiden gir menyen for innlogget eller utlogget bruker.
  - `<!--DINEDATA-->` gir boksen «Dine data» med «Slett konto», men bare når brukeren er innlogget.
- `public/personvern.html` og `public/logg-inn.html`: plassholderne.
- `public/js/felles/dialog.js`: `bekreft()` viser en `<dialog>` med `showModal()`. Fokus starter på «Avbryt», og Esc betyr avbryt. Etterpå går fokus tilbake til knappen. 6-1 kan bruke den til D1 og D2.
- `public/js/personvern.js`: D3, så `DELETE /api/konto`, så `/logg-inn?slettet=1`. Feiler kallet, vises meldingen i en `role="alert"`-boks.
- `public/css/app.css`: `.actions`, `.btn-secondary`, `.btn-danger`, `dialog` og `.dinedata` fra mockupen og DESIGN.md.
- Tester:
  - Nye: `test/api/konto.test.js` og `test/e2e/slett-konto.spec.js`.
  - Endret: `test/api/pages.test.js`, med 3 nye tester.

Ingen nye pakker. «Slett alle analyser» i «Dine data» kommer i 6-1, og resten av personvernsiden kommer i 6-2.

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-11 Bekreftelse | `slett-konto.spec.js` | «Slett konto» åpner D3 med tittel og tekst. Fokus står på «Avbryt» |
| FR-11 Avbryt | `slett-konto.spec.js` | «Avbryt» og Esc lukker D3, og fokus går tilbake til knappen. Etterpå kan brukeren logge ut og inn igjen |
| FR-11 Sletting | `konto.test.js` | `204` og en tom cookie. Det finnes ingen rader for brukeren i `brukere`, `sesjoner` og `analyser`, og analysene ble lagt inn med SQL. En annen brukers rader står igjen |
| FR-11 Etterpå | `pages.test.js`, `slett-konto.spec.js` | «Logg inn» med M18 i `role="status"`. Den gamle cookien gir `401` og `302` |
| FR-11 Samme e-post og passord | `konto.test.js`, `slett-konto.spec.js` | «Feil e-post eller passord» |
| FR-10 og AD-7 | `konto.test.js` | Uten sesjon gir ruten `401`, og fra en annen origin eller uten Origin gir den `403`. Ingenting slettes |
| NFR-4 | `db.test.js`, `konto.test.js` | `secure_delete` og `foreign_keys` er på, og CASCADE er testet |
| UX-4 «Dine data» bare innlogget | `pages.test.js`, `slett-konto.spec.js` | Boksen finnes bare med sesjon. Innlogget bruker får menyen med «Logg ut» |

`npm test`: 196 av 196 grønne. `npm run test:e2e`: 21 av 21 grønne. Storyen gjelder ikke Docker, så `docker compose` ble ikke kjørt.
