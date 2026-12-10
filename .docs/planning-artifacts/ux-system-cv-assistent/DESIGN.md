---
name: CV-assistenten
description: Rolig, lesbar webapp der studenten ser hvordan CV-en svarer på en stillingsannonse, og hvorfor. Én kolonne, systemskrift, én aksentfarge.
status: final
updated: 2026-12-10
sources:
  - ../prd-cv-assistent/prd-cv-assistent.md
  - decisions.md
colors:
  # Rå farger (palett P1 «Blekk og papir», UX-6)
  white: '#FFFFFF'
  grey-50: '#F4F5F6'
  grey-300: '#C4C9CF'
  grey-500: '#6B737C'
  grey-700: '#555D66'
  ink-900: '#1D232A'
  navy-700: '#1F4E79'
  navy-800: '#173B5C'
  green-700: '#1B6E3A'
  green-50: '#E7F4EC'
  amber-700: '#8A4B00'
  amber-50: '#FFF3DF'
  red-700: '#A4262C'
  red-50: '#FDEEEE'
  violet-700: '#4A3AA8'
  violet-50: '#F1EFFB'
  yellow-100: '#FFF1C2'
  yellow-600: '#C9A227'
  brown-900: '#3D2F00'
  # Semantiske roller
  bg: '#FFFFFF'
  surface: '#FFFFFF'
  surface-subtle: '#F4F5F6'
  ink: '#1D232A'
  ink-muted: '#555D66'
  border-decor: '#C4C9CF'
  border-field: '#6B737C'
  primary: '#1F4E79'
  primary-hover: '#173B5C'
  on-primary: '#FFFFFF'
  link: '#1F4E79'
  focus: '#1F4E79'
  status-ok: '#1B6E3A'
  status-ok-bg: '#E7F4EC'
  status-part: '#8A4B00'
  status-part-bg: '#FFF3DF'
  status-miss: '#A4262C'
  status-miss-bg: '#FDEEEE'
  danger: '#A4262C'
  danger-bg: '#FDEEEE'
  ai: '#4A3AA8'
  ai-bg: '#F1EFFB'
  demo-bg: '#FFF1C2'
  demo-ink: '#3D2F00'
  demo-line: '#C9A227'
typography:
  font-stack:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
  h1:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.25
  h1-mobile:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
  h2:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.3
  h3:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.5
  quote:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  meta:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.4
  pill:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
  score:
    fontFamily: '{typography.font-stack.fontFamily}'
    fontSize: 44px
    fontWeight: 800
    lineHeight: 1
rounded:
  sm: 4px
  md: 6px
  lg: 8px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '6': 24px
  '8': 32px
  '12': 48px
  content-max: 720px
  gutter-mobile: 16px
  gutter-desktop: 32px
  touch-min: 44px
