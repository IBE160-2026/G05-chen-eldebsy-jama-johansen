---
title: "UX-spesifikasjon: AI CV- og søknadsassistent (v1)"
template: ux-system
label: "System UX Design"
version: 1.0.0
category: ux-product
companions: [DESIGN.md, EXPERIENCE.md]
status: final
created: "2026-12-09"
updated: "2026-12-10"
view: offer
mode: freeform
sources:
  - ../prd-cv-assistent/prd-cv-assistent.md
  - ../decisions.md
  - ../../../testdata/sett-1-utvikler/fasit.md
---

# UX-spesifikasjon: AI CV- og søknadsassistent (v1)

## Table of Contents

- [Design brief and foundation](#design-brief-and-foundation): form, UI-system, tilgjengelighet, valgt konsept
- [Visual identity and tokens](#visual-identity-and-tokens): palett P1, systemskrift, avstander, former
- [Information architecture](#information-architecture): seks sider, toppmeny, brytepunkt
- [Component and state patterns](#component-and-state-patterns): kravkort, filter, KI-merking, brevforslag, tilstander
- [Interaction and accessibility](#interaction-and-accessibility): tastatur, WCAG 2.1 AA, tone og tekster
- [Key system flows](#key-system-flows): UJ-1 til UJ-5 med navngitte personer
- [Artifacts and handoffs](#artifacts-and-handoffs): wireframes, fargeskisse og klikkbar mockup
- [Open questions](#open-questions): tekster og navn som ikke er godkjent

## Design brief and foundation

**Kontrakter:** [DESIGN.md](DESIGN.md) (farger, typografi, komponenter) og [EXPERIENCE.md](EXPERIENCE.md) (struktur, tilstander, tilgjengelighet, flyter). De to filene gjelder foran wireframes og dette dokumentet hvis noe er motstridende.

**Grunnlag:** [PRD v1](../prd-cv-assistent/prd-cv-assistent.md) (brukerreisene UJ-1 til UJ-5 og FR-1 til FR-42), [tekniske beslutninger](../decisions.md) og [UX-beslutninger](decisions.md).

- **Form:** responsiv webapp. Desktop er 1280 px, og mobil går ned til 360 px (NFR-22).
- **UI-system:** ingen. Vi bygger et nytt, lite system i ren CSS, uten rammeverk og uten byggesteg (decisions.md, punkt 1). Det finnes ingen merkevare å arve.
- **Tilgjengelighet:** WCAG 2.1 AA er et krav (NFR-21), og hele kjerneflyten skal kunne gjøres med bare tastatur (FR-42).
- **Konsept:** A «Rapporten», med filterknappene fra C og lenken «Hopp til brevutkast» (UX-1 til UX-3).
- **Språk:** norsk bokmål i alt grensesnitt (NFR-14).

## Visual identity and tokens

Alt står i [DESIGN.md](DESIGN.md). Kort fortalt:

- **Farger:** palett P1 «Blekk og papir» ([UX-6](decisions.md#ux-6--farger-p1-blekk-og-papir)). Hvit bakgrunn, tekst i `#1D232A` og marineblå `#1F4E79` som eneste aksentfarge. Statusfargene er grønn, rav og rød, og lilla betyr bare KI. Demobanneret er gult. All tekst har målt kontrast på minst 5,5 : 1.
- **Typografi:** systemskrift ([UX-7](decisions.md#ux-7--typografi-systemskrift)). Brødtekst 16 px med linjeavstand 1,5, og ingen tekst under 14 px. Sitater står i kursiv.
- **Avstander og former:** 4 px-skala og én kolonne på maks 720 px. Hjørner på 4, 6 og 8 px, og helt runde merker for status og filter. Ingen skygger, bortsett fra på dialogen.
- **Bare lys modus** i v1.

Fargevalget ble gjort i skissen [.working/farger.html](.working/farger.html).

## Information architecture

Seks sider: Logg inn, Opprett konto, Ny analyse, Resultat, Analysehistorikk og Personvern. Toppmenyen blir «☰ Meny» under 600 px. Etter innlogging kommer brukeren til «Ny analyse», og etter analysen til resultatet. En annen brukers analyse gir «Fant ikke analysen». Detaljer: [EXPERIENCE.md#information-architecture](EXPERIENCE.md#information-architecture).

Hver brukerreise i PRD-en har en side: UJ-1 (Logg inn, Opprett konto, Ny analyse), UJ-2 (alle sider i demomodus), UJ-3 (Ny analyse, Resultat), UJ-4 (Ny analyse) og UJ-5 (Analysehistorikk, Personvern).

## Component and state patterns

- **Komponenter:** utseendet står i [DESIGN.md#components](DESIGN.md#components), og oppførselen i [EXPERIENCE.md#component-patterns](EXPERIENCE.md#component-patterns).
- **Resultatsiden** leses ovenfra og ned:
  1. Tittel og lenken «Hopp til brevutkast».
  2. Scoren.
  3. Filterknappene og kravkortene i annonsens rekkefølge.
  4. Brevforslagene med avkrysning.
  5. Utkastet med «Kopier utkast».
- **KI-merking:** all tekst fra KI-en står i en lilla boks med overskriften «Forslag fra KI». Lista med brevforslag har én felles merking over seg.
- **Tilstander:** demomodus, eksempelsvar, laster, feil i input, KI-feil, tidsavbrudd, lang CV, tom historikk, ingen treff i filteret, ingen forslag valgt, ikke funnet, utløpt sesjon og etter sletting. Se [EXPERIENCE.md#state-patterns](EXPERIENCE.md#state-patterns).

## Interaction and accessibility

- **Krav:** WCAG 2.1 AA (NFR-21), bare tastatur gjennom hele kjerneflyten (FR-42) og 360 px (NFR-22). Det sjekkes med axe i Playwright og manuelt med tastatur, skjermleser og Lighthouse.
- **Grunnregler:**
  - Lenken «Hopp til hovedinnhold» og én `h1` per side.
  - Synlige etiketter, og feil koblet til feltet med `aria-describedby`.
  - Statusregioner for venting, filter, kopiering og sletting.
  - `<dialog>` med fokus på «Avbryt».
  - Status vises med ikon og ord, ikke bare farge.
  - Fokusring på 3 px og klikkflater på minst 44 px.
  - Ingen animasjon med `prefers-reduced-motion`.
- **Tone:** vi skriver «du», og meldingene sier hva som skjedde og hva brukeren kan gjøre ([UX-8](decisions.md#ux-8--meldingstekster-og-tone)). Alle tekster står i [EXPERIENCE.md#meldingstekster](EXPERIENCE.md#meldingstekster).
- Detaljer: [EXPERIENCE.md#interaction-primitives](EXPERIENCE.md#interaction-primitives) og [EXPERIENCE.md#accessibility-floor](EXPERIENCE.md#accessibility-floor).

## Key system flows

Fem flyter med navngitte personer, én per brukerreise i PRD-en. Hver flyt har feilveier. Se [EXPERIENCE.md#key-flows](EXPERIENCE.md#key-flows).

| Flyt | Person | PRD | Høydepunkt |
|---|---|---|---|
| 1 | Amina, ny bruker | UJ-1 | Kommer rett til «Ny analyse» og ser hvor teksten går |
| 2 | Sensor i demomodus | UJ-2 | «Prøv med eksempel» → 8 krav, filter, utkast kopiert |
| 3 | Jonas, økonomistudent | UJ-3 | Utkastet bygger seg opp mens han huker av |
| 4 | Emil, feil fil | UJ-4 | Forståelige meldinger, og annonsen står igjen |
| 5 | Ingrid, sletter alt | UJ-5 | Bekreftelse før hver sletting, og så logget ut |

## Artifacts and handoffs

| Fil | Hva | Status |
|---|---|---|
| [wireframes/konsept-a-rapporten.svg](wireframes/konsept-a-rapporten.svg) | Lo-fi wireframes, konsept A | **Valgt** (UX-1). Filteret og «Hopp til brevutkast» er lagt til i mockupen |
| [wireframes/konsept-b-arbeidsbenken.svg](wireframes/konsept-b-arbeidsbenken.svg) | Lo-fi wireframes, konsept B | Forkastet, men tatt vare på |
| [wireframes/konsept-c-veiviseren.svg](wireframes/konsept-c-veiviseren.svg) | Lo-fi wireframes, konsept C | Forkastet. Filteret er hentet inn (UX-2) |
| [.working/farger.html](.working/farger.html) | Tre fargeforslag med målt kontrast | P1 valgt (UX-6) |
| [mockups/kjerneflyt.html](mockups/kjerneflyt.html) | Klikkbar mockup av alle seks sidene, med tilstander, modus og bredde (1280 / 360 px) | Referanse for bygging |

Mockupen åpnes i Chrome eller Edge. Verktøylinja øverst bytter side, tilstand, modus og bredde. En bestemt visning kan også åpnes med adressen, for eksempel `kjerneflyt.html?screen=result&state=example&width=360`.

[DESIGN.md](DESIGN.md) og [EXPERIENCE.md](EXPERIENCE.md) gjelder foran wireframes og mockup hvis noe er motstridende. Ingen eksterne designverktøy er brukt.

## Open questions

| ID | Spørsmål | Eier | Når |
|---|---|---|---|
| **UQ-1 — Stier** | Stiene i [EXPERIENCE.md#information-architecture](EXPERIENCE.md#information-architecture) (`/ny-analyse`, `/analyse/{id}` osv.) er forslag. Arkitekturen kan endre dem, og da oppdateres EXPERIENCE.md | Arkitekturen | Før E02 |
| **UQ-2 — Eksempelsvaret** | Hva det faste eksempelsvaret i demomodus inneholder (OQ-6 i PRD-en). UX bestemmer bare merkingen (M11) | E01 | 12. desember |
| **UQ-4 — Godkjenning** | UX-spesifikasjonen godkjennes av gruppa på samme måte som PRD-en (Mahad og David). Til da står `status: draft` på dette dokumentet, DESIGN.md og EXPERIENCE.md | Gruppa | Gjort 2026-12-10: Mahad og David |
| **UQ-3 — OQ-2 i PRD-en** | UX-5 avgjør OQ-2. Raden i PRD-en kan få «Avgjort i UX-5» når gruppa godkjenner PRD-en | Mahad | Når PRD-en godkjennes |

**Kjent begrensning:** meldingen fra FR-6 kan ikke helt skjule om en e-post er registrert ([UX-8](decisions.md#ux-8--meldingstekster-og-tone)).

**Avgjort i UX:** OQ-2 i PRD-en («Prøv med eksempel» fyller inn sett 1, [UX-5](decisions.md#ux-5--prøv-med-eksempel-fyller-inn-sett-1-avgjør-oq-2-i-prd-en)), og den nøyaktige teksten for FR-14 og FR-15 (M1 og M2).
