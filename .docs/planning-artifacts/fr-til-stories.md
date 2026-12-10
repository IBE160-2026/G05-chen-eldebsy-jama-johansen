# Hvilke stories dekker hvert FR

Laget fra `tickets.toml` og story-filene 2026-12-10. **Eier** er storyen som har FR-et i `covers` og må levere det. **Også** er en story som bruker eller sjekker FR-et uten å eie det. Alle 42 FR-er i [PRD-en](prd-cv-assistent/prd-cv-assistent.md#funksjonelle-krav) har en eier.

| FR | Krav | Må/Bør | Eier | Også |
|---|---|---|---|---|
| FR-1 | Demomodus uten nøkkel | Må | [1-1](tickets/epic-grunnmur/tickets/story-appen-starter-lokalt-i-demomodus-med-database-og-sider.md) | — |
| FR-2 | Demobanner | Må | [1-1](tickets/epic-grunnmur/tickets/story-appen-starter-lokalt-i-demomodus-med-database-og-sider.md) | — |
| FR-3 | Mock-svar for testsett | Må | [1-3](tickets/epic-grunnmur/tickets/story-demomodus-kjenner-igjen-testsett-og-gir-mock-svar.md) | [3-1](tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt.md) |
| FR-4 | Eksempelsvar for annen tekst | Må | [1-3](tickets/epic-grunnmur/tickets/story-demomodus-kjenner-igjen-testsett-og-gir-mock-svar.md) | [4-1](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) |
| FR-5 | Testbruker og eksempelanalyse | Må | [2-2](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-testbrukeren-og-eksempelanalysen-finnes-etter-oppstart-kryptert.md) | — |
| FR-6 | Registrering | Må | [2-1](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-ny-bruker-registrerer-seg-logger-inn-og-ut.md) | — |
| FR-7 | Innlogget etter registrering | Må | [2-1](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-ny-bruker-registrerer-seg-logger-inn-og-ut.md) | — |
| FR-8 | Innlogging | Må | [2-1](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-ny-bruker-registrerer-seg-logger-inn-og-ut.md) | — |
| FR-9 | Utlogging | Må | [2-1](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-ny-bruker-registrerer-seg-logger-inn-og-ut.md) | — |
| FR-10 | Krever innlogging | Må | [2-1](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-ny-bruker-registrerer-seg-logger-inn-og-ut.md) | [3-2](tickets/epic-cv-og-annonse/tickets/story-annonsen-valideres-og-avvist-input-star-igjen-uten-ki-kall.md) |
| FR-11 | Slette konto | Må | [2-3](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-brukeren-sletter-kontoen-for-godt.md) | — |
| FR-12 | Opplasting av CV | Må | [3-1](tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt.md) | — |
| FR-13 | Feil filformat | Må | [3-1](tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt.md) | — |
| FR-14 | Tom fil | Må | [3-1](tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt.md) | — |
| FR-15 | For stor fil | Må | [3-1](tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt.md) | [3-2](tickets/epic-cv-og-annonse/tickets/story-annonsen-valideres-og-avvist-input-star-igjen-uten-ki-kall.md) |
| FR-16 | PDF uten tekst | Må | [3-1](tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt.md) | — |
| FR-17 | Lengde på annonsen | Må | [3-2](tickets/epic-cv-og-annonse/tickets/story-annonsen-valideres-og-avvist-input-star-igjen-uten-ki-kall.md) | — |
| FR-18 | Lang CV | Må | [3-2](tickets/epic-cv-og-annonse/tickets/story-annonsen-valideres-og-avvist-input-star-igjen-uten-ki-kall.md) | [4-1](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) |
| FR-19 | Input står igjen | Må | [3-2](tickets/epic-cv-og-annonse/tickets/story-annonsen-valideres-og-avvist-input-star-igjen-uten-ki-kall.md) | — |
| FR-20 | Ingen KI-kall ved ugyldig input | Må | [3-2](tickets/epic-cv-og-annonse/tickets/story-annonsen-valideres-og-avvist-input-star-igjen-uten-ki-kall.md) | — |
| FR-21 | Prøv med eksempel | Bør | [3-3](tickets/epic-cv-og-annonse/tickets/story-prov-med-eksempel-og-valg-av-tone.md) | — |
| FR-22 | Tone | Bør | [3-3](tickets/epic-cv-og-annonse/tickets/story-prov-med-eksempel-og-valg-av-tone.md) | — |
| FR-23 | Krav med vurdering | Må | [4-1](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) | — |
| FR-24 | Sitat eller ingen dekning | Må | [4-1](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) | — |
| FR-25 | Sitatsjekk | Må | [4-1](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) | — |
| FR-26 | Match-score | Må | [4-1](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) | — |
| FR-27 | Stillingstittel | Må | [4-1](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) | — |
| FR-28 | Feil struktur fra KI-en | Må | [4-2](tickets/epic-gap-analyse/tickets/story-gap-analyse-med-claude-med-feilhandtering-og-vern-mot-prompt-injection.md) | — |
| FR-29 | KI-feil og tidsavbrudd | Må | [4-2](tickets/epic-gap-analyse/tickets/story-gap-analyse-med-claude-med-feilhandtering-og-vern-mot-prompt-injection.md) | — |
| FR-30 | Venting | Må | [4-2](tickets/epic-gap-analyse/tickets/story-gap-analyse-med-claude-med-feilhandtering-og-vern-mot-prompt-injection.md) | — |
| FR-31 | Evalueringsskript | Må | [4-3](tickets/epic-gap-analyse/tickets/story-evalueringen-viser-at-analysen-treffer-fasiten.md) | — |
| FR-32 | Formuleringsforslag og neste steg | Må | [5-1](tickets/epic-soknadsbrev-og-forslag/tickets/story-forslag-per-krav-og-brevforslag-i-valgt-tone.md) | — |
| FR-33 | Brevforslag | Må | [5-1](tickets/epic-soknadsbrev-og-forslag/tickets/story-forslag-per-krav-og-brevforslag-i-valgt-tone.md) | — |
| FR-34 | Utkast av valgte forslag | Må | [5-2](tickets/epic-soknadsbrev-og-forslag/tickets/story-brukeren-setter-sammen-og-kopierer-et-brevutkast.md) | — |
| FR-35 | Kopier utkastet | Bør | [5-2](tickets/epic-soknadsbrev-og-forslag/tickets/story-brukeren-setter-sammen-og-kopierer-et-brevutkast.md) | — |
| FR-36 | Analysehistorikk | Bør | [6-1](tickets/epic-analysehistorikk-og-personvern/tickets/story-brukeren-ser-apner-og-sletter-egne-analyser.md) | — |
| FR-37 | Åpne analyse | Bør | [6-1](tickets/epic-analysehistorikk-og-personvern/tickets/story-brukeren-ser-apner-og-sletter-egne-analyser.md) | — |
| FR-38 | Slette én analyse | Bør | [6-1](tickets/epic-analysehistorikk-og-personvern/tickets/story-brukeren-ser-apner-og-sletter-egne-analyser.md) | — |
| FR-39 | Slette alle analyser | Må | [6-1](tickets/epic-analysehistorikk-og-personvern/tickets/story-brukeren-ser-apner-og-sletter-egne-analyser.md) | — |
| FR-40 | Tekst om Anthropic | Må | [6-2](tickets/epic-analysehistorikk-og-personvern/tickets/story-appen-er-apen-om-anthropic-og-personvern.md) | — |
| FR-41 | Personvernside | Bør | [6-2](tickets/epic-analysehistorikk-og-personvern/tickets/story-appen-er-apen-om-anthropic-og-personvern.md) | — |
| FR-42 | Bare tastatur | Må | [7-2](tickets/epic-design-og-universell-utforming/tickets/story-hele-kjerneflyten-med-bare-tastatur-sjekket-manuelt.md) | — |

## Stories og avhengigheter

Story-ID-en (f.eks. 2-1) brukes i commit-meldinger: «2-1: …». I «Venter på» er `1` en story i samme epic, og `2.2` er story 2-2. Stories som ikke venter på hverandre, kan bygges samtidig (se [sprintplanen](sprintplan/sprintplan.md)).

| Story | Tittel | Dekker | Venter på |
|---|---|---|---|
| 1-1 | [Appen starter lokalt i demomodus med database og sider](tickets/epic-grunnmur/tickets/story-appen-starter-lokalt-i-demomodus-med-database-og-sider.md) | FR-1, FR-2 | — |
| 1-2 | [Sensor starter appen med Docker, og testene kjører i CI](tickets/epic-grunnmur/tickets/story-sensor-starter-appen-med-docker-og-testene-kjorer-i-ci.md) | NFR-15 | 1 |
| 1-3 | [Demomodus kjenner igjen testsett og gir mock-svar](tickets/epic-grunnmur/tickets/story-demomodus-kjenner-igjen-testsett-og-gir-mock-svar.md) | FR-3, FR-4 | 1 |
| 2-1 | [Ny bruker registrerer seg, logger inn og ut](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-ny-bruker-registrerer-seg-logger-inn-og-ut.md) | FR-6, FR-7, FR-8, FR-9, FR-10 | 1.1 |
| 2-2 | [Testbrukeren og eksempelanalysen finnes etter oppstart, kryptert](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-testbrukeren-og-eksempelanalysen-finnes-etter-oppstart-kryptert.md) | FR-5 | 1, 1.3, 1.2 |
| 2-3 | [Brukeren sletter kontoen for godt](tickets/epic-innlogging-og-kryptert-lagring/tickets/story-brukeren-sletter-kontoen-for-godt.md) | FR-11 | 1, 1.2 |
| 3-1 | [Brukeren laster opp CV som PDF eller TXT](tickets/epic-cv-og-annonse/tickets/story-brukeren-laster-opp-cv-som-pdf-eller-txt.md) | FR-12, FR-13, FR-14, FR-15, FR-16 | 1.3 |
| 3-2 | [Annonsen valideres, og avvist input står igjen uten KI-kall](tickets/epic-cv-og-annonse/tickets/story-annonsen-valideres-og-avvist-input-star-igjen-uten-ki-kall.md) | FR-17, FR-18, FR-19, FR-20 | 1, 2.2 |
| 3-3 | [Prøv med eksempel og valg av tone](tickets/epic-cv-og-annonse/tickets/story-prov-med-eksempel-og-valg-av-tone.md) | FR-21, FR-22 | 2 |
| 4-1 | [Resultatsiden viser gap-analysen med sitatsjekk og match-score](tickets/epic-gap-analyse/tickets/story-resultatsiden-viser-gap-analysen-med-sitatsjekk-og-match-score.md) | FR-23, FR-24, FR-25, FR-26, FR-27 | 1.3, 2.2, 3.1 |
| 4-2 | [Gap-analyse med Claude, med feilhåndtering og vern mot prompt injection](tickets/epic-gap-analyse/tickets/story-gap-analyse-med-claude-med-feilhandtering-og-vern-mot-prompt-injection.md) | FR-28, FR-29, FR-30 | 1.3, 3.2 |
| 4-3 | [Evalueringen viser at analysen treffer fasiten](tickets/epic-gap-analyse/tickets/story-evalueringen-viser-at-analysen-treffer-fasiten.md) | FR-31 | 1, 2 |
| 5-1 | [Forslag per krav og brevforslag i valgt tone](tickets/epic-soknadsbrev-og-forslag/tickets/story-forslag-per-krav-og-brevforslag-i-valgt-tone.md) | FR-32, FR-33 | 4.1 |
| 5-2 | [Brukeren setter sammen og kopierer et brevutkast](tickets/epic-soknadsbrev-og-forslag/tickets/story-brukeren-setter-sammen-og-kopierer-et-brevutkast.md) | FR-34, FR-35 | 1 |
| 6-1 | [Brukeren ser, åpner og sletter egne analyser](tickets/epic-analysehistorikk-og-personvern/tickets/story-brukeren-ser-apner-og-sletter-egne-analyser.md) | FR-36, FR-37, FR-38, FR-39 | 4.1, 2.3 |
| 6-2 | [Appen er åpen om Anthropic og personvern](tickets/epic-analysehistorikk-og-personvern/tickets/story-appen-er-apen-om-anthropic-og-personvern.md) | FR-40, FR-41 | 2.3 |
| 7-1 | [Alle skjermer består axe og virker på 360 px](tickets/epic-design-og-universell-utforming/tickets/story-alle-skjermer-bestar-axe-og-virker-pa-360-px.md) | NFR-21, NFR-22 | 3.3, 4.2, 5.2, 6.1, 6.2 |
| 7-2 | [Hele kjerneflyten med bare tastatur, sjekket manuelt](tickets/epic-design-og-universell-utforming/tickets/story-hele-kjerneflyten-med-bare-tastatur-sjekket-manuelt.md) | FR-42 | 1 |

NFR-15 eies av 1-2, og NFR-21 og NFR-22 eies av 7-1. De andre NFR-ene er invarianter som storyene binder seg til (`invariants` i hver story).
