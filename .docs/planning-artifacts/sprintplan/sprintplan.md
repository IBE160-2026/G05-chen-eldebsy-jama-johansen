---
title: "Sprintplan: AI CV- og søknadsassistent (v1)"
version: 1.0.0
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

Sprintplanen bygger på ticket-strukturen i BMAD v7, ikke på `sprint-status.yaml`. Status for hver story står i ticket-strukturen og vises med:

```
uv run _bmad/method/scripts/tickets.py status   # alle 18 storyene med state og eier
uv run _bmad/method/scripts/tickets.py next     # hva som kan startes nå
```

Ingen appkode skrives før planen er godkjent av gruppa i [godkjenning.md](../godkjenning.md).

## Eiere og H5-gjennomgang

Eieren bygger epicen. H5-gjennomgangen gjøres av den som ikke bygget epicen. Eier og gjennomgang står også som `owner` og `reviewer` i [tickets.toml](../tickets/tickets.toml), og eieren står som `assignee` på hver story.

| Epic | Navn | Stories | Eier | H5-gjennomgang |
|---|---|---|---|---|
| E01 | Grunnmur | 1-1, 1-2, 1-3 | David Chen | Mahad H Jama |
| E02 | Innlogging og kryptert lagring | 2-1, 2-2, 2-3 | Mahad H Jama | David Chen |
| E03 | CV og annonse | 3-1, 3-2, 3-3 | David Chen | Mahad H Jama |
| E04 | Gap-analyse | 4-1, 4-2, 4-3 | David Chen | Mahad H Jama |
| E05 | Søknadsbrev og CV-forslag i forslagsmodus | 5-1, 5-2 | Mahad H Jama | David Chen |
| E06 | Analysehistorikk og personvern | 6-1, 6-2 | Mahad H Jama | David Chen |
| E07 | Design og universell utforming | 7-1, 7-2 | David Chen | Mahad H Jama |

## Rekkefølge

E01 først. Så E02 og E03, E04 etter E03, E05 og E06 etter E04, og E07 til slutt.

```mermaid
flowchart LR
  E01[E01 Grunnmur] --> E02[E02 Innlogging]
  E01 --> E03[E03 CV og annonse]
  E02 --> E03
  E03 --> E04[E04 Gap-analyse]
  E04 --> E05[E05 Søknadsbrev]
  E04 --> E06[E06 Historikk]
  E05 --> E06
  E05 --> E07[E07 Design]
  E06 --> E07
```

**To avvik fra ønsket rekkefølge.** Epicene og storyene gjelder foran sprintplanen:

1. **E02 og E03 kan ikke starte samtidig.** Story 3-1 trenger 2-2 (testbruker og kryptert lagring), og E03 trenger innlogging fra E02. De overlapper likevel: når 2-2 er ferdig, bygger David E03 mens Mahad bygger 2-3.
2. **E05 og E06 kan ikke gå helt samtidig.** Story 6-1 trenger 5-1 (brevforslag i lagret analyse). Når 5-1 er ferdig, kan 5-2 og 6-1 gå samtidig. Begge epicene er Mahads.

En story kan starte når storyene den trenger er ferdige eller i review (regelen i `tickets.py`).

## Spor per person

Hvert steg starter når forrige steg sine stories er ferdige eller i review. Steg uten egen story brukes til H5-gjennomgang.

| Steg | David Chen | Mahad H Jama |
|---|---|---|
| 1 | 1-1 Appen starter lokalt i demomodus | Leser 1-1 når den er i review |
| 2 | 1-2 Docker og CI, 1-3 Demomodus og mock-svar | 2-1 Registrering, innlogging og utlogging (trenger 1-1) |
| 3 | 1-2, 1-3 ferdig | 2-2 Testbruker og eksempelanalyse, kryptert (trenger 2-1 og 1-3) |
| 4 | 3-1 CV som PDF eller TXT (trenger 2-2 og 1-3) | 2-3 Slett konto |
| 5 | 3-2 Annonse og validering, 3-3 Prøv med eksempel og tone, 4-1 Resultatsiden (trenger 3-1) | H5 av E01 |
| 6 | 4-2 Gap-analyse med Claude (trenger 4-1). H5 av E02 | H5 av E03 |
| 7 | 4-3 Evaluering mot fasiten (trenger 4-2, HITL) | 5-1 Forslag per krav og brevforslag (trenger 4-2) |
| 8 | — | 5-2 Brevutkast og «Kopier», 6-1 Analysehistorikk (trenger 5-1 og 4-1) |
| 9 | H5 av E05 | 6-2 Personvern og Anthropic (trenger 3-1, 2-3 og 6-1). H5 av E04 |
| 10 | 7-1 axe og 360 px (trenger 5-2, 6-1 og 6-2). H5 av E06 | — |
| 11 | 7-2 Bare tastatur, manuell sjekk (HITL) | H5 av E07 |

