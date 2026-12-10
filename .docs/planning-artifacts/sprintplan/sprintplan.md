---
title: "Sprintplan: AI CV- og søknadsassistent (v1)"
version: 2.0.0
status: draft
created: "2026-12-10"
updated: "2026-12-10"
sources:
  - ../tickets/tickets.toml
  - ../prd-cv-assistent/prd-cv-assistent.md
  - ../arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - ../fr-til-stories.md
---

# Sprintplan: AI CV- og søknadsassistent (v1)

**Gruppe:** G05 · IBE160, HiMolde, høsten 2026 · Bygging 12.–14. desember, innlevering 15. desember (PRD, «Frister»).

Vi jobber parallelt. Ingen eier en epic fast. Hvem som tar en story, avhenger av hvem som har tid. Hvilke stories som kan bygges samtidig, bestemmes av avhengighetene i ticket-strukturen (`after` i hver story).

Sprintplanen bygger på ticket-strukturen i BMAD v7, ikke på `sprint-status.yaml`. Status og eier for hver story står i ticket-strukturen og vises med:

```
uv run _bmad/method/scripts/tickets.py status   # alle 18 storyene med state, eier og avhengigheter
uv run _bmad/method/scripts/tickets.py next     # hva som kan startes nå
```

Ingen appkode skrives før planen er godkjent av gruppa i [godkjenning.md](../godkjenning.md).

## Slik tar du en story

Den som starter en story, setter seg selv som eier og status `in-progress`, og committer og pusher det **med en gang, før koden skrives**. Da ser alle hva som er tatt.

1. `git pull --no-rebase`
2. Velg en story fra `tickets.py next` som ingen har tatt. Den står under `ready_to_start`, eller under `ready_to_refine` så lenge storyen har `refined: false` (alle har det nå, og akseptkriteriene sjekkes da i planen når bygget starter).
3. `uv run _bmad/method/scripts/tickets.py mark <story> in-progress --assignee "Fornavn Etternavn"` (for eksempel `mark 3.1 in-progress --assignee "David Chen"`).
4. Commit «Prosess: starter <story-ID>» og `git push`.
5. Blir pushen avvist fordi noen andre har tatt den samme storyen, velger du en annen story. Ikke løs konflikten ved å overskrive den andre.

Når storyen er bygget og testene er grønne, setter du den til `in-review` med `tickets.py mark <story> in-review`. Etter gjennomgangen setter du den til `done`. En story kan starte når storyene den trenger, er ferdige eller i review (regelen i `tickets.py`).

**Prioritering (PRD, R7):** er flere stories klare samtidig, tar du en Må-story i E01–E04 først. Bør-krav (FR-21, FR-22, FR-35 til FR-38 og FR-41) tas når Må-storyene som er klare, allerede er tatt.

**HITL-stories:** 4-3 krever en egen API-nøkkel med beløpsgrense, og 7-2 krever skjermleser og Lighthouse. Den som tar dem, må ha det som trengs.

## H5-gjennomgang

H5-gjennomgangen av en epic gjøres av den som har bygget minst av epicen. Er det likt, tar den som har tid først. Hvem som bygget hva, står i `assignee` i `tickets.py status`.

## Rekkefølge

E01 først og E07 sist. Mellom dem bygges epicene parallelt så langt avhengighetene tillater (PRD 1.9.0, «Epic-kart»).

```mermaid
flowchart LR
  E01[E01 Grunnmur] --> E02[E02 Innlogging]
  E01 --> E03[E03 CV og annonse]
  E02 --> E03
  E02 --> E04[E04 Gap-analyse]
  E03 --> E04
  E04 --> E05[E05 Søknadsbrev]
  E02 --> E06[E06 Historikk og personvern]
  E04 --> E06
  E03 --> E07[E07 Design]
  E04 --> E07
  E05 --> E07
  E06 --> E07
```

### Hva kan bygges samtidig

En bølge er de storyene som tidligst kan starte samtidig. En story kan starte så snart storyene den trenger er ferdige eller i review, også midt i en bølge.

| Bølge | Stories som kan bygges samtidig | Trenger |
|---|---|---|
| 0 | 1-1 | — |
| 1 | 1-2 · 1-3 · 2-1 | 1-1 |
| 2 | 2-2 · 2-3 · 3-1 | 2-2: 2-1, 1-3, 1-2 · 2-3: 2-1, 1-2 · 3-1: 1-3 |
| 3 | 3-2 · 4-1 · 6-2 | 3-2: 3-1, 2-2 · 4-1: 1-3, 2-2, 3-1 · 6-2: 2-3 |
| 4 | 3-3 · 4-2 · 5-1 · 6-1 | 3-3: 3-2 · 4-2: 1-3, 3-2 · 5-1: 4-1 · 6-1: 4-1, 2-3 |
| 5 | 4-3 (HITL) · 5-2 | 4-3: 4-1, 4-2 · 5-2: 5-1 |
| 6 | 7-1 | 3-3, 4-2, 5-2, 6-1, 6-2 |
| 7 | 7-2 (HITL) | 7-1 |

Lengste kjede (fra `tickets.py status`): 1.1 → 2.1 → 2.2 → 4.1 → 5.1 → 5.2 → 7.1 → 7.2, altså 8 stories. Før var den 11. En forsinkelse i disse storyene flytter innleveringen. E04 er den gruppa er minst sikker på (PRD, «Epic-kart»).

### Samme filer i stories som går samtidig

