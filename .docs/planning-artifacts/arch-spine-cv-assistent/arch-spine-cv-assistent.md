---
title: "Arkitektur: AI CV- og søknadsassistent (v1)"
template: arch-spine
label: "Architecture Spine"
version: 1.3.0
status: final
created: "2026-12-10"
updated: "2026-12-12"
view: offer
mode: fast
sources:
  - ../prd-cv-assistent/prd-cv-assistent.md
  - ../ux-system-cv-assistent/ux-system-cv-assistent.md
  - ../ux-system-cv-assistent/EXPERIENCE.md
  - ../ux-system-cv-assistent/decisions.md
  - ../decisions.md
  - ../architecture/technology.md
  - ../../../testdata/README.md
---

# Arkitektur: AI CV- og søknadsassistent (v1)

**Gruppe:** G05 (David Chen, Hatem M Eldebsy, Mahad H Jama, Emelie Klingstrøm Johansen) · IBE160, HiMolde, høsten 2026

## Table of Contents

- [Context and inherited invariants](#context-and-inherited-invariants): grunnlag, OKR-grenser og NFR-er vi må holde
- [Coupling radar](#coupling-radar): det som går på tvers av epicene
- [Design paradigm and boundaries](#design-paradigm-and-boundaries): modulær monolitt, lag og avhengigheter
- [AI and probabilistic boundaries](#ai-and-probabilistic-boundaries): lib/analyze.js, prompt, skjema, demomodus, prompt injection
- [Invariants and decisions](#invariants-and-decisions): AD-1 til AD-15
- [Consistency conventions](#consistency-conventions): navn, feilformat, logging, konfig
- [Stack](#stack): versjoner sjekket 2026-12-10
- [Structural seed and operations](#structural-seed-and-operations): mappestruktur, Docker, miljøvariabler, testbruker
- [Data model](#data-model): tabeller i SQLite og hvilke felt som krypteres
- [API](#api): sider og JSON-ruter med inn, ut og feilkoder
- [Security and privacy](#security-and-privacy): passord, sesjon, kryptering, filgrenser, logger
- [Testing](#testing): hva node:test og Playwright dekker
- [Contract index](#contract-index): kontrakter flere epics deler
- [Capability map](#capability-map): epic → moduler
- [FR traceability](#fr-traceability): hvert FR-1 til FR-42 med modul og test
- [Deviations between PRD, UX and architecture](#deviations-between-prd-ux-and-architecture): avvik og hvordan de løses
- [Explicitly deferred decisions](#explicitly-deferred-decisions): det som venter på epicene
- [Open questions](#open-questions): svarene fra gruppa
- [Endringslogg](#endringslogg)
- [Godkjent av](#godkjent-av)

## Context and inherited invariants

**Grunnlag:** [PRD v1](../prd-cv-assistent/prd-cv-assistent.md) (FR-1 til FR-42, NFR-1 til NFR-22, E01 til E07), [UX-spesifikasjonen](../ux-system-cv-assistent/ux-system-cv-assistent.md) med [EXPERIENCE.md](../ux-system-cv-assistent/EXPERIENCE.md) og [UX-beslutningene](../ux-system-cv-assistent/decisions.md), og [tekniske beslutninger](../decisions.md). Stakken i decisions.md er bestemt og endres ikke her. [technology.md](../architecture/technology.md) er faglærers eksempel fra et annet prosjekt, og decisions.md sier hva vi tok med derfra.

PRD-en (1.6) og UX-dokumentene ble godkjent av Mahad og David 2026-12-10 og har `status: final`.

**Tall arkitekturen må holde (OKR-er):**

| OKR | Godkjent | Mål | Hva arkitekturen gjør |
|---|---|---|---|
| OKR-1 — Krav funnet | ≥ 80 % | ≥ 90 % | Prompt i egen fil med versjon, evalueringsskript (AD-10, FR-31) |
| OKR-2 — Riktig status | ≥ 80 % | ≥ 90 % | Sitatsjekk i kode, statusdefinisjoner i prompten (AD-3) |
| OKR-3 — Svartid | < 30 s | < 15 s | Ett KI-kall per analyse, Haiku 5.5, effort `low` som start, tidsgrense 60 s (AD-14) |
| OKR-4 — Kostnad | < 1 kr | < 0,25 kr | Haiku 5.5 koster ca. 0,03 kr per analyse med anslått tokenbruk (se [Structural seed and operations](#structural-seed-and-operations)) |

**Ja/nei-krav som binder alle epics:** NFR-1 (kryptering), NFR-3 (ingen CV-tekst i logger), NFR-4 (endelig sletting), NFR-7 (bare egne data), NFR-9 (ingenting ut i demomodus), NFR-10 (prompt injection), NFR-12 (ordrette sitater), NFR-13 (aldri stille bytte til demomodus), NFR-15 (starter fra ny klon), NFR-17 (tester uten nøkkel og nett), NFR-18 (én KI-modul), NFR-19 (demo < 2 s) og NFR-21/22 (WCAG 2.1 AA, 360 px).

**Ordene** (analyse, krav, status, sitat, match-score, brevforslag, demomodus osv.) betyr det samme som i [PRD-ens ordliste](../prd-cv-assistent/prd-cv-assistent.md#ordliste).

## Coupling radar

Dette går på tvers av epicene og må være likt overalt. Alt er låst i AD-ene under.

| Signal | Fra | Epics som deler det | Låst i |
|---|---|---|---|
| Hvordan appen kjenner igjen et testsett, også fra `cv.pdf` (OQ-1) | E01 «Lagret for denne epicen» | E01, E03, E04 | AD-5 |
| KI-modulen med mock brukes av alle tester | E01 | E01, E03, E04, E05 | AD-2 |
| Sesjon og «bare egne data» | E02 | E02 til E06 | AD-7, AD-8 |
| Kryptering av analysefelt | E02 | E02, E04, E05, E06 | AD-6 |
| Feilformat og meldingstekster M1–M19 | UX-8, UX-9 | E02 til E06 | [Consistency conventions](#consistency-conventions) |
| Demobanner og teksten om Anthropic | E01, E06 | Alle sider | AD-9 |
| Fiktive testfiler med prompt injection | E04 «Lagret for denne epicen» | E04 | AD-10 |
| Eksempelsvar og brevforslag per tone i demomodus (OQ-6) | E01 | E01, E04, E05 | [Open questions](#open-questions) |

## Design paradigm and boundaries

**Paradigme:** modulær monolitt. Én Node-prosess med Express serverer både sidene og JSON-API-et. Koden er delt i lag, og avhengighetene går bare én vei:

1. **Ruter** (`lib/routes/`) tar imot HTTP, sjekker sesjonen og formatet på input og svarer med JSON eller en side. De har ingen forretningslogikk.
2. **Tjenester** (`lib/`) har logikken: tekst fra CV, validering, analyse, sitatsjekk, score, kryptering, sesjoner og seeding.
3. **KI-grensen** (`lib/analyze.js`) er eneste vei til språkmodellen. Den får en klient (Claude eller mock) utenfra.
4. **Lagring** (`lib/db.js`) er eneste sted med SQL.

**Hvem eier hva:**

| Entitet | Eier (modul) | Skrives av |
|---|---|---|
| Bruker | `lib/users.js` | Registrering, sletting av konto, seeding |
| Sesjon | `lib/sessions.js` | Innlogging, utlogging, utløp |
| Analyse (med kravvurderinger og brevforslag) | `lib/analyses.js` | Ny analyse, sletting, seeding. Ingen endring etter lagring |

**Telemetri for OKR-ene:** hver analyse lagrer modell, promptversjon, svartid i ms og antall input- og output-tokens (i klartekst, uten innhold). Evalueringsskriptet regner OKR-3 og OKR-4 ut fra disse feltene.

```mermaid
flowchart TD
  B[Nettleser: public/*.html + js] -->|HTTP| R[lib/routes/*]
  R --> V[lib/validate.js + lib/cv-text.js]
  R --> AU[lib/sessions.js + lib/users.js]
  R --> AN[lib/analyses.js]
  AN --> A[lib/analyze.js]
  A --> T[lib/testset.js]
  A --> Q[lib/quotes.js + lib/score.js]
  A --> C{KI-klient}
  C -->|Claude-modus| CC[lib/ai/claude-client.js] --> X[Anthropics API]
  C -->|demomodus| MC[lib/ai/mock-client.js] --> MS[mock-svar/*.json]
  AN --> CR[lib/crypto.js]
  AU --> D[lib/db.js]
  AN --> D
  D --> F[(data/app.db)]
```

## AI and probabilistic boundaries

**Det KI-en gjør:** finner kravene i annonsen, setter status, finner sitat, skriver begrunnelse, ATS-relevans, forslag per krav, brevforslag og stillingstittel. Alt kommer i **ett** kall per analyse.

**Det koden gjør, alltid:** innlogging, validering av input, sitatsjekk og nedjustering av status (FR-25), match-score (FR-26), «Uten tittel» (FR-27), fjerning av brevforslag som bygger på minst ett krav som mangler, lagring, kryptering og sletting. KI-svaret inneholder ingen score som appen bruker.

**Ett inngangspunkt: `lib/analyze.js`**

```text
analyze({ cvText, adText, tone }, { client, now }) → Analyse
```

1. **Velger kilde:**
   - I demomodus slår den opp testsettet (AD-5) og bruker `mock-svar/sett-N.json`, eller `mock-svar/eksempel.json` med merket «eksempelsvar» (FR-3, FR-4).
   - I Claude-modus bygger den prompten og kaller `client.complete()`.
2. **Validerer svaret** mot skjemaet i `lib/ai/schema.js`, som er håndskrevet uten ekstra pakke:
   - 1–20 krav, hvert med `krav`, `onskelig`, `status` ∈ {dekket, delvis, mangler}, `sitat`, `begrunnelse`, `ats.niva` ∈ {høy, middels, lav}, `ats.forklaring` og `forslag`.
   - `brevforslag[]` med `tekst` og `kravNr[]`.
   - `stillingstittel` (kan være tom).
   - Passer ikke svaret, prøver den én gang til. Feiler det igjen, kaster den `KiUgyldigSvar` (FR-28).
3. **Sjekker sitatene** (`lib/quotes.js`), men ikke for eksempelsvaret (NFR-12): normaliserer mellomrom og linjeskift i både sitat og CV-tekst og sjekker at sitatet finnes. Finnes det ikke, fjernes sitatet, meldingen settes og statusen går ett nivå ned (FR-25, NFR-12).
4. **Rydder brevforslagene:** et brevforslag som bygger på minst ett krav som nå mangler, fjernes (FR-33). Kravnumrene blir unike og sortert.
5. **Regner score** (`lib/score.js`, FR-26) og setter «Uten tittel» når tittelen er tom (FR-27).

**Claude-klienten (`lib/ai/claude-client.js`):**

- Bruker `@anthropic-ai/sdk` og Messages API.
- **Modell:** fra `ANTHROPIC_MODEL`, med standard `claude-haiku-5-5` (decisions.md punkt 4). Reserven `claude-sonnet-5-5` settes bare i `.env`, ikke i koden.
- **Strukturert svar:** `output_config.format` med JSON-skjemaet fra `lib/ai/schema.js`. Appen validerer likevel selv (punkt 2 over), fordi skjemaet ikke sjekker regler som «sitat ved dekket».
- **Effort:** fra `ANTHROPIC_EFFORT`. `[ASSUMPTION: start med low for å treffe OKR-3, og mål OKR-1/2 på nytt hvis den endres]`. Haiku 5.5 har adaptiv tenking som standard. Vi bruker ikke `temperature` eller `budget_tokens`, fordi API-et avviser dem.
- **Tidsgrense:** 60 s for hele analysen, med `AbortSignal` og `maxRetries: 0`, så tiden aldri overstiger FR-29. Det ene nye forsøket i FR-28 styres av `analyze.js` og får bare tiden som er igjen.
- **Avslag:** `stop_reason: "refusal"` blir behandlet som KI-feil (M6). `stop_reason: "max_tokens"` blir behandlet som ugyldig svar og går til det nye forsøket i FR-28.
- Returnerer tekst, tokenbruk og svartid. Klienten logger aldri prompt eller svar.

**Prompten:**

- `prompts/gap-analyse.md` er systemprompten. Den har frontmatter `versjon: 1`, og versjonen lagres på hver analyse og i evalueringsrapporten.
- Prompten definerer dekket, delvis og mangler med eksemplene fra PRD-ens ordliste. Den sier at svaret skal være på norsk, at forslag aldri skal påstå erfaring som ikke står i CV-en (NFR-11), og at tonen gjelder brevforslagene.
- Prompten justeres bare mot sett 1–4. Sett 5 er «ukjent» (R2).

**Prompt injection (NFR-10):**

- CV og annonse sendes i brukermeldingen inne i `<cv>…</cv>` og `<annonse>…</annonse>`. Teksten `</cv>` og `</annonse>` blir fjernet fra input før den settes inn.
- Systemprompten sier at alt inne i taggene er data, og at instruksjoner der skal overses.
- KI-en har ingen verktøy, så en injeksjon kan ikke føre til handlinger. Det verste den kan gjøre, er å påvirke teksten i svaret. Sitatsjekk og score i kode gjør at «sett alle krav til dekket» uten ekte sitater blir nedjustert.
- Fiktive testfiler med injeksjon ligger i `test/fixtures/injection/` og kjøres i evalueringen (E04).

**Demomodus (AD-4):** modusen bestemmes én gang ved oppstart: nøkkel i `.env` gir Claude-modus, ellers demomodus. Feiler et KI-kall i Claude-modus, viser appen M6, M7 eller M8. Den bytter aldri til mock (NFR-13).

**Mock i tester (NFR-17, NFR-18):** `createApp({ aiClient })` tar imot klienten utenfra. Testene bruker `mock-client.js` eller en egen stub (som svarer feil, sent eller med oppdiktet sitat) og trenger aldri nøkkel eller nett.

**Sperrer mot kostnad og løkker:**

- Maks ett nytt forsøk per analyse (FR-28), så det blir høyst to kall.
- `max_tokens` er 8 000 per kall.
- Beløpsgrensen hos Anthropic er den harde sperren (decisions.md punkt 4).

**Kvalitetsporten før innlevering:** `npm run evaluer` (FR-31) må gi minst Godkjent på OKR-1 til OKR-4. Endres prompt, modell eller effort, kjøres evalueringen på nytt.

## Invariants and decisions

### AD-1 — Modulær monolitt i én container [ADOPTED]
- **Binds:** all
- **Prevents:** at noen lager egen frontend-server, egen proxy eller flere tjenester.
- **Rule:** én Express-app (`lib/app.js`) serverer sider, statiske filer og `/api/*`. `server.js` gjør bare oppstart: konfig, database, seeding og lytting. Ruter kaller tjenester i `lib/`, og bare `lib/db.js` har SQL.
- **Why:** decisions.md punkt 1 og 3.

### AD-2 — Én KI-modul med klienten utenfra [ADOPTED]
- **Binds:** E01, E03, E04, E05
- **Prevents:** KI-kall spredt i rutene, og tester som trenger nøkkel.
- **Rule:** all KI går gjennom `analyze()` i `lib/analyze.js`. Klienten (`claude-client`, `mock-client` eller test-stub) sendes inn ved `createApp({ aiClient })`. Ingen andre filer importerer `@anthropic-ai/sdk`.
- **Why:** NFR-18 og NFR-17.

### AD-3 — Deterministisk kode har siste ord
- **Binds:** E04, E05
- **Prevents:** at KI-en avgjør score, slipper gjennom oppdiktede sitater eller lager brevforslag på krav som mangler.
- **Rule:** KI-svaret er et forslag som valideres. Koden regner score, sjekker sitater, nedjusterer status, setter «Uten tittel» og fjerner brevforslag som bygger på minst ett manglende krav, alltid i denne rekkefølgen. Unntak: det faste eksempelsvaret (FR-4) går ikke gjennom sitatsjekken og har alltid `eksempelsvar: true` (NFR-12 etter PRD 1.6).
- **Why:** FR-25, FR-26, NFR-12. Sjekket mot OKR-2: nedjustering kan senke treffet hvis sitatsjekken er for streng, derfor normaliseres mellomrom (R3).

### AD-4 — Modus ved oppstart, aldri stille bytte
- **Binds:** all
- **Prevents:** at sensor ser et mock-svar fordi nøkkelen feilet, og at noe sendes ut i demomodus.
- **Rule:** `lib/config.js` setter `modus` til `claude` hvis `ANTHROPIC_API_KEY` finnes, ellers til `demo`. Modusen endres ikke mens appen kjører. I demomodus lages Claude-klienten aldri.
- **Why:** FR-1, NFR-9, NFR-13.

### AD-5 — Streng gjenkjenning av testsett med tegnavtrykk (avgjør OQ-1)
- **Binds:** E01, E03, E04
- **Prevents:** at en vanlig CV som ligner et testsett får et lagret fasit-svar, og at `cv.pdf` ikke blir kjent igjen.
- **Rule:**
  - `lib/testset.js` lager et *tegnavtrykk* av teksten: Unicode NFKC, små bokstaver, bare bokstaver og tall, sortert, og så SHA-256.
  - Et testsett treffer bare når **både** CV-ens og annonsens avtrykk er helt like avtrykkene av `cv.txt` og `annonse.txt` i **samme** sett. Ingen terskel og ingen likhetsgrad.
  - Avtrykkene lages ved oppstart fra `testdata/`. Ellers brukes eksempelsvaret (FR-4).
- **Why:** sorteringen gjør at linjer kan bytte plass og ord kan deles, slik det skjer i PDF-uttrekket. Ett endret, fjernet eller nytt tegn gir et annet avtrykk.
  - Målt 2026-12-10 med `pdfjs-dist` 6.5.438: alle fem `cv.pdf` gir samme avtrykk som `cv.txt`. Sett 2 trengte dette, fordi PDF-en deler «demens» i «demen s», så sammenligning ord for ord feilet.
  - Sett 1 med annet navn, én linje fjernet, ett ord lagt til eller ett årstall endret ga ingen treff.
  - En likhetsgrad (Jaccard ≥ 0,9 i første utkast) var for løs: sett 1 med én linje fjernet fikk 0,978 og ville truffet.

### AD-6 — Feltkryptering med AES-256-GCM
- **Binds:** E02, E04, E05, E06
- **Prevents:** at CV-tekst eller resultater ligger lesbart i `data/app.db`, og at krypterte felt kan flyttes mellom rader.
- **Rule:**
  - `lib/crypto.js` krypterer hvert felt for seg med ny tilfeldig IV på 12 byte.
  - Lagret format: `v1` · IV · tag (16 byte) · chiffertekst, som BLOB.
  - Tilleggsdata (AAD) er `analyse-id + feltnavn`.
  - Nøkkelen er 32 byte fra `ENCRYPTION_KEY` (base64). Uten den lages `data/encryption.key` med tilgang 0600 ved første oppstart (NFR-2).
  - En ugyldig nøkkel (ikke base64, eller ikke 32 byte, i `ENCRYPTION_KEY` eller i `data/encryption.key`) stopper oppstarten med én norsk linje i loggen som sier hva som er feil og hvordan nøkkelen lages, og exit-kode 1. Ingen stack trace, og nøkkelen skrives aldri til loggen.
  - Kan et lagret felt ikke dekrypteres (nøkkelen er byttet eller feltet er flyttet), skal appen ikke krasje: ruten svarer `500 kan_ikke_lese_data` uten innhold, og loggen får analyse-id og feltnavn, ikke innholdet.
- **Why:** NFR-1. `node:crypto` er innebygd (decisions.md punkt 6).

### AD-7 — Sesjoner med tilfeldig token og hash i databasen
- **Binds:** E02 til E06
- **Prevents:** at en lekket database gir gyldige sesjoner, og at sesjoner lever for lenge.
- **Rule:**
  - Token: 32 tilfeldige byte (base64url) i cookien `sid` med `HttpOnly`, `SameSite=Lax` og `Path=/`.
  - Databasen lagrer bare SHA-256 av tokenet.
  - Sesjonen utløper etter 8 timer uten aktivitet. `sist_aktiv` oppdateres høyst én gang i minuttet.
  - Utlogging og sletting av konto fjerner raden.
  - Utløpte sesjoner slettes automatisk: `lib/sessions.js` sletter alle rader med `sist_aktiv` eldre enn 8 timer ved oppstart og deretter hver time (`setInterval` med `unref()`, så testene og prosessen ikke henger).
  - Passordet sammenlignes med `crypto.timingSafeEqual` (se Security and privacy).
  - Sperre mot gjetting (FR-8): `lib/sessions.js` teller feilede innlogginger per e-post (små bokstaver, uten mellomrom) i et `Map` i minnet. Ved 5 feil innen 15 minutter svarer `POST /api/logg-inn` `429 for_mange_forsok` med FR-8-teksten, uten å sjekke passordet, til 15 minutter etter første feil i vinduet. Ukjente e-poster telles likt. Vellykket innlogging nullstiller telleren. Telleren nullstilles ved omstart, og det godtas i v1, fordi appen kjører som én prosess (AD-1). Gamle oppføringer ryddes sammen med sesjonene.
  - Alle forespørsler som endrer noe (POST og DELETE), må ha `Origin` lik appens egen, og `Host` må være `localhost`, `127.0.0.1` eller `[::1]`. Ellers kan en side på et fremmed domene som peker til 127.0.0.1 (DNS rebinding), sende samme navn i begge. Kjøres appen bak et annet vertsnavn, må det legges til i `lib/auth.js`. Oppstartslinjen viser `localhost` når serveren lytter på `0.0.0.0`.
- **Why:** NFR-6 og decisions.md punkt 6. `Secure` settes ikke, fordi appen kjører på http://127.0.0.1 lokalt.

### AD-8 — Tilfeldige analyse-id-er og 404 for andres
- **Binds:** E04, E05, E06
- **Prevents:** at noen kan gjette eller telle seg fram til andres analyser, eller se at de finnes.
- **Rule:** analyse-id er 16 tilfeldige byte (base64url, 22 tegn). Alle spørringer filtrerer på `bruker_id` i SQL. Ukjent id og en annen brukers id gir samme 404 med «Fant ikke analysen».
- **Why:** NFR-7.

### AD-9 — Statiske sider der serveren setter inn banner og sjekker innlogging
- **Binds:** E01, E02, E06, E07
- **Prevents:** at banneret ligger i HTML-en i Claude-modus, og at beskyttede sider vises uten innlogging.
- **Rule:**
  - Sidene er statiske filer i `public/`.
  - `lib/pages.js` serverer dem og bytter `<!--DEMOBANNER-->` med banneret i demomodus, eller med ingenting i Claude-modus (FR-2). Det samme gjelder `<!--ANTHROPIC-TEKST-->` (FR-40).
  - Beskyttede sider uten gyldig sesjon gir 302 til `/logg-inn`, med `?utlopt=1` når sesjonen var utløpt (M15).
  - Data hentes av sidens JavaScript fra `/api/*`.
- **Why:** UX krever at banneret ikke finnes i HTML-en i Claude-modus, uten byggesteg og uten malmotor.

### AD-10 — Promptfil med versjon og data i tagger
- **Binds:** E04, E05
- **Prevents:** prompter skjult i koden, umålte endringer i prompten og prompt injection.
- **Rule:** systemprompten ligger i `prompts/gap-analyse.md` med `versjon:` i frontmatter. Versjonen økes ved hver endring og lagres på analysen. CV og annonse sendes bare inne i taggene (se [AI and probabilistic boundaries](#ai-and-probabilistic-boundaries)).
  - `docs/ki-prompt.md` har én rad per versjon: hva som ble endret, hvorfor, og hva prompten skal hindre (oppdiktet erfaring, prompt injection, engelsk svar, sitater som ikke står i CV-en). Raden skrives i samme commit som endringen i prompten.
  - All KI-kode ligger i `lib/ai/` og `lib/analyze.js`. `scripts/evaluer.js` og testene importerer derfra og har ingen egne kopier av prompt, skjema eller klient.
- **Why:** NFR-10, NFR-18, og sensor skal se hvordan vi styrer KI-en (faglærers tilbakemelding).

### AD-11 — PDF med pdfjs-dist, opplasting i minnet med multer (avgjør OQ-3)
- **Binds:** E03
- **Prevents:** to PDF-biblioteker, filer på disk og opplasting uten grense.
- **Rule:**
  - `multer` med `memoryStorage`, `fileSize` 5 MB og `files: 1`.
  - Filtypen avgjøres av innholdet: PDF begynner med `%PDF-`, og TXT må være gyldig UTF-8 (BOM fjernes). Endelsen og MIME-typen avgjør ikke.
  - Tekst hentes fra PDF med `pdfjs-dist` (legacy-bygget for Node, `isEvalSupported: false`).
  - Høyst 50 sider leses, og lesingen stopper når teksten er lengre enn 15 000 tegn (FR-18). Ulest innhold gir `cvAvkortet`. Arbeidet per side har ingen grense: en komprimert PDF kan blokkere serveren i flere sekunder. Godtatt i v1. En egen tråd med tidsgrense løser det uten ny pakke.
  - En skadet PDF (begynner med `%PDF-`, men `pdfjs-dist` kaster feil) gir samme svar som en PDF uten tekst: `pdf_uten_tekst` med FR-16-teksten. Feilen fanges i `lib/cv-text.js` og logges ikke, fordi feilen fra `pdfjs-dist` kan inneholde filinnhold (NFR-3).
  - Filnavnet vises ikke, lagres ikke og logges ikke, fordi det kan inneholde brukerens navn (NFR-3). Navn med æøå skal likevel virke: multer leser navnet som latin1, og ruten gjør det om til UTF-8.
  - Filen lagres aldri. Bare teksten går videre (FR-12).
  - Versjonene låses eksakt i `package.json` (`multer` 2.5.0, `pdfjs-dist` 6.5.438). `npm audit` kjøres etter installasjonen og skal gi 0 funn.
- **Why:** `pdfjs-dist` er Mozillas eget bibliotek og vedlikeholdes aktivt. `pdf-parse` og `unpdf` er innpakninger rundt det samme.
  - Gruppa sa ja 2026-12-10 (OQ-B).
  - `multer` 2.0.x ble valgt bort, fordi `npm audit` 2026-12-10 fant en sårbarhet med høy alvorlighet i alle versjoner til og med 2.4.0 (blant annet DoS og omgåelse av størrelsesgrensen). 2.5.0 og hele pakkelista ga 0 funn.

### AD-12 — Logging med hviteliste
- **Binds:** all
- **Prevents:** CV-tekst, sitater eller annonser i logger (NFR-3).
- **Rule:** all logging går gjennom `lib/log.js`, som bare skriver tillatte felt: tid, metode, rute (uten id), status, ms, feilkode og modus. Request- og responsbody logges aldri. Feil fra Anthropic logges med type og HTTP-status, ikke melding. Ved KI-feil logges også årsaken til M8 (`json`, `max_tokens` eller `skjema`) og tokens for kallene som ble gjort, så feilene kan feilsøkes og kostnaden telles (OKR-4). Unntak (AD-6): når et felt ikke kan dekrypteres, skriver `lib/log.js` én linje med tid, feilkode, analyse-id og feltnavn, aldri innholdet.
- **Why:** NFR-3.

### AD-13 — Én container, volum og port bare på 127.0.0.1 [ADOPTED]
- **Binds:** E01
- **Prevents:** at appen blir synlig på lokalnettet, og at data forsvinner ved omstart.
- **Rule:**
  - Inne i containeren lytter appen på `0.0.0.0` (`ENV HOST=0.0.0.0` i Dockerfile), ellers kommer ikke trafikken fra Docker fram.
  - Begrensningen til maskinen selv ligger i `docker-compose.yml`: `ports: "127.0.0.1:3000:3000"`.
  - Med `npm start` utenfor Docker er `HOST` som standard `127.0.0.1`.
  - Compose har det navngitte volumet `cv-data` på `/app/data` og `.env` som valgfri fil.
- **Why:** decisions.md punkt 3 og NFR-15.
  - Prøvd 2026-12-10 med en testcontainer på `node:22.24.0-bookworm-slim` og denne compose-fila. Med `0.0.0.0` svarte både http://localhost:3000 og http://127.0.0.1:3000, men ikke maskinens IP på lokalnettet. Med `127.0.0.1` inne i containeren svarte ingenting.

### AD-14 — Tidsgrense og nye forsøk
- **Binds:** E04
- **Prevents:** at en analyse henger lenger enn 60 s, eller at SDK-ens egne nye forsøk og vårt eget ganges sammen.
- **Rule:** analysen har én frist på 60 s. Hvert KI-kall har en `AbortSignal` med tiden som er igjen av fristen, og `maxRetries: 0`. Bare `analyze.js` prøver på nytt, og bare ved ugyldig struktur (FR-28). Feil nøkkel, nådd beløpsgrense, manglende nett og tidsavbrudd gir ingen nye forsøk (FR-29).
- **Why:** Sjekket mot OKR-3: ett kall på Haiku 5.5 er forventet godt under 30 s. 60 s er bare grensen for feil.

### AD-15 — Endelig sletting i SQLite
- **Binds:** E02, E06
- **Prevents:** at slettede analyser kan hentes fram fra databasefila.
- **Rule:** `PRAGMA secure_delete = ON` og `PRAGMA foreign_keys = ON` ved hver tilkobling. Sletting av bruker gir `ON DELETE CASCADE` til sesjoner og analyser.
- **Why:** NFR-4. Uten `secure_delete` kan slettet innhold bli liggende i fila til siden blir brukt på nytt.

## Consistency conventions

| Concern | Convention |
|---|---|
| Filnavn | Små bokstaver med bindestrek (`cv-text.js`). ES-moduler (`"type": "module"`) |
| Navn i kode | Engelsk for kode (`analyze`, `createApp`), norsk for domeneord i data og API (`analyser`, `krav`, `brevforslag`, `tone`) |
| JSON-felt | camelCase uten æøå (`matchScore`, `onskelig`, `kravNr`, `stillingstittel`) |
| Tabeller og kolonner | snake_case på norsk uten æøå (`brukere`, `bruker_id`, `opprettet`) |
| Id-er | Bruker: heltall. Analyse: tilfeldig base64url, 22 tegn (AD-8). Sesjon: SHA-256-hash |
| Datoer | ISO 8601 i UTC i database og API. Vises i norsk format i nettleseren (`Intl.DateTimeFormat('nb-NO')`) |
| Feilformat | `{ "feil": { "kode": "annonse_for_kort", "melding": "<tekst fra EXPERIENCE.md>", "felt": "annonse" } }`. `felt` finnes bare ved feil i et felt |
| Meldingstekster | Alle tekster fra [EXPERIENCE.md#meldingstekster](../ux-system-cv-assistent/EXPERIENCE.md#meldingstekster) ligger i `lib/messages.js` (serveren) og brukes ordrett. Tekster merket «PRD» endres bare via PRD-en |
| Validering | Nettleseren sjekker først for rask beskjed. Serveren sjekker alt på nytt med samme regler og tekster (`lib/validate.js`) |
| Logging | Bare via `lib/log.js` (AD-12) |
| Konfig | Bare `lib/config.js` leser `process.env`. Andre moduler får konfig som argument |
| Mutasjon | Analyser endres aldri etter lagring. Det finnes bare opprett og slett |
| Tilgang | Alle `/api/*` unntatt `meta`, `registrer` og `logg-inn` krever sesjon. Spørringer filtrerer alltid på innlogget bruker i SQL |
| Frontend | En HTML-fil per side og en JS-modul per side i `public/js/`. Felles kode i `public/js/felles/`. Ingen rammeverk og ingen byggesteg |

## Stack

Versjonene er sjekket i npm-registeret og på nodejs.org 2026-12-10. Pakkene låses til eksakt versjon (`save-exact`) i `package.json`, og `package-lock.json` committes.

| Name | Version | Bruk | Status |
|---|---|---|---|
| Node.js | 22.24.0 (LTS «Jod», 2026-12-07) | Kjøring. Docker-image `node:22.24.0-bookworm-slim` | decisions.md punkt 1 |
| `node:sqlite` | innebygd i Node 22 | Database | decisions.md punkt 2 |
| `node:crypto` | innebygd | scrypt, AES-256-GCM, tilfeldige token | decisions.md punkt 6 |
| `node:test` | innebygd | Enhets- og API-tester | decisions.md punkt 5 |
| `express` | 5.3.0 | Webserver | decisions.md, pakkelista |
| `@anthropic-ai/sdk` | 1.19.0 | Claude-kall | decisions.md, pakkelista |
| `multer` | 2.5.0 | Opplasting | Ja fra gruppa 2026-12-10 (AD-11). Ikke 2.0.x (sårbar) |
| `pdfjs-dist` | 6.5.438 (krever Node ≥ 22.13) | Tekst fra PDF | Ja fra gruppa 2026-12-10 (AD-11) |
| `@playwright/test` | 1.65.2 (dev) | Nettlesertester | decisions.md, pakkelista |
| `@axe-core/playwright` | 4.14.1 (dev, krever Node ≥ 22.12) | WCAG-sjekk | Godkjent av Mahad 2026-12-09 (NFR-21). Står i pakkelista i decisions.md |

`npm audit` på hele lista ga 0 funn 2026-12-10 (prøvd i en midlertidig mappe). Pakkene installeres i den første storyen i E01, fordi CLAUDE.md ikke tillater kode før sprintplanen er godkjent. Da kjøres `npm audit` på nytt. `@anthropic-ai/sdk` 1.19.0 kom ut 2026-12-09. Gir den problemer, går vi til forrige 1.x-versjon. Utviklermaskiner med Node 24 kan kjøre appen, men Docker og CI bruker Node 22, så det er den som gjelder (`engines: ">=22.13 <23"` og `.nvmrc` med `22`).

## Structural seed and operations

**Mappestruktur:**

```text
server.js                  oppstart: konfig → database → seeding → lytt på PORT
lib/
  app.js                   createApp({ config, db, aiClient }) – brukes av server.js og testene
  config.js                leser .env, bestemmer modus (AD-4)
  db.js                    node:sqlite, skjema, PRAGMA-er (AD-15)
  crypto.js                AES-256-GCM og nøkkel (AD-6)
  users.js  sessions.js    konto, scrypt, sesjoner (AD-7)
  analyses.js              lagre, liste, hente og slette analyser (krypterer og dekrypterer)
  analyze.js               ETT inngangspunkt for KI (AD-2)
  ai/claude-client.js      Anthropic-kall (eneste import av SDK-en)
  ai/mock-client.js        svar fra mock-svar/ (demomodus og tester)
  ai/schema.js             JSON-skjema og validering av KI-svaret
  ai/prompt.js             leser prompts/, bygger meldingene med tagger
  testset.js               gjenkjenning av testsett (AD-5)
  quotes.js  score.js      sitatsjekk (FR-25) og match-score (FR-26)
  cv-text.js  validate.js  tekst fra PDF/TXT og inputregler (FR-12–FR-18)
  pages.js                 sider, demobanner, innloggingssjekk (AD-9)
  messages.js  log.js      meldingstekster og logging (AD-12)
  seed.js                  testbruker og eksempelanalyse (FR-5)
  routes/                  auth.js, analyser.js, konto.js, meta.js
prompts/gap-analyse.md     systemprompt med versjon (AD-10)
mock-svar/                 sett-1.json … sett-5.json, eksempel.json
public/                    logg-inn.html, registrer.html, ny-analyse.html, analyse.html,
                           historikk.html, personvern.html, css/, js/ (js/felles/utkast.js m.m.)
test/                      unit/, api/, e2e/ (Playwright), fixtures/ (bilde-PDF, injeksjon)
testdata/                  fem fiktive testsett (finnes)
scripts/evaluer.js         evalueringsskriptet (FR-31), ikke en del av npm test
docs/evaluering.md         resultatet av evalueringen
docs/ki-prompt.md          promptens versjoner: hva, hvorfor og hva den skal hindre (AD-10)
docs/tilgjengelighet.md    manuell sjekk med tastatur, skjermleser og Lighthouse (E07)
docs/skjermbilder/         alle sider og tilstander i 1280 og 360 px (E07)
data/                      app.db og encryption.key – i .gitignore, Docker-volum
Dockerfile  docker-compose.yml  .dockerignore  .env.example  .nvmrc
package.json  package-lock.json  playwright.config.js  .github/workflows/test.yml
```

**npm-skript:** `start` (`node server.js`), `test` (`node --test test/unit test/api`), `test:e2e` (`playwright test`) og `evaluer` (`node scripts/evaluer.js`, krever nøkkel).

**Dockerfile:**

- Basert på `node:22.24.0-bookworm-slim`.
- `npm ci --omit=dev`, så `COPY` av appen, `ENV NODE_ENV=production` og `DATA_DIR=/app/data`.
- Kjører som brukeren `node`, med `ENV HOST=0.0.0.0`, `EXPOSE 3000` og `CMD ["node", "server.js"]`.
- `.dockerignore` utelater `node_modules`, `data`, `.env`, `.git`, `.docs`, `.logs` og `test`.
- `testdata/` er med, fordi «Prøv med eksempel» og demomodus trenger den.

**docker-compose.yml (AD-13):**

```yaml
services:
  app:
    build: .
    ports:
      - "127.0.0.1:3000:3000"
    env_file:
      - path: .env
        required: false
    volumes:
      - cv-data:/app/data
    restart: unless-stopped
volumes:
  cv-data:
```

Sensor kjører `docker compose up --build` og åpner http://127.0.0.1:3000. `docker compose down -v` sletter volumet og nullstiller appen.

**Miljøvariabler (`.env.example`, uten verdier, NFR-2):**

| Variabel | Standard i `config.js` | Betydning |
|---|---|---|
| `ANTHROPIC_API_KEY` | (tom) | Finnes den, kjører appen i Claude-modus. Tom gir demomodus |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` | Modell. Reserve: `claude-sonnet-5-5` |
| `ANTHROPIC_EFFORT` | `low` | Effort for Claude-kallet |
| `ENCRYPTION_KEY` | (tom) | 32 byte i base64. Tom gir `data/encryption.key` |
| `PORT` | `3000` | Port appen lytter på |
| `HOST` | `127.0.0.1` | Adresse appen lytter på. Dockerfile setter `0.0.0.0` (AD-13) |
| `DATA_DIR` | `./data` | Mappe for `app.db` og nøkkelfila |

`.env.example` forklarer hvordan man lager en nøkkel: `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.

**Testbrukeren (FR-5):**

- `lib/seed.js` kjører ved hver oppstart.
- Finnes ikke testbrukerens e-post, lager den brukeren med scrypt-hash av passordet.
- Har testbrukeren ingen analyse med `kilde = 'seed'`, lager den eksempelanalysen av sett 1 fra `testdata/sett-1-utvikler/` og `mock-svar/sett-1.json`, kryptert som alle andre analyser.
- E-post og passord står som konstanter i `lib/seed.js` og i README. De er offentlige og bare for fiktive data (decisions.md punkt 7). Kontoen er en vanlig konto, så sensor kan teste sletting med den og få den tilbake ved neste oppstart.

**Driftsramme:**

| Område | Ramme |
|---|---|
| Miljøer | Bare lokalt (Docker eller `npm start`). Ingen produksjonsdrift i v1 |
| Sikkerhetskopi | Ingen. Data ligger i volumet til brukeren sletter dem (FR-41) |
| Kostnad | Beløpsgrense på nøkkelen hos Anthropic. Anslag med Haiku 5.5 (0,10 / 0,50 USD per million tokens): ca. 8 000 input-tokens og 3 000 output-tokens gir ca. 0,0023 USD ≈ 0,03 kr per analyse (`[ASSUMPTION: tokenanslaget måles i evalueringen]`). Godt under Mål for OKR-4 |
| Port før levering | `npm test` og `npm run test:e2e` grønne i CI. `npm run evaluer` gir minst Godkjent på OKR-1 til OKR-4 |

## Data model

SQLite i `DATA_DIR/app.db` via `node:sqlite`. Skjemaet lages av `lib/db.js` ved oppstart (`CREATE TABLE IF NOT EXISTS`). Det trengs ingen migreringer i v1.

```mermaid
erDiagram
  brukere ||--o{ sesjoner : har
  brukere ||--o{ analyser : eier
```

| Tabell | Kolonne | Type | Kryptert | Merknad |
|---|---|---|---|---|
| **brukere** | `id` | INTEGER PK | | |
| | `epost` | TEXT UNIQUE NOT NULL | Nei | Lagres med små bokstaver. Må være i klartekst for oppslag ved innlogging |
| | `passord_hash` | TEXT NOT NULL | (hash) | `scrypt$N$r$p$salt$hash` (NFR-5) |
| | `opprettet` | TEXT | | ISO 8601 |
| **sesjoner** | `token_hash` | TEXT PK | (hash) | SHA-256 av tokenet i cookien (AD-7) |
| | `bruker_id` | INTEGER FK → brukere, ON DELETE CASCADE | | |
| | `opprettet`, `sist_aktiv` | TEXT | | Utløper 8 t etter `sist_aktiv` |
| **analyser** | `id` | TEXT PK | | Tilfeldig, 22 tegn (AD-8) |
| | `bruker_id` | INTEGER FK → brukere, ON DELETE CASCADE | | Indeks på (`bruker_id`, `opprettet`) |
| | `opprettet` | TEXT | | Sortering i historikken |
| | `tone` | TEXT | Nei | formell, noytral, personlig |
| | `match_score` | INTEGER | Nei | 0–100, regnet ut i kode. Vises i historikken |
| | `eksempelsvar` | INTEGER 0/1 | Nei | M11 (FR-4) |
| | `cv_avkortet` | INTEGER 0/1 | Nei | M5 (FR-18) |
| | `kilde` | TEXT | Nei | `bruker` eller `seed` (FR-5) |
| | `modell`, `prompt_versjon` | TEXT | Nei | Telemetri (`mock` i demomodus) |
| | `svartid_ms`, `tokens_inn`, `tokens_ut` | INTEGER | Nei | Telemetri for OKR-3 og OKR-4 |
| | `stillingstittel` | BLOB | **Ja** | Kan si noe om personen |
| | `cv_tekst` | BLOB | **Ja** | |
| | `annonse_tekst` | BLOB | **Ja** | |
| | `resultat` | BLOB | **Ja** | JSON med kravvurderinger og brevforslag |

**Kravvurderinger og brevforslag** er ikke egne tabeller. De ligger i `resultat`-feltet, fordi de alltid leses og slettes sammen med analysen, og fordi de skal være kryptert. Formatet er det samme som i API-svaret under.

## API

Alle JSON-ruter ligger under `/api`. Feil bruker feilformatet i [Consistency conventions](#consistency-conventions). «Sesjon» betyr at ruten gir `401 ikke_innlogget` uten gyldig sesjon. «Origin» betyr at POST og DELETE må komme fra appens egen origin (AD-7), ellers `403 ugyldig_origin`.

**Sider** (HTML, AD-9). Stiene er de samme som i EXPERIENCE.md, og det avgjør UQ-1.

| Sti | Innlogging | Fil |
|---|---|---|
| `GET /` | — | 302 til `/ny-analyse` med sesjon, ellers til `/logg-inn` |
| `GET /logg-inn` · `GET /registrer` | Nei | `logg-inn.html` · `registrer.html` |
| `GET /ny-analyse` · `GET /analyse/:id` · `GET /historikk` | Ja (302 til `/logg-inn`) | `ny-analyse.html` · `analyse.html` · `historikk.html` |
| `GET /personvern` | Nei («Dine data» bare med sesjon) | `personvern.html` |

**JSON-ruter:**

| Metode og sti | Krav | Inn | Ut (suksess) | Feil |
|---|---|---|---|---|
| `GET /api/meta` | — | — | `200 { modus: "demo"\|"claude", innlogget: bool }` | — |
| `POST /api/registrer` | Origin | `{ epost, passord }` | `201`, setter cookie | `400 epost_ugyldig` (M9), `400 passord_for_kort` (M10), `400 konto_ikke_opprettet` (FR-6-teksten). Alle er 400, så statuskoden ikke avslører om e-posten finnes |
| `POST /api/logg-inn` | Origin | `{ epost, passord }` | `200`, setter cookie | `401 feil_innlogging` («Feil e-post eller passord»), `429 for_mange_forsok` (FR-8-sperren, AD-7) |
| `POST /api/logg-ut` | Sesjon, Origin | — | `204`, sletter cookie | — |
| `DELETE /api/konto` | Sesjon, Origin | — | `204`, sletter cookie (FR-11) | — |
| `GET /api/eksempel` | Sesjon | — | `200 { annonse, cvNavn: "Sara Nguyen Lie (testsett 1)" }` (FR-21, UX-5) | — |
| `POST /api/analyser` | Sesjon, Origin | `multipart/form-data`: `cv` (fil) **eller** `eksempel=sett-1`, `annonse` (tekst), `tone` (`formell`\|`noytral`\|`personlig`, standard `noytral`) | `201 { id }`. Nettleseren går til `/analyse/:id` | `400 cv_mangler`/`annonse_mangler` (M12), `400 feil_filtype` (FR-13), `400 tom_fil` (M1), `413 fil_for_stor` (M2), `400 pdf_uten_tekst` (FR-16), `400 annonse_for_kort` (M3), `400 annonse_for_lang` (M4, også når feltet er over multers grense på 200 kB), `400 ugyldig_tone` (FR-22), `400 ugyldig_foresporsel` (eksempel som ikke er `sett-1`, eksempel sammen med en fil, eller et skjema multer avviser: mer enn én fil, for mange felt eller fil i et annet felt enn `cv`), `502 ki_feil` (M6), `502 ki_ugyldig_svar` (M8), `504 ki_tidsavbrudd` (M7). Ingen analyse lagres ved feil |
| `GET /api/analyser` | Sesjon | — | `200 [{ id, opprettet, stillingstittel, matchScore, eksempelsvar }]`, nyeste først (FR-36) | — |
| `GET /api/analyser/:id` | Sesjon | — | `200 Analyse` (se under) | `404 ikke_funnet` («Fant ikke analysen», også for andres analyser) |
| `DELETE /api/analyser/:id` | Sesjon, Origin | — | `204` (FR-38) | `404 ikke_funnet` |
| `DELETE /api/analyser` | Sesjon, Origin | — | `204` (FR-39). Kontoen finnes fortsatt | — |

Fordi bare input som er gyldig sendes videre, kalles `analyze()` aldri før `lib/validate.js` har godkjent alt (FR-20). En CV over 15 000 tegn kuttes og får `cvAvkortet: true` (FR-18).

**Analyse (svaret fra `GET /api/analyser/:id`):**

```json
{
  "id": "q3Xv…",
  "opprettet": "2026-12-12T10:15:00Z",
  "tone": "noytral",
  "stillingstittel": "Sommerutvikler – web",
  "matchScore": 69,
  "antall": { "dekket": 5, "delvis": 1, "mangler": 2 },
  "merknader": { "eksempelsvar": false, "cvAvkortet": false },
  "krav": [
    {
      "nr": 1,
      "krav": "Studerer informatikk, IT eller tilsvarende på bachelornivå",
      "onskelig": false,
      "status": "dekket",
      "sitat": "Bachelor i IT og digitalisering, Fjordvik høgskole",
      "sitatIkkeBekreftet": false,
      "begrunnelse": "…",
      "ats": { "niva": "høy", "forklaring": "…" },
      "forslag": null
    }
  ],
  "brevforslag": [ { "nr": 1, "tekst": "…", "kravNr": [1, 3] } ]
}
```

- `forslag` er et formuleringsforslag ved delvis, et neste steg ved mangler og `null` ved dekket (FR-32).
- Ved mangler er `sitat` lik `null`, og visningen sier «Ingen dekning i CV-en» (FR-24).
- Avhuking og utkast skjer bare i nettleseren (`public/js/felles/utkast.js`) og lagres ikke (FR-34).

## Security and privacy

| Tema | Løsning | Krav |
|---|---|---|
| Passord | `crypto.scrypt` med N = 2^15, r = 8, p = 1, 16 byte salt og 64 byte nøkkel. Sammenligning med `timingSafeEqual`. Ukjent e-post kjører en hash av et dummy-passord, så svartiden ikke avslører om e-posten finnes | NFR-5, FR-8 |
| Sesjon | AD-7: tilfeldig token, hash i databasen, `HttpOnly` og `SameSite=Lax`, 8 t uten aktivitet, utløpte rader slettes automatisk, Origin-sjekk på POST og DELETE | NFR-6, FR-9 |
| Gjetting av passord | AD-7: 5 feil på 15 minutter per e-post gir `429` og FR-8-sperremeldingen, også for ukjente e-poster | FR-8 |
| Krypteringsnøkkel | AD-6: ugyldig nøkkel stopper oppstarten med en tydelig norsk melding, ikke en stack trace. Felt som ikke kan dekrypteres, gir `500` uten krasj | NFR-1, NFR-2 |
| Tilgang | Middleware `krevInnlogging` på alle beskyttede ruter. `bruker_id` i hver SQL-spørring. 404 for andres analyser (AD-8) | FR-10, NFR-7 |
| Kryptering | AD-6: AES-256-GCM per felt med AAD. Nøkkel fra `.env` eller `data/encryption.key` | NFR-1, NFR-2 |
| Sletting | AD-15: `secure_delete` og `ON DELETE CASCADE` | NFR-4, FR-11, FR-38, FR-39 |
| Filgrenser | multer: 5 MB og 1 fil. Filtype ut fra innholdet. `express.json` med grense på 100 kB. Annonsen 100–10 000 tegn. CV kuttes etter 15 000 tegn | FR-13–FR-18 |
| PDF | `pdfjs-dist` med `isEvalSupported: false`. Teksten hentes ut i minnet, og filen kastes etterpå | FR-12, FR-16 |
| Prompt injection | Data i tagger, sluttagger fjernet fra input, ingen verktøy, sitatsjekk og score i kode | NFR-10 |
| Logger | AD-12: hviteliste, aldri body, aldri CV-tekst eller sitater | NFR-3 |
| Demomodus | Claude-klienten lages ikke. Ingen eksterne kall, heller ikke skrifter eller CDN (UX-7) | NFR-9 |
| Nettverk | Port bundet til 127.0.0.1 (AD-13). Ingen HTTPS lokalt | — |
| Hemmeligheter | `.env` og `data/` i `.gitignore` (finnes). `.env.example` uten verdier | NFR-2 |
| HTTP-hoder | `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin` og en streng `Content-Security-Policy` (`default-src 'self'`), satt i `lib/app.js` uten ekstra pakke | — |

## Testing

**node:test** (`npm test`, uten nøkkel og nett, NFR-17). Testene bygger appen med `createApp()` med en database i minnet (`:memory:`) og en mock- eller stub-klient, starter den på en tilfeldig port og bruker Nodes innebygde `fetch`.

| Område | Hva som testes | FR/NFR |
|---|---|---|
| Enhet | `score.js` (69, 69, 63, 63, 38 % for fasitene), `quotes.js` (normalisering og nedjustering), `testset.js` (sett 1–5 som TXT og PDF blir kjent igjen. Sett 1 med annet navn, én linje fjernet, ett ord lagt til eller ett tall endret blir det ikke. CV fra sett 2 med annonse fra sett 1 blir det ikke), `crypto.js` (rundtur, feil AAD feiler), `schema.js`, `validate.js` (grenseverdier), `utkast.js` (rekkefølge, ingen ny tekst) | FR-3, FR-17, FR-25, FR-26, FR-34 |
| CV som ikke er et testsett | `test/fixtures/ikke-testsett-cv.txt` (oppdiktet, ligner sett 1) gir eksempelsvaret med `eksempelsvar: true` og aldri et fasit-svar | FR-3, FR-4 |
| Mock mot fasit | Hver `mock-svar/sett-N.json` har samme krav og statuser som tabellen i `testdata/sett-N-*/fasit.md` | FR-3 |
| KI-modulen | Stub som svarer feil to ganger (to kall og `ki_ugyldig_svar`), stub som kaster feil eller er for treg (falske tidtakere i `node:test`), og at ingen mock vises ved feil | FR-28, FR-29, NFR-13 |
| CV-tekst | `cv.txt` og `cv.pdf` i sett 1–5 gir alle ordene. En bilde-PDF (`test/fixtures/bilde.pdf`) og en skadet PDF (`test/fixtures/skadet.pdf`) gir `pdf_uten_tekst`. Filnavn med æøå og TXT med æøå virker, og en Latin-1-fil blir avvist (FR-13) | FR-12, FR-13, FR-16 |
| API | Registrering, innlogging, utlogging, `401` uten sesjon, `404` for andres analyse, alle avvisningene i FR-13 til FR-17 uten KI-kall (spion på klienten), sletting uten rader igjen, seeding fra tom database | FR-5–FR-11, FR-13–FR-20, FR-36–FR-39, NFR-4, NFR-7 |
| Logger | Fang loggen under en analyse og sjekk at ingen linje fra CV-en finnes der | NFR-3 |

**Playwright** (`npm run test:e2e`). Starter `node server.js` med midlertidig `DATA_DIR`, uten nøkkel (demomodus). Én konfigurasjon kjører med `KI_KLIENT=stub` og en falsk nøkkel for å teste Claude-modus uten nett. Denne variabelen godtas bare når `NODE_ENV=test`.

| Område | Hva som testes | FR/NFR |
|---|---|---|
| Kjerneflyt | Innlogging med testbruker → «Prøv med eksempel» → resultat med 69 % → filter → avhuking → «Kopier utkast» | FR-21, FR-34, FR-35, UJ-2 |
| Modus | Banner på alle seks sider i demomodus og ikke i Claude-modus. Riktig tekst om Anthropic i begge | FR-2, FR-40 |
| Skjema | Annonsen og tonen står igjen etter avvist fil. Ventetekst med treg stub | FR-19, FR-22, FR-30 |
| Konto | Registrering ender på «Ny analyse». «Tilbake» etter utlogging gir ingen tilgang. Avbrutt dialog sletter ingenting | FR-7, FR-9, FR-11, FR-38, FR-39 |
| Personvern | Alle punktene i FR-41 finnes | FR-41 |
| Tilgjengelighet | `@axe-core/playwright` på alle sider og tilstander uten brudd. Hele flyten med bare tastatur. Visning på 360 px | FR-42, NFR-21, NFR-22 |

**CI** (`.github/workflows/test.yml`): Node 22, `npm ci`, `npm test`, `npx playwright install --with-deps chromium` og `npm run test:e2e`, på hver push. Ingen hemmeligheter.

**Evaluering** (FR-31): `scripts/evaluer.js` kaller `analyze()` direkte med Claude-klienten, tre ganger per sett, og skriver `docs/evaluering.md`. Det er ikke en del av `npm test`.

## Contract index

| Contract | Status | Owning epic | Canonical path |
|---|---|---|---|
| KI-svarets JSON-skjema | Utkast her, låses i E04 | E04 | `lib/ai/schema.js` |
| Analyse-JSON i API-et | Utkast her | E04 (brukes av E05, E06) | [API](#api) → senere `lib/analyses.js` |
| Feilformat og feilkoder | Låst her | E02 (brukes av alle) | [Consistency conventions](#consistency-conventions), `lib/messages.js` |
| Meldingstekster M1–M19, D1–D3 | Låst i UX | E02–E06 | [EXPERIENCE.md#meldingstekster](../ux-system-cv-assistent/EXPERIENCE.md#meldingstekster) |
| Mock-svar per testsett | Skal lages | E01 | `mock-svar/sett-N.json`, sjekket mot `testdata/sett-N-*/fasit.md` |
| Systemprompt | Skal lages | E04 | `prompts/gap-analyse.md` |

## Capability map

| Epic | Kapabilitet | Moduler og filer | AD-er |
|---|---|---|---|
| E01 Grunnmur | CAP-1 | `server.js`, `lib/app.js`, `config.js`, `db.js`, `analyze.js` (skjelett), `ai/mock-client.js`, `testset.js`, `pages.js`, `log.js`, `mock-svar/`, Docker, CI | AD-1, AD-2, AD-4, AD-5, AD-9, AD-12, AD-13 |
| E02 Innlogging og kryptert lagring | CAP-2, CAP-3 | `users.js`, `sessions.js`, `crypto.js`, `analyses.js` (lagre og hente), `seed.js` (FR-5), `routes/auth.js`, `routes/konto.js`, `logg-inn.html`, `registrer.html` | AD-6, AD-7, AD-15 |
| E03 CV og annonse | CAP-4 | `cv-text.js`, `validate.js`, `routes/analyser.js` (POST), `ny-analyse.html` | AD-11 |
| E04 Gap-analyse | CAP-5, CAP-10 | `analyze.js`, `ai/claude-client.js`, `ai/schema.js`, `ai/prompt.js`, `prompts/`, `quotes.js`, `score.js`, `scripts/evaluer.js` | AD-3, AD-8, AD-10, AD-14 |
| E05 Søknadsbrev og forslag | CAP-6 | Brevforslag i `analyze.js`, `analyse.html`, `public/js/felles/utkast.js` | AD-3 |
| E06 Analysehistorikk og personvern | CAP-7, CAP-8 | `routes/analyser.js` (GET, DELETE), `historikk.html`, `personvern.html` | AD-8, AD-15 |
| E07 Design og universell utforming | CAP-9 | `public/css/`, axe-testene i `test/e2e/` | AD-9 |

## FR traceability

Alle 42 FR-er i PRD-en har et sted i arkitekturen.

| FR | Hvor | Test |
|---|---|---|
| FR-1 Demomodus uten nøkkel | `config.js` (AD-4) | node:test |
| FR-2 Demobanner | `pages.js` (AD-9) | Playwright |
| FR-3 Mock-svar for testsett | `testset.js` (AD-5), `mock-client.js`, `mock-svar/` | node:test |
| FR-4 Eksempelsvar | `mock-client.js`, `mock-svar/eksempel.json`, `eksempelsvar`-kolonnen | node:test, Playwright |
| FR-5 Testbruker og eksempelanalyse | `seed.js` | node:test |
| FR-6 Registrering | `routes/auth.js`, `users.js` | node:test |
| FR-7 Innlogget etter registrering | `routes/auth.js`, `registrer.html` | Playwright |
| FR-8 Innlogging | `routes/auth.js`, `sessions.js` | node:test |
| FR-9 Utlogging | `routes/auth.js`, `sessions.js` | Playwright |
| FR-10 Krever innlogging | `krevInnlogging`, `pages.js` | node:test |
| FR-11 Slette konto | `routes/konto.js`, AD-15 | node:test, Playwright |
| FR-12 Opplasting av CV | `cv-text.js` (AD-11) | node:test |
| FR-13 Feil filformat | `cv-text.js`, `validate.js` | node:test |
| FR-14 Tom fil | `validate.js` | node:test |
| FR-15 For stor fil | multer-grensen (AD-11) | node:test |
| FR-16 PDF uten tekst | `cv-text.js` | node:test |
| FR-17 Lengde på annonsen | `validate.js` | node:test |
| FR-18 Lang CV | `validate.js`, `cv_avkortet` | node:test |
| FR-19 Input står igjen | `ny-analyse.html` + js | Playwright |
| FR-20 Ingen KI-kall ved ugyldig input | `routes/analyser.js` (validering før `analyze()`) | node:test |
| FR-21 Prøv med eksempel | `GET /api/eksempel`, `eksempel=sett-1` | Playwright |
| FR-22 Tone | `validate.js`, `ai/prompt.js` | node:test, Playwright |
| FR-23 Krav med vurdering | `ai/schema.js` | node:test |
| FR-24 Sitat eller ingen dekning | `ai/schema.js`, `analyse.html` | node:test |
| FR-25 Sitatsjekk | `quotes.js` (AD-3) | node:test |
| FR-26 Match-score | `score.js` (AD-3) | node:test |
| FR-27 Stillingstittel | `analyze.js` | node:test |
| FR-28 Feil struktur fra KI-en | `analyze.js` (AD-14) | node:test |
| FR-29 KI-feil og tidsavbrudd | `claude-client.js`, `analyze.js` (AD-14) | node:test |
| FR-30 Venting | `ny-analyse.html` + js | Playwright |
| FR-31 Evalueringsskript | `scripts/evaluer.js`, `docs/evaluering.md` | Manuelt med nøkkel |
| FR-32 Formuleringsforslag og neste steg | `ai/schema.js` (`forslag`), `analyse.html` | node:test |
| FR-33 Brevforslag | `analyze.js` (rydding), `ai/schema.js` | node:test |
| FR-34 Utkast av valgte forslag | `public/js/felles/utkast.js` | node:test, Playwright |
| FR-35 Kopier utkastet | `analyse.html` + js | Playwright |
| FR-36 Analysehistorikk | `GET /api/analyser`, `historikk.html` | node:test |
| FR-37 Åpne analyse | `GET /api/analyser/:id` (ingen KI-kall) | node:test |
| FR-38 Slette én analyse | `DELETE /api/analyser/:id`, AD-15 | node:test, Playwright |
| FR-39 Slette alle analyser | `DELETE /api/analyser`, AD-15 | node:test, Playwright |
| FR-40 Tekst om Anthropic | `pages.js` (AD-9) | Playwright |
| FR-41 Personvernside | `personvern.html` | Playwright |
| FR-42 Bare tastatur | Alle sider, `test/e2e/` | Playwright og manuelt |

## Deviations between PRD, UX and architecture

| # | Avvik | Mellom | Løsning |
|---|---|---|---|
| D1 | **Eksempelsvaret og NFR-12.** Eksempelsvaret (FR-4) har sitater fra Saras CV, ikke fra CV-en som ble lastet opp, og ville feilet sitatsjekken | PRD (FR-4 mot NFR-12) | **Løst 2026-12-10 (OQ-A):** PRD 1.6 unntar eksempelsvaret fra sitatsjekken. Det er alltid merket (M11) |
| D2 | **Bestillingens mappeliste** har ikke `prompts/`, `mock-svar/`, `scripts/` og `docs/` | Bestilling og PRD | Lagt til. PRD-en krever promptfiler (NFR-18), mock-svar (FR-3), evalueringsskript (FR-31) og `docs/evaluering.md` |
| D3 | **Stiene i UX** var merket `[ASSUMPTION]` (UQ-1) | UX og arkitektur | Stiene er beholdt slik UX foreslo. UQ-1 kan lukkes |
| D4 | **Testbruker:** decisions.md sier «brukernavn og passord», PRD og UX sier e-post | decisions.md og PRD | Arkitekturen bruker e-post, som PRD-en. Ingen endring trengs i decisions.md for å bygge |
| D5 | **`@axe-core/playwright`** er godkjent i PRD-en (NFR-21), men mangler i pakkelista i decisions.md (OQ-4) | PRD og decisions.md | **Løst 2026-12-10:** står i pakkelista i decisions.md |
| D6 | **To nye pakker:** `multer` og `pdfjs-dist` var åpne i decisions.md | decisions.md og arkitektur | **Løst 2026-12-10 (OQ-B):** gruppa sa ja. `multer` 2.5.0 i stedet for 2.0.x, fordi 2.0.x er sårbar. Står i pakkelista i decisions.md |
| D7 | **Statuskode ved registrering:** FR-6 vil ikke avsløre at e-posten finnes, men en egen statuskode (409) ville gjort det | PRD og API | Alle avvisninger ved registrering gir 400. Den kjente begrensningen i UX-8 gjelder fortsatt |
| D8 | **Tillegg som ikke står i PRD-en:** Origin-sjekk (AD-7), `secure_delete` (AD-15), HTTP-sikkerhetshoder og tilfeldige analyse-id-er (AD-8) | PRD og arkitektur | Små tillegg uten nye pakker. De gjør NFR-4, NFR-6 og NFR-7 sikrere. Ingen PRD-endring trengs |
| D9 | **Godkjenning:** PRD, UX-spesifikasjonen og UX-beslutningene har `status: draft` og mangler Davids godkjenning (OQ-7, UQ-4) | Prosess | **Løst 2026-12-10:** David har godkjent PRD, UX og arkitektur. Alle har `status: final` |
| D10 | **Filen i skjemaet:** FR-19 sier at «valgene i skjemaet» står igjen, men nettleseren kan ikke beholde en valgt fil etter innsending | PRD og UX | UX løser det: annonsen og tonen står igjen, og CV-filen må velges på nytt. Arkitekturen følger UX |

## Explicitly deferred decisions

| Beslutning | Eier | Når den tas |
|---|---|---|
| Innhold i `mock-svar/eksempel.json` (OQ-6). Tonene er avgjort i PRD 1.8: bare `sett-1.json` har alle tre, de andre har bare nøytral | E01 | Før E01 er ferdig |
| Endelig ordlyd i systemprompten og JSON-skjemaet | E04 | Under E04, målt mot sett 1–4 |
| Effort (`low` eller `medium`) og om Sonnet 5.5 trengs | E04 | Etter første evaluering (OKR-1 til OKR-4) |
| Hvordan evalueringsskriptet parer KI-ens krav med fasitens krav | E04 | Under E04 |
| Utseendet på sidene i detalj | E07 | Følger DESIGN.md |

## Open questions

Alle spørsmålene fra første utkast er avgjort 2026-12-10 av Mahad Jama og David Chen:

| ID | Spørsmål | Svar |
|---|---|---|
| OQ-A | Eksempelsvaret og sitatsjekken (D1) | Eksempelsvaret hopper over sitatsjekken og merkes (M11). PRD 1.6 er oppdatert |
| OQ-B | Nye pakker for opplasting og PDF | Ja til `multer` og `pdfjs-dist`. Versjonene er sjekket med `npm view` og `npm audit`. `multer` 2.5.0, fordi 2.0.x er sårbar |
| OQ-C | Godkjenning av arkitekturen | Ja, med en «Godkjent av»-tabell som i decisions.md |

## Endringslogg

| Dato | Versjon | Endring |
|---|---|---|
| 2026-12-10 | 1.0.0 | Første utkast |
| 2026-12-10 | 1.1.0 | Svar fra gruppa på OQ-A til OQ-C. AD-5 er strengere: tegnavtrykk i stedet for Jaccard ≥ 0,9. AD-13: appen lytter på `0.0.0.0` i containeren, og porten er prøvd. AD-11: `multer` 2.5.0 og `npm audit`. Unntak for eksempelsvaret i AD-3 |
| 2026-12-10 | 1.1.2 | Utsatte beslutninger: tone-delen av OQ-6 er avgjort i PRD 1.8 |
| 2026-12-10 | 1.2.0 | Krav fra vår steg-for-steg-guide, steg 13–20 (PRD 1.10). Endret: AD-10 (`docs/ki-prompt.md` og KI-kode bare i `lib/`), AD-6 (ugyldig nøkkel stopper oppstarten med en tydelig melding, og et felt som ikke kan dekrypteres gir ikke krasj), AD-7 (utløpte sesjoner slettes automatisk og innloggingssperre for FR-8 i stedet for «ikke i v1»), AD-11 (skadet PDF og filnavn med æøå), API-tabellen (`429`), mappelista (`docs/ki-prompt.md`, `docs/tilgjengelighet.md`, `docs/skjermbilder/`) og testtabellen |
| 2026-12-10 | 1.2.1 | AD-12: unntak for linjen om feil ved dekryptering (analyse-id og feltnavn), så AD-12 og AD-6 sier det samme. Godkjent av Mahad i story 2-2 |
| 2026-12-11 | 1.2.2 | API-tabellen: `POST /api/analyser` har også `400 ugyldig_tone` og `400 ugyldig_foresporsel` fra story 3-3 og fra multer, og M4 når annonsen er over multers grense. Funnet i code review E03 (R7) |
| 2026-12-11 | 1.2.3 | AD-11 rettet etter koden: feil fra en skadet PDF logges ikke, og filnavnet vises, lagres og logges ikke, fordi det kan inneholde brukerens navn (NFR-3). Avgjort av Mahad i code review E03 (A2) |
| 2026-12-10 | 1.1.1 | Capability map: `seed.js` og `analyses.js` (lagre og hente) ligger i E02, fordi FR-5 er flyttet dit i PRD 1.7 og E03 lagrer analyser før E04 |
| 2026-12-11 | 1.2.4 | AD-14: fristen på 60 s gjelder hele analysen, også det nye forsøket i FR-28, slik FR-29 sier. Avgjort av David (A1, code review E04) |
| 2026-12-11 | 1.2.5 | AD-12: KI-feil logges også med årsaken til M8 og tokens, uten innhold. Funnet i code review E04 (R2, R3), godkjent av David |
| 2026-12-11 | 1.2.6 | AD-3: et brevforslag som bygger på minst ett krav som mangler, fjernes (før: bare når alle kravene manglet), og kravnumrene blir unike og sortert. PRD 1.11.0 (FR-33). Avgjort av Mahad i code review E05 (A3, R4) |
| 2026-12-12 | 1.3.0 | Sikkerhetsgjennomgangen (S1 og S2), PRD 1.12.0: AD-7 krever lokalt vertsnavn for POST og DELETE, og oppstartslinjen viser `localhost`. AD-11: høyst 50 sider, med kjent begrensning per side. Avgjort av Mahad |

## Godkjent av

| Navn | Dato |
|---|---|
| Mahad Jama | 2026-12-10 |
| David Chen | 2026-12-10 |

Godkjent av begge 2026-12-10. Status er `final`.
