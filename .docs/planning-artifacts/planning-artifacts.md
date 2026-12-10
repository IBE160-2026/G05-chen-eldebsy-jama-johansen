---
type: initiative
title: "Studenter får en ærlig gap-analyse og brevforslag fra CV og annonse"
okrs: [OKR-1, OKR-2, OKR-3, OKR-4]
sources:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - .docs/planning-artifacts/decisions.md
  - .docs/planning-artifacts/briefs/brief-IBE160-2026-09-26/brief.md
companions:
  - .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/ux-system-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/decisions.md
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/fr-til-stories.md
  - .docs/planning-artifacts/sprintplan/sprintplan.md
risk: medium
---

# Studenter får en ærlig gap-analyse og brevforslag fra CV og annonse

## Description

v1 av CV-assistenten, slik [PRD-en](prd-cv-assistent/prd-cv-assistent.md) beskriver den: innlogging, CV som PDF/TXT, annonse som innlimt tekst, gap-analyse med synlig begrunnelse og ATS-relevans, og søknadsbrev i forslagsmodus, på norsk. Appen kjører med `docker compose up --build`, også uten API-nøkkel (demomodus). Stakken står i [decisions.md](decisions.md), og [arkitekturen](arch-spine-cv-assistent/arch-spine-cv-assistent.md) bestemmer moduler og AD-1 til AD-15.

## Outcome

En student laster opp CV og annonse og får en gap-analyse som finner minst 80 % av fasitkravene med riktig status i minst 80 % av tilfellene, på under 30 s og under 1 kr per analyse.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Andel av de 40 fasitkravene i sett 1–5 som appen finner | Ikke målt | ≥ 80 % | ≥ 90 % | 100 % | Evalueringsskriptet, 3 kjøringer, før innlevering | E04 |
| OKR-2 | Andel funnede krav med samme status som fasiten | Ikke målt | ≥ 80 % | ≥ 90 % | ≥ 95 % | Evalueringsskriptet, før innlevering | E04 |
| OKR-3 | Svartid i Claude-modus, fra innsending til ferdig analyse og brevforslag | Ikke målt | < 30 s | < 15 s | < 8 s | Skriptet tar tiden på hver kjøring | E04, E05 |
| OKR-4 | Kostnad per analyse i kroner | Ikke målt | < 1 kr | < 0,25 kr | < 0,05 kr | Tokenbruk × modellpris | E04, E05 |

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Kjøring og demomodus: Docker, med eller uten nøkkel, mock-svar og testoppsett | E01, E02 (testbruker) | — |
| CAP-2 | Konto og tilgang: registrering, innlogging, utlogging, sesjon, bare egne data | E02 | — |
| CAP-3 | Kryptert lagring som kan slettes for godt | E02, E06 | — |
| CAP-4 | CV og annonse inn, med validering og feilmeldinger | E03 | — |
| CAP-5 | Gap-analyse: krav, status, sitat, begrunnelse, ATS-relevans, match-score | E04 | OKR-1, OKR-2, OKR-3, OKR-4 |
| CAP-6 | Forslag: formuleringsforslag, neste steg og brevforslag i forslagsmodus | E05 | OKR-3, OKR-4 |
| CAP-7 | Analysehistorikk: se, åpne og slette egne analyser | E06 | — |
| CAP-8 | Åpenhet om personvern: tekst om Anthropic og personvernside | E06 | — |
| CAP-9 | Tilgjengelig grensesnitt: WCAG 2.1 AA, 360 px og tastatur | E07 | — |
| CAP-10 | Måling mot fasit: evalueringsskript og `docs/evaluering.md` | E04 | OKR-1, OKR-2, OKR-3, OKR-4 |
| E01 | Grunnmur | epic-grunnmur | — |
| E02 | Innlogging og kryptert lagring | epic-innlogging-og-kryptert-lagring | — |
| E03 | CV og annonse | epic-cv-og-annonse | — |
| E04 | Gap-analyse | epic-gap-analyse | OKR-1, OKR-2, OKR-3, OKR-4 |
| E05 | Søknadsbrev og CV-forslag i forslagsmodus | epic-soknadsbrev-og-forslag | OKR-3, OKR-4 |
| E06 | Analysehistorikk og personvern | epic-analysehistorikk-og-personvern | — |
| E07 | Design og universell utforming | epic-design-og-universell-utforming | — |

## Invariants