components:
  banner-demo:
    background: '{colors.demo-bg}'
    color: '{colors.demo-ink}'
    borderColor: '{colors.demo-line}'
    typography: '{typography.body-strong}'
    padding: '{spacing.2} {spacing.4}'
  nav:
    background: '{colors.surface}'
    color: '{colors.link}'
    borderColor: '{colors.border-decor}'
    height: 56px
  button-primary:
    background: '{colors.primary}'
    backgroundHover: '{colors.primary-hover}'
    color: '{colors.on-primary}'
    rounded: '{rounded.md}'
    minHeight: '{spacing.touch-min}'
    padding: '{spacing.3} {spacing.6}'
    typography: '{typography.body-strong}'
  button-secondary:
    background: '{colors.surface}'
    color: '{colors.primary}'
    borderColor: '{colors.primary}'
    rounded: '{rounded.md}'
    minHeight: '{spacing.touch-min}'
    typography: '{typography.body-strong}'
  button-danger:
    background: '{colors.danger}'
    color: '{colors.on-primary}'
    rounded: '{rounded.md}'
    minHeight: '{spacing.touch-min}'
    typography: '{typography.body-strong}'
  field:
    background: '{colors.surface}'
    color: '{colors.ink}'
    borderColor: '{colors.border-field}'
    borderColorError: '{colors.danger}'
    rounded: '{rounded.sm}'
    minHeight: '{spacing.touch-min}'
    typography: '{typography.body}'
  focus-ring:
    color: '{colors.focus}'
    width: 3px
    offset: 2px
  status-ok:
    color: '{colors.status-ok}'
    background: '{colors.status-ok-bg}'
    rounded: '{rounded.full}'
    typography: '{typography.pill}'
  status-part:
    color: '{colors.status-part}'
    background: '{colors.status-part-bg}'
    rounded: '{rounded.full}'
    typography: '{typography.pill}'
  status-miss:
    color: '{colors.status-miss}'
    background: '{colors.status-miss-bg}'
    rounded: '{rounded.full}'
    borderStyle: dashed
    typography: '{typography.pill}'
  filter-chip:
    color: '{colors.primary}'
    background: '{colors.surface}'
    colorPressed: '{colors.on-primary}'
    backgroundPressed: '{colors.primary}'
    rounded: '{rounded.full}'
    minHeight: '{spacing.touch-min}'
    typography: '{typography.pill}'
  card:
    background: '{colors.surface}'
    borderColor: '{colors.border-decor}'
    rounded: '{rounded.lg}'
    padding: '{spacing.4}'
  ai-box:
    background: '{colors.ai-bg}'
    stripeColor: '{colors.ai}'
    labelColor: '{colors.ai}'
    color: '{colors.ink}'
    stripeWidth: 4px
    padding: '{spacing.3} {spacing.4}'
  quote:
    color: '{colors.ink}'
    stripeColor: '{colors.ink}'
    stripeWidth: 3px
    typography: '{typography.quote}'
  info-box:
    background: '{colors.surface-subtle}'
    color: '{colors.ink}'
    borderColor: '{colors.border-decor}'
    rounded: '{rounded.md}'
  alert-error:
    background: '{colors.danger-bg}'
    color: '{colors.ink}'
    stripeColor: '{colors.danger}'
    rounded: '{rounded.md}'
  draft:
    background: '{colors.surface-subtle}'
    color: '{colors.ink}'
    borderColor: '{colors.border-field}'
    rounded: '{rounded.md}'
  dialog:
    background: '{colors.surface}'
    borderColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    maxWidth: 480px
---

## Brand & Style

