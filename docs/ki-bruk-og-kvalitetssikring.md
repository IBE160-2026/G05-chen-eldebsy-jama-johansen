# KI-bruk og kvalitetssikring (Team app, G05)

## 1. Slik bruker vi KI

Vi bruker Claude Code som utviklingsassistent gjennom hele BMAD-løpet (brief → PRD → UX → arkitektur → epics/stories → sprintplan → kode). Reglene for hvordan KI skal jobbe i repoet står i `CLAUDE.md`. KI gjør bare den oppgaven den får, viser en plan før store endringer og avslutter hver oppgave på samme måte: tester, dokumentasjon, små commits, sesjonslogg og push. Promptene og sesjonene lagres i `.logs/<bruker>/`.

## 2. Logg over KI-bruk

| Dato | Hvem | Hva vi ba om | Hva KI leverte | Vår vurdering |
|---|---|---|---|---|
| 2026-12-05 | Mahad Jama | Oppdatere `CLAUDE.md` med kontekst, sensorveiledning, regler og standard avslutning over faglærers avsnitt «Sesjonslogg», legge til gruppens push-regel og lage denne filen. | Ny `CLAUDE.md` (faglærers avsnitt uendret, push-regelen lagt til under) og `docs/ki-bruk-og-kvalitetssikring.md`. KI kontrollerte filen og fant stier som ikke finnes ennå (se sesjonsloggen). | *Fylles inn av gruppa* |

## 3. Kvalitetssikring

- Vi leser gjennom alt KI har levert før det godkjennes, særlig krav, arkitektur og kode.
- Funksjonalitet måles mot brief og PRD. Avvik rettes i PRD først, så nedover i kjeden.
- Testene kjøres før hver push. Testene trenger verken API-nøkkel eller nett.
- Før hver commit sjekker vi at `.env`, `data/`, nøkler og ekte CV-er ikke er med.
- Hver økt får en sesjonslogg. Prompten står ordrett i loggen, så det går an å se i etterkant hva vi ba om.

## 4. Gruppens egen gjennomgang

*Gruppa fyller inn: hva fungerte med KI, hva måtte rettes, og hva vi gjør annerledes neste gang.*