Ordrett fra [PRD-en](prd-cv-assistent/prd-cv-assistent.md#ikke-funksjonelle-krav-invarianter), forkortet. ID-ene er PRD-ens.

- **NFR-1 — Kryptering i ro:** Appen skal kryptere CV-tekst og resultater med AES-256-GCM før de lagres.
- **NFR-2 — Nøkler utenfor git:** Appen skal hente nøklene fra `.env` eller `data/`, og ingen av dem skal være i git.
- **NFR-3 — Ingen CV-tekst i logger:** Appen skal aldri skrive CV-tekst eller sitater fra CV-en til logger.
- **NFR-4 — Sletting er endelig:** HVIS en bruker sletter data, SÅ skal appen fjerne dem fra databasen for godt.
- **NFR-5 — Passord:** Appen skal lagre passord bare som scrypt-hash med tilfeldig salt per bruker.
- **NFR-6 — Sesjon:** Appen skal holde sesjonen i en `HttpOnly`-cookie med `SameSite=Lax` som utløper etter 8 timer uten aktivitet.
- **NFR-7 — Bare egne data:** HVIS en bruker ber om en annen brukers analyse, SÅ skal appen svare «Fant ikke analysen».
- **NFR-8 — Åpen om Anthropic:** Appen skal vise ved skjemaet om CV og annonse sendes til Anthropic, med egen tekst i demomodus.
- **NFR-9 — Ingenting ut i demomodus:** I demomodus skal appen ikke sende noe til eksterne tjenester.
- **NFR-10 — Prompt injection:** Appen skal behandle CV- og annonsetekst bare som data.
- **NFR-11 — Ingen oppdiktet erfaring:** Appen skal aldri foreslå tekst som påstår erfaring som ikke står i CV-en.
- **NFR-12 — Ordrette sitater:** Appen skal vise bare sitater som står ordrett i CV-teksten, unntatt det merkede eksempelsvaret.
- **NFR-13 — Aldri stille bytte:** HVIS et KI-kall feiler, SÅ skal appen vise en feilmelding og aldri et mock-svar.
- **NFR-14 — Norsk:** Appen skal bruke norsk i grensesnittet og i alle KI-svar.
- **NFR-15 — Starter fra ny klon:** Appen skal starte med `docker compose up --build` fra en ny klon uten `.env`, i demomodus.
- **NFR-16 — SQLite:** Appen skal lagre alle data i én SQLite-fil i et Docker-volum.
- **NFR-17 — Tester uten nøkkel:** Testpakken skal kjøre grønt uten API-nøkkel og uten nettilgang.
- **NFR-18 — Én KI-modul:** Appen skal sende alle KI-kall gjennom én modul som kan byttes med mock, med promptene som filer.
- **NFR-19 — Svartid i demomodus:** I demomodus skal en analyse være ferdig på under 2 sekunder.
- **NFR-20 — Svartid i Claude-modus:** I Claude-modus skal en analyse være ferdig på under 30 sekunder (OKR-3).
- **NFR-21 — WCAG 2.1 AA:** Alle skjermer i kjerneflyten skal oppfylle WCAG 2.1 AA.
- **NFR-22 — Mobil:** Kjerneflyten skal virke på skjermer ned til 360 px bredde.

## Done when

- En ny klon starter med `docker compose up --build` uten `.env`, i demomodus (NFR-15).
- `npm test` og `npm run test:e2e` er grønne i GitHub Actions uten nøkkel (NFR-17).
- Demomodus viser fasiten for sett 1–5 med match-score 69, 69, 63, 63 og 38 % (FR-3, FR-26).
- `docs/evaluering.md` viser minst Godkjent på OKR-1 til OKR-4.
- axe-testene er grønne for alle skjermer i kjerneflyten, og den manuelle tastatursjekken er dokumentert (NFR-21, FR-42).

## Boundaries

- Non-goal: DOC/DOCX, annonse som lenke, tidligere søknader, full omskriving av CV, PDF-eksport og flere språk (PRD, Omfang og ikke-mål).
- Non-goal: nøkkelord som input. PRD-en legger det til et senere trinn (OQ-5).
- Touch point: Anthropics API — gap-analyse og brevforslag i ett kall; owner: E04.
- Touch point: `testdata/` — mock-svar, «Prøv med eksempel» og evaluering; owner: E01.

## References

- prd — .docs/planning-artifacts/prd-cv-assistent/prd-cv-assistent.md, section Epic-kart
- ux — .docs/planning-artifacts/ux-system-cv-assistent/ux-system-cv-assistent.md
- design — .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
- decisions — .docs/planning-artifacts/decisions.md
- companion — .docs/planning-artifacts/fr-til-stories.md (hvilke stories dekker hvert FR)

## Notes

- Decision: 2026-12-10 — Epicene E01–E07 er tatt ordrett fra PRD-ens epic-kart, i samme rekkefølge.
- Decision: 2026-12-10 — FR-5 (testbruker og eksempelanalyse) er flyttet fra E01 til E02, fordi den trenger scrypt og kryptering fra E02. Gruppas forslag hadde også testbrukeren i E02. PRD-en er oppdatert (1.7).
- Decision: 2026-12-10 — Nøkkelord fra gruppas forslag til E03 er ikke med, fordi PRD-en sier at nøkkelord er et senere trinn.
- Decision: 2026-12-10 — Tilgjengelighet bygges inn i hver story (NFR-21, NFR-22), og E07 er sluttsjekken, slik PRD-en sier.
