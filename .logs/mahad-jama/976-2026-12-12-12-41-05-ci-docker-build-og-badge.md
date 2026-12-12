# CI: docker build og statusmerke

## 2026-12-12 kl. 12:41 — Mahad Jama

### Oppgave
Prompten ordrett:

> Ta steg 25: legg til docker build i .github/workflows/test.yml (lukker åpent punkt E01 A3), og legg til et statusmerke (badge) for workflowen øverst i README.md. Push og følg kjøringen med gh run watch til den er grønn. Feiler den: finn årsaken og rett den. Lukk E01 A3 i issues.md. Avslutt med «Standard avslutning» (commit «Prosess: GitHub Actions med docker build og badge»).

### Plan
- Egen jobb `docker` i workflowen. E01 A3 anbefalte å vente på `healthy`, så jobben bygger og starter appen uten `.env`.
- Merke øverst i `README.md`, `npm test`, push, `gh run watch`, og så lukke punktet.

### Resultat
- `.github/workflows/test.yml`: jobben `docker` kjører `docker compose build` og `docker compose up --wait --wait-timeout 120`, og skriver `docker compose logs` ved feil.
- `README.md`: statusmerke for workflowen `Tester` på `main`.
- `npm test`: 439 bestått, 0 feilet, 1 hoppet over.
- Commit `0f82dcf`. Kjøring 48969687351 var grønn på første forsøk (`test` 2m13s, `docker` 32s).
- E01 A3 er lukket i `.logs/david-chen/issues.md`, etter brukerens beskjed. Rad lagt til i `docs/ki-bruk-og-kvalitetssikring.md`.
- Kjøringen varsler om at `actions/checkout@v4` bruker Node 20. Det står alt som åpent punkt fra story 1-2.

### Åpne punkter
Ingen.

## 2026-12-12 kl. 12:46 — Mahad Jama

### Oppgave
Prompten ordrett:

> Bytt «Vår vurdering» i raden du la til i docs/ki-bruk-og-kvalitetssikring.md med: «Claude la til mer enn jeg ba om (venter på healthy), men det var i tråd med E01 A3, så jeg godtok det. CI var grønn.» Commit «Dok: egen vurdering steg 25» og push.

### Plan
- Bytte cellen ordrett, kjøre testene, committe og pushe.

### Resultat
- Mahad sin egen vurdering står nå i raden for steg 25 (commit `d3748e2`). `npm test` var grønn.

### Åpne punkter
Ingen.

## 2026-12-12 kl. 12:47 — Mahad Jama

### Oppgave
Prompten ordrett:

> Ja, løs konflikten slik du foreslo: behold steg 25-raden med min vurdering, og legg Davids steg 22-rad under, uendret. Kjør testene, fullfør mergen og push.

### Plan
- `git pull` ga konflikt i `docs/ki-bruk-og-kvalitetssikring.md` etter Davids push av steg 22. Stoppet og spurte før den ble løst.

### Resultat
- Steg 25-raden har Mahads vurdering, og Davids steg 22-rad står under, uendret. Merge-commit `2f06a7f`.
- `npm test`: 439 bestått, 0 feilet, 1 hoppet over.

### Åpne punkter
Ingen.