Lengste kjede (fra `tickets.py status`): 1.1 → 2.1 → 2.2 → 3.1 → 4.1 → 4.2 → 5.1 → 6.1 → 6.2 → 7.1 → 7.2. En forsinkelse i disse storyene flytter innleveringen. E04 er den gruppa er minst sikker på (PRD, «Epic-kart»).

## Alle storyene

Alle 18 storyene finnes i ticket-strukturen. Ingen er startet, så alle har `state: backlog`. Statusen settes i planen til storyen når bygget starter (`tickets.py mark`).

| Story | Tittel | Eier | Trenger | State |
|---|---|---|---|---|
| 1-1 | Appen starter lokalt i demomodus med database og sider | David Chen | — | backlog |
| 1-2 | Sensor starter appen med Docker, og testene kjører i CI | David Chen | 1-1 | backlog |
| 1-3 | Demomodus kjenner igjen testsett og gir mock-svar | David Chen | 1-1 | backlog |
| 2-1 | Ny bruker registrerer seg, logger inn og ut | Mahad H Jama | 1-1 | backlog |
| 2-2 | Testbrukeren og eksempelanalysen finnes etter oppstart, kryptert | Mahad H Jama | 2-1, 1-3 | backlog |
| 2-3 | Brukeren sletter kontoen for godt | Mahad H Jama | 2-1, 2-2 | backlog |
| 3-1 | Brukeren laster opp CV som PDF eller TXT | David Chen | 2-2, 1-3 | backlog |
| 3-2 | Annonsen valideres, og avvist input står igjen uten KI-kall | David Chen | 3-1 | backlog |
| 3-3 | Prøv med eksempel og valg av tone | David Chen | 3-1 | backlog |
| 4-1 | Resultatsiden viser gap-analysen med sitatsjekk og match-score | David Chen | 1-3, 3-1 | backlog |
| 4-2 | Gap-analyse med Claude, med feilhåndtering og vern mot prompt injection | David Chen | 4-1 | backlog |
| 4-3 | Evalueringen viser at analysen treffer fasiten (HITL) | David Chen | 4-2 | backlog |
| 5-1 | Forslag per krav og brevforslag i valgt tone | Mahad H Jama | 4-2 | backlog |
| 5-2 | Brukeren setter sammen og kopierer et brevutkast | Mahad H Jama | 5-1 | backlog |
| 6-1 | Brukeren ser, åpner og sletter egne analyser | Mahad H Jama | 4-1, 5-1 | backlog |
| 6-2 | Appen er åpen om Anthropic og personvern | Mahad H Jama | 3-1, 2-3, 6-1 | backlog |
| 7-1 | Alle skjermer består axe og virker på 360 px | David Chen | 6-1, 6-2, 5-2 | backlog |
| 7-2 | Hele kjerneflyten med bare tastatur, sjekket manuelt (HITL) | David Chen | 7-1 | backlog |

## Avgjort i sprintplanen

- **OQ-6 (tonene):** mock-svaret for sett 1 har brevforslag i alle tre tonene. Sett 2–5 og det faste eksempelsvaret har bare nøytral, og resultatet viser «Tone: nøytral». Ført inn i PRD 1.8 (FR-3, FR-4, FR-33), arkitektur 1.1.2 og story 1-3 og 5-1. Resten av innholdet i eksempelsvaret avgjøres i E01.
- **Tegnavtrykk:** story 1-3 krever at avtrykket regnes ut etter normaliseringen i AD-5, så mellomrom og linjeskift ikke endrer det. At `cv.pdf` fra alle fem settene gir samme avtrykk som `cv.txt`, sjekkes i story 3-1, der PDF-uttrekket lages. Det følger beslutningen i epicen E01.

## Endringslogg

| Dato | Versjon | Endring | Hvem |
|---|---|---|---|
| 2026-12-10 | 1.0.0 | Første versjon: eiere, H5-gjennomgang, rekkefølge og spor | Bestilt av Mahad Jama, skrevet av Claude |
