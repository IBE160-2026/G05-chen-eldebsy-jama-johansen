# KI-bruk og kvalitetssikring (Team app, G05)

## 1. Slik bruker vi KI

Vi bruker Claude Code som utviklingsassistent gjennom hele BMAD-løpet (brief → PRD → UX → arkitektur → epics/stories → sprintplan → kode). Reglene for hvordan KI skal jobbe i repoet står i `CLAUDE.md`. KI gjør bare den oppgaven den får, viser en plan før store endringer og avslutter hver oppgave på samme måte: tester, dokumentasjon, små commits, sesjonslogg og push. Promptene og sesjonene lagres i `.logs/<bruker>/`.

## 2. Logg over KI-bruk

| Dato | Hvem | Hva vi ba om | Hva KI leverte | Vår vurdering |
|---|---|---|---|---|
| 2026-12-05 | Mahad Jama | Oppdatere `CLAUDE.md` med kontekst, sensorveiledning, regler og standard avslutning over faglærers avsnitt «Sesjonslogg», legge til gruppens push-regel og lage denne filen. Deretter rette avvikene KI fant: stien til technology.md og `data/` i `.gitignore`. | Ny `CLAUDE.md` (faglærers avsnitt uendret, push-regelen lagt til under) og `docs/ki-bruk-og-kvalitetssikring.md`. KI kontrollerte filen og fant tre avvik (se sesjonsloggen). Etterpå rettet KI stien i `CLAUDE.md` og la `data/` i `.gitignore` (kontrollert med `git check-ignore`). | Sjekket kontrollsvaret: v1-avgrensningen stemmer med faglærers tilbakemelding (én kjerneflyt fra CV og annonse til gap-analyse og søknadsbrev i forslagsmodus). Claude fant tre avvik. Vi rettet stien til technology.md og la data/ i .gitignore. Henvisningene til decisions.md, testdata/ og sprint-status.yaml lar vi stå, fordi filene lages i senere steg. KI-dokumentet blir liggende i docs/. |
| 2026-12-08 | Mahad Jama | «bmad setup»: sette opp BMad (v7.2.1) i prosjektet. Dokumenter skal på norsk, og output-mappen skal være `.docs`. | `_bmad/` med config (monorepo, intet designsystem, `output_folder` = `.docs` i tråd med CLAUDE.md). Siden v7 ikke har egne felt for navn og språk, la KI inn felles regel om norsk i `_bmad/custom/rules.toml` og navnet i den personlige, gitignorerte `rules.user.toml`. Verifisert med `resolve_config.py` og `resolve_customization.py --check` (ingen feil). | KI oppdaget selv at BMad som standard ville lagre i `_bmad-output/`, i strid med CLAUDE.md, og spurte før endringen. Vi godtok standardverdiene og valgte `.docs`. |
| 2026-12-08 | Mahad Jama | Sjekke BMAD-installasjonen (`npx bmad-method install`), kontrollere at dokumentene havner i `.docs/planning-artifacts/`, kjøre bmad-help og deretter tilpasse oppsettet til BMAD v7. | KI fant at installasjonen allerede var committet, og at det ikke var med hemmeligheter eller `node_modules`. KI fant også at v7 legger dokumenter i `.docs/<initiativ>/` (eller rett i `.docs/`), ikke i `.docs/planning-artifacts/`, og stoppet for å spørre. Etter vårt ja: `active_initiative = "planning-artifacts"` i `_bmad/config.toml` (først testet på en kopi, så verifisert med `resolve_config.py --check` og `tickets.py status`). I `CLAUDE.md` står det nå at hvert dokument får sin egen undermappe og at ticket-strukturen erstatter sprint-status.yaml. bmad-help anbefalte PRD med John som neste steg. | BMAD v7 bruker undermapper og tickets i stedet for sprint-status.yaml. Vi tilpasset CLAUDE.md i stedet for å nedgradere BMAD. |
| 2026-12-08 | David Chen | Oppdatere product brief til rev. 2 etter faglærers tilbakemelding med Mary (bmad-agent-analyst) i redigeringsmodus: v1-definisjon og «Senere trinn» i Scope, seksjon om språkmodell/nøkkel/kostnad/demomodus, testbare suksesskriterier, primærbruker studenter i alle fagfelt, notat i addendum og oppføring i `.memlog.md`. | `brief.md` rev. 2: kjerneflyt i 5 steg, ATS som del av gap-analysen, ny seksjon om Claude via Anthropics API med beløpsgrense og demomodus, 8 testbare suksesskriterier (bl.a. ≥ 80 % av fasitkravene for testsett 1–5), v1-liste og senere trinn. `addendum.md` fikk notat om at «Decision Points» er erstattet (gammel tekst beholdt). KI fjernet `[ASSUMPTION]` der vi hadde bestemt oss og samlet tre uavklarte punkter under «Open Questions» i stedet for å avgjøre dem selv. | Endringene ble vist før commit og godkjent. Tre åpne spørsmål (neste steg for gap i v1, kryptering i ro, nøkkelord/tone) avklares før eller under PRD. KI påpekte at `decisions.md` og `testdata/` ennå ikke finnes. |
| 2026-12-08 | David Chen | «lag tre fiktive CV-er» til testsettene. | Tre fiktive CV-er i `testdata/cv/` fra ulike fagfelt (sykepleie, økonomi, informatikk), oppdiktede kontaktdata (`@example.com`), og én av dem også som PDF (laget med macOS `cupsfilter`, ingen nye pakker). `testdata/README.md` forklarer innhold og hva et testsett er. KI sjekket at teksten kan hentes ut av PDF-en: norske tegn er med, men rekkefølgen på noen linjer endres. | Fasit og annonser lager vi selv. At PDF-uttrekket stokker om noen linjer, er nyttig å teste mot. |

## 3. Kvalitetssikring

- Vi leser gjennom alt KI har levert før det godkjennes, særlig krav, arkitektur og kode.
- Funksjonalitet måles mot brief og PRD. Avvik rettes i PRD først, så nedover i kjeden.
- Testene kjøres før hver push. Testene trenger verken API-nøkkel eller nett.
- Før hver commit sjekker vi at `.env`, `data/`, nøkler og ekte CV-er ikke er med.
- Hver økt får en sesjonslogg. Prompten står ordrett i loggen, så det går an å se i etterkant hva vi ba om.

## 4. Gruppens egen gjennomgang

*Gruppa fyller inn: hva fungerte med KI, hva måtte rettes, og hva vi gjør annerledes neste gang.*