Disse storyene kan bygges samtidig, men de endrer de samme filene. Pull ofte, commit smått og si fra i gruppa før du gjør store endringer i filene:

- `lib/analyze.js`: 4-1, 4-2 og 5-1
- `ny-analyse.html`: 3-1, 3-2, 3-3 og 6-2
- `personvern.html`: 2-3, 6-1 og 6-2
- `analyse.html`: 4-1, 5-1 og 5-2

## Alle storyene

Alle 18 storyene finnes i ticket-strukturen. Ingen er startet, så alle har `state: backlog` og ingen eier. Eieren settes når storyen startes (se «Slik tar du en story»).

| Story | Tittel | Trenger | State |
|---|---|---|---|
| 1-1 | Appen starter lokalt i demomodus med database og sider | — | backlog |
| 1-2 | Sensor starter appen med Docker, og testene kjører i CI | 1-1 | backlog |
| 1-3 | Demomodus kjenner igjen testsett og gir mock-svar | 1-1 | backlog |
| 2-1 | Ny bruker registrerer seg, logger inn og ut | 1-1 | backlog |
| 2-2 | Testbrukeren og eksempelanalysen finnes etter oppstart, kryptert | 2-1, 1-3, 1-2 | backlog |
| 2-3 | Brukeren sletter kontoen for godt | 2-1, 1-2 | backlog |
| 3-1 | Brukeren laster opp CV som PDF eller TXT | 1-3 | backlog |
| 3-2 | Annonsen valideres, og avvist input står igjen uten KI-kall | 3-1, 2-2 | backlog |
| 3-3 | Prøv med eksempel og valg av tone | 3-2 | backlog |
| 4-1 | Resultatsiden viser gap-analysen med sitatsjekk og match-score | 1-3, 2-2, 3-1 | backlog |
| 4-2 | Gap-analyse med Claude, med feilhåndtering og vern mot prompt injection | 1-3, 3-2 | backlog |
| 4-3 | Evalueringen viser at analysen treffer fasiten (HITL) | 4-1, 4-2 | backlog |
| 5-1 | Forslag per krav og brevforslag i valgt tone | 4-1 | backlog |
| 5-2 | Brukeren setter sammen og kopierer et brevutkast | 5-1 | backlog |
| 6-1 | Brukeren ser, åpner og sletter egne analyser | 4-1, 2-3 | backlog |
| 6-2 | Appen er åpen om Anthropic og personvern | 2-3 | backlog |
| 7-1 | Alle skjermer består axe og virker på 360 px | 3-3, 4-2, 5-2, 6-1, 6-2 | backlog |
| 7-2 | Hele kjerneflyten med bare tastatur, sjekket manuelt (HITL) | 7-1 | backlog |

## Avgjort i sprintplanen

- **OQ-6 (tonene):** mock-svaret for sett 1 har brevforslag i alle tre tonene. Sett 2–5 og det faste eksempelsvaret har bare nøytral, og resultatet viser «Tone: nøytral». Ført inn i PRD 1.8 (FR-3, FR-4, FR-33), arkitektur 1.1.2 og story 1-3 og 5-1. Resten av innholdet i eksempelsvaret avgjøres i E01.
- **Tegnavtrykk:** story 1-3 krever at avtrykket regnes ut etter normaliseringen i AD-5, så mellomrom og linjeskift ikke endrer det. At `cv.pdf` fra alle fem settene gir samme avtrykk som `cv.txt`, sjekkes i story 3-1, der PDF-uttrekket lages. Det følger beslutningen i epicen E01.
- **Parallell bygging (versjon 2.0.0):** avhengighetene er gått gjennom, og de som ikke trengs, er fjernet. Begrunnelsen står under «Notes» i hver story. Tre krav er flyttet mellom stories i samme epic, så flere stories kan bygges samtidig:
  - Ruten `POST /api/analyser` med innlogging, 413 og lagring er flyttet fra 3-1 til 3-2. 3-1 (uttrekk og filkontroller) trenger da bare 1-3.
  - Regelen i NFR-11 om at prompten skal forby oppdiktede forslag er flyttet fra 5-1 til 4-2, som eier prompten. 5-1 trenger da bare 4-1.
  - «Slett alle analyser» i «Dine data» (FR-39) er flyttet fra 6-2 til 6-1, som eier FR-39. 6-2 trenger da bare 2-3.
- **Lagt til:** 2-2 og 2-3 trenger 1-2, fordi Playwright settes opp der og storyene etter dem har Playwright-tester. 2-1 kan starte før 1-2, men Playwright-testene for FR-7 og FR-9 må kjøre før 2-1 går til review. 4-1 trenger 2-2 og 4-3 trenger 4-1 direkte. Før gikk disse avhengighetene via andre stories.

## Endringslogg

| Dato | Versjon | Endring | Hvem |
|---|---|---|---|
| 2026-12-10 | 2.0.0 | Parallell sprintplan: faste eiere per epic er fjernet, og den som starter en story, setter seg selv som eier. H5 gjøres av den som har bygget minst av epicen. Unødvendige avhengigheter er fjernet, tre krav er flyttet mellom stories, og bølgene viser hva som kan bygges samtidig. Lengste kjede går fra 11 til 8 stories. PRD 1.9.0 | Bestilt av Mahad Jama, skrevet av Claude |
| 2026-12-10 | 1.0.0 | Første versjon: eiere, H5-gjennomgang, rekkefølge og spor | Bestilt av Mahad Jama, skrevet av Claude |