CV-assistenten er et læringsverktøy, ikke en tekstmaskin. Utseendet skal være rolig og profesjonelt, som et ryddig ark: hvit bakgrunn, nesten svart tekst og én aksentfarge (marineblå). Siden leses ovenfra og ned som en rapport (konsept A, [UX-1](decisions.md#ux-1--konsept-a-rapporten)). Ingen gradienter, ingen illustrasjoner og ingen animasjon som pynt. Det eneste fargerike er statusene, KI-merket og demobanneret, og de har en jobb.

## Colors

Palett P1 «Blekk og papir» ([UX-6](decisions.md#ux-6--farger-p1-blekk-og-papir)). Tokens i tre lag: rå farger → semantiske roller → komponenter. CSS-en bruker bare de semantiske rollene, som egendefinerte egenskaper (`--color-primary` osv.).

| Rolle | Hex | Brukes til | Ikke til |
|---|---|---|---|
| `ink` | `#1D232A` | All brødtekst og overskrifter, stripe ved sitater | — |
| `ink-muted` | `#555D66` | Metatekst: dato, ATS-forklaring, «Bygger på krav …» | Viktig innhold eller feilmeldinger |
| `primary` | `#1F4E79` | Hovedknapper, lenker, valgt filter, fokusring | Status eller pynt |
| `status-ok` / `-bg` | `#1B6E3A` / `#E7F4EC` | Statusmerket «Dekket» | Suksessmeldinger generelt |
| `status-part` / `-bg` | `#8A4B00` / `#FFF3DF` | Statusmerket «Delvis» | Advarsler |
| `status-miss` / `-bg` | `#A4262C` / `#FDEEEE` | Statusmerket «Mangler» | — |
| `danger` / `-bg` | `#A4262C` / `#FDEEEE` | Feilmeldinger, «Slett for godt» | Statusen «mangler» er ikke en feil hos brukeren, men deler fargen |
| `ai` / `ai-bg` | `#4A3AA8` / `#F1EFFB` | Merking av KI-generert tekst | Noe annet. Lilla betyr bare «KI» |
| `demo-bg` / `demo-ink` | `#FFF1C2` / `#3D2F00` | Demobanneret | Noe annet |
| `border-field` | `#6B737C` | Kanter på skjemafelt og avkrysningsbokser (4,8 : 1) | — |
| `border-decor` | `#C4C9CF` | Kanter på kort og skillelinjer (bare pynt) | Skjemafelt, fordi kontrasten er under 3 : 1 |

**Kontrast (målt):** tekst på bakgrunn 15,8 : 1 · dempet tekst 6,7 : 1 · knappetekst 8,7 : 1 · dekket 5,6 : 1 · delvis 6,2 : 1 · mangler 6,5 : 1 · KI-merke 7,5 : 1 · banner 11,6 : 1 · `danger`-knapp 7,3 : 1 · skjemakant 4,8 : 1 · fokusring 8,7 : 1. Alle tall er over kravene i WCAG 2.1 AA (4,5 : 1 for tekst, 3 : 1 for kanter og ikoner).

**Farge er aldri alene:** status har alltid ikon og ord (✓ Dekket, ◐ Delvis, ✕ Mangler), og «Mangler» har stiplet kant. KI-tekst har alltid overskriften «Forslag fra KI». Lys modus bare i v1.

## Typography

Systemskrift ([UX-7](decisions.md#ux-7--typografi-systemskrift)): ingen skriftfiler og ingen nettkall (NFR-9).

| Rolle | Størrelse / vekt / linje | Brukes til |
|---|---|---|
| `h1` | 28 px / 700 / 1,25 (24 px under 600 px) | Én per side: sidetittel eller stillingstittel |
| `h2` | 22 px / 700 / 1,3 | Seksjoner: «Krav i annonsen», «Forslag til søknadsbrevet», «Utkast» |
| `h3` | 18 px / 600 / 1,35 | Kravtittel i kravkortet, overskrifter på personvernsiden |
| `body` | 16 px / 400 / 1,5 | All løpende tekst, skjemafelt |
| `label` | 16 px / 600 / 1,4 | Feltetiketter |
| `meta` | 14 px / 400 / 1,45 | Dato, ATS-forklaring, hjelpetekst. Minste tekst i appen |
| `pill` | 14 px / 700 | Statusmerker og filterknapper |
| `score` | 44 px / 800 / 1 | Match-scoren |
| `quote` | 16 px kursiv | Sitater fra CV-en, alltid i «» |

Størrelser settes i `rem` (1 rem = 16 px), så tekst kan forstørres til 200 % (WCAG 1.4.4). Ingen tekst med bare store bokstaver, og ingen tekst under 14 px.

## Layout & Spacing

- 4 px-skala: 4, 8, 12, 16, 24, 32, 48.
- Innholdet står i én kolonne på maks **720 px**, midtstilt. Toppmenyen går over hele bredden.
- Marg: 16 px under 600 px, 32 px fra 600 px.
- Brytepunkter: under 600 px (mobil: menyknapp, tabeller blir blokker), og fra 600 px (toppmeny med lenker). Mer trengs ikke med én kolonne.
- Ingen vannrett rulling ned til 320 px bredde (WCAG 1.4.10). Kravet for appen er 360 px (NFR-22).
- Klikkflater er minst 44 × 44 px på alle knapper, filterknapper og avkrysningsbokser (med etikett).

## Elevation & Depth

Flatt. Kort skilles med en tynn kant (`border-decor`), ikke skygge. Bare dialogen for bekreftelse har skygge (`0 8px 24px rgba(0,0,0,.2)`) og et mørkt teppe bak (`rgba(29,35,42,.5)`).

## Shapes

4 px på skjemafelt, 6 px på knapper og bokser, 8 px på kort og dialog, helt runde (`full`) på statusmerker og filterknapper. Runde former betyr «merke eller valg», firkantede betyr «innhold».

## Components

- **Demobanner (`banner-demo`):** første synlige element på alle sider i demomodus (FR-2), over toppmenyen, hele bredden. Tekst: «ⓘ Demomodus: appen viser lagrede eksempelsvar. Ingenting sendes til Anthropic.» Kan ikke lukkes. Vises ikke i Claude-modus.
- **Toppmeny (`nav`):** appnavn til venstre, lenkene «Ny analyse», «Analysehistorikk», «Personvern» og «Logg ut» til høyre. Aktiv side er fet og understreket. Under 600 px: knappen «☰ Meny» som åpner lenkene i en liste under menyen.
- **Knapper:** `button-primary` for hovedhandlingen (én per skjerm: «Logg inn», «Analyser», «Kopier utkast»). `button-secondary` for resten. `button-danger` bare for «Slett for godt» og «Slett konto for godt» i bekreftelsesdialogen.
- **Skjemafelt (`field`):** etikett over feltet, hjelpetekst under etiketten, feilmelding under feltet med «⚠» og `danger`-stripe på feltet. Filvalg er en vanlig `<input type="file">` med egen etikett. Dra og slipp er bare et tillegg.
- **Statusmerke (`status-ok`, `status-part`, `status-miss`):** helt rundt merke med ikon og ord. Står øverst til høyre i kravkortet, og under tittelen på mobil.
- **Filterknapper (`filter-chip`):** «Alle (8)», «✕ Mangler (2)», «◐ Delvis (1)», «✓ Dekket (5)». Valgt knapp er fylt med `primary` ([UX-2](decisions.md#ux-2--filterknapper-over-kravene-fra-c)).
- **Kravkort (`card`):** nummer og kravtekst (`h3`), statusmerke, merket «Ønskelig» når det gjelder, ATS-relevans med forklaring (`meta`), sitat (`quote`) eller «Ingen dekning i CV-en», begrunnelse, og til slutt KI-forslaget (`ai-box`) når kravet er delvis eller mangler.
- **KI-boks (`ai-box`):** lilla stripe til venstre, lys lilla bakgrunn, overskriften «Forslag fra KI» i `ai`. Brukes på formuleringsforslag og neste steg. Lista med brevforslag har én felles KI-boks over seg (se EXPERIENCE.md).
- **Brevforslag:** kort med avkrysningsboks til venstre, forslagsteksten og «Bygger på krav 2, 3» i `meta`. Avhuket kort får 2 px kant i `primary`.
- **Utkast (`draft`):** grå boks med teksten fra de avhukede forslagene, og knappen «Kopier utkast» under.
- **Score:** match-scoren i `score`, en stolpe delt i dekket / delvis / mangler, tallene med ikon og ord, og forklaringen «Regnet ut av appen: dekket teller 1, delvis 0,5.»
- **Infoboks (`info-box`):** teksten om hvor CV-en sendes (FR-40), med overskriften «Hvor teksten din går».
- **Feilboks (`alert-error`):** rød stripe til venstre, overskrift og tekst. Brukes for KI-feil og tidsavbrudd øverst i skjemaet.
- **Dialog (`dialog`):** bekreftelse før sletting. Tittel, forklaring, «Avbryt» (sekundær) og «Slett for godt» (`button-danger`).
- **Historikktabell:** kolonnene Dato, Stilling (lenke til analysen), Match og en «Slett»-knapp. Under 600 px blir hver rad en blokk.

## Do's and Don'ts

- **Gjør:** bruk semantiske tokens i CSS, aldri rå hex i komponentene.
- **Gjør:** vis status med ikon og ord og farge, alle tre.
- **Gjør:** merk all KI-generert tekst med `ai-box` eller den felles KI-merkingen over brevforslagene.
- **Gjør:** behold synlig fokusring på alt som kan få fokus (`:focus-visible`, 3 px `focus`).
- **Ikke:** bruk lilla til noe annet enn KI, eller gult til noe annet enn demomodus.
- **Ikke:** last inn skrifter, ikoner eller bilder fra andre nettsteder. Ikoner er Unicode-tegn eller inline SVG.
- **Ikke:** vis tekst under 14 px, eller grå tekst lysere enn `ink-muted`.
- **Ikke:** bruk skygger, gradienter eller animasjon som pynt.
