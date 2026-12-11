# Skjermbilder

Skjermbilder av alle sider og tilstander i appen (story 7-1, guiden steg 19). Hver tilstand er tatt i tre bredder:

- **1280 px:** skrivebord
- **375 px:** bredden i guiden (steg 19)
- **360 px:** kravet i PRD-en (NFR-22)

Filnavnet er `<tilstand>-<bredde>.png`, for eksempel `ny-analyse-360.png`. Bildene viser hele siden (full side), i demomodus, bortsett fra `ny-analyse-m6`, som er tatt i Claude-modus med teststubben.

## Slik lages bildene

```
npx playwright install chromium   # én gang
npm run skjermbilder
```

Skriptet kjører `test/e2e/skjermbilder.spec.js` og skriver over bildene her. Specen kjører bare fra `npm run skjermbilder` (eller med miljøvariabelen `SKJERMBILDER` satt), så `npm run test:e2e` hopper over den. Det virker også i Windows cmd og PowerShell. Sidene og tilstandene står i `TILSTANDER` i `test/e2e/hjelpere.js`, den samme lista som tilgjengelighetstestene bruker. Det trengs ingen API-nøkkel eller nett: KI-feilene lages med stubben på port 3101 (M6) eller med `page.route` (M7, M8 og ventingen). Bildene er ikke en del av `npm run test:e2e`, fordi de blir litt ulike fra maskin til maskin.

| Tilstand | Hva bildet viser |
|---|---|
| `logg-inn` | «Logg inn», utlogget |
| `logg-inn-utlopt` | «Logg inn» med M15 etter utløpt sesjon |
| `logg-inn-feil` | «Logg inn» med en e-post som ikke finnes (feilboksen) |
| `registrer` | «Opprett konto» |
| `registrer-feil` | «Opprett konto» med feil i e-postfeltet (M9) |
| `ny-analyse` | «Ny analyse», tomt skjema |
| `ny-analyse-feil` | «Ny analyse» sendt tomt (M12 under CV og annonse) |
| `ny-analyse-eksempel` | Etter «Prøv med eksempel» |
| `ny-analyse-venting` | Mens analysen pågår (spinner og ventetekst) |
| `ny-analyse-m6` | KI-feil (M6) med «Prøv igjen», Claude-modus |
| `ny-analyse-m7` | Tidsavbrudd (M7) med «Prøv igjen» |
| `ny-analyse-m8` | Ugyldig svar fra KI-en (M8) med «Prøv igjen» |
| `analyse` | Resultatet for testsett 1 |
| `analyse-eksempelsvar` | Resultatet med M11 over scoren |
| `analyse-ikke-funnet` | «Fant ikke analysen» |
| `historikk` | Analysehistorikken med tabellen |
| `historikk-tom` | Tom historikk (M14) |
| `historikk-d1` | Dialog D1: slette én analyse |
| `historikk-d2` | Dialog D2: slette alle analyser |
| `personvern` | Personvern, utlogget |
| `personvern-innlogget` | Personvern med «Dine data» |
| `personvern-d3` | Dialog D3: slette kontoen |

## Sammenligning med mockupen (story 7-2)

> **Utfylt av Mahad H Jama (gruppemedlem) 2026-12-11.** Mahad har selv sammenlignet bildene med mockupen i Chrome. For D4–D6 (resultat, historikk, personvern) ble en første sammenligning gjort av en KI i en annen chat. Mahad gikk så selv gjennom skjermene side om side og bekreftet de fire avvikene og at resten er likt. Dommene («rettet» eller «ikke rettet, fordi …») er sjekket mot DESIGN.md, EXPERIENCE.md og PRD.

Bildene i 1280, 375 og 360 px sammenlignes med den klikkbare mockupen [kjerneflyt.html](../../.docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html) og wireframen for konsept A [konsept-a-rapporten.svg](../../.docs/planning-artifacts/ux-system-cv-assistent/wireframes/konsept-a-rapporten.svg). DESIGN.md og EXPERIENCE.md gjelder foran mockupen og wireframen hvis de er motstridende. Et avvik er noe som ser annerledes ut eller står i en annen rekkefølge: tekst, rekkefølge, farge, avstand, manglende eller ekstra elementer. Skriv «Ingen» hvis bildet stemmer.

| | |
|---|---|
| Sammenlignet av | Mahad H Jama |
| Dato | 2026-12-11 |
| Commit for bildene | `8a8d226` (alle tatt på nytt på Windows). Bildene for M6–M8 er tatt på nytt i `93ac12c` etter rettelsen |

| Tilstand | Skjerm | Bilder | Mockup / wireframe | Avvik | Rettet (commit eller «ikke rettet, fordi …») |
|---|---|---|---|---|---|
| `logg-inn` | Logg inn | [1280](logg-inn-1280.png) · [375](logg-inn-375.png) · [360](logg-inn-360.png) | Mockup: «Logg inn» | Ingen | – |
| `logg-inn-utlopt` | Logg inn med M15 | [1280](logg-inn-utlopt-1280.png) · [375](logg-inn-utlopt-375.png) · [360](logg-inn-utlopt-360.png) | Mockup: «Logg inn» · EXPERIENCE.md, M15 | Ingen | – |
| `logg-inn-feil` | Logg inn med feil e-post eller passord | [1280](logg-inn-feil-1280.png) · [375](logg-inn-feil-375.png) · [360](logg-inn-feil-360.png) | Mockup: «Logg inn» | Ingen | – |
| `registrer` | Opprett konto | [1280](registrer-1280.png) · [375](registrer-375.png) · [360](registrer-360.png) | Mockup: «Opprett konto» | Ingen | – |
| `registrer-feil` | Opprett konto med feil (M9, M10) | [1280](registrer-feil-1280.png) · [375](registrer-feil-375.png) · [360](registrer-feil-360.png) | Mockup: «Opprett konto» · EXPERIENCE.md, M9 og M10 | Ingen | – |
| `ny-analyse` | Ny analyse, tomt skjema | [1280](ny-analyse-1280.png) · [375](ny-analyse-375.png) · [360](ny-analyse-360.png) | Mockup: «Ny analyse» · wireframe A, skjemaet | Tegntelleren har «(minst 100)», mockupen bare «0 / 10 000 tegn». Radioknappene for tone er litt mindre, men tydelige med etikett (ikke et problem) | Ikke rettet, fordi EXPERIENCE.md (Ny analyse, annonsefeltet) sier «(minst 100)». Mockupen er eldre |
| `ny-analyse-feil` | Ny analyse sendt tom (M12) | [1280](ny-analyse-feil-1280.png) · [375](ny-analyse-feil-375.png) · [360](ny-analyse-feil-360.png) | Mockup: «Ny analyse» · EXPERIENCE.md, M12 | «⚠ Lim inn annonsen.» står rett under feltet og over telleren, men under telleren i mockupen | Ikke rettet, fordi DESIGN.md sier «feilmelding under feltet», og begge plasseringene er under feltet |
| `ny-analyse-eksempel` | Etter «Prøv med eksempel» | [1280](ny-analyse-eksempel-1280.png) · [375](ny-analyse-eksempel-375.png) · [360](ny-analyse-eksempel-360.png) | Mockup: «Prøv med eksempel» | Boksen sier «CV-en og annonsen fra testsett 1. Bare teksten lagres, ikke filen.». Mockupen sier «Tekst funnet: 1 398 tegn. Bare teksten lagres, ikke filen.» | Ikke rettet, fordi «Tekst funnet» ikke står i noe krav eller i EXPERIENCE.md, og tegnantallet ville kreve et svar fra serveren (ny funksjon). Overskriften «Eksempel-CV: Sara Nguyen Lie (testsett 1)» stemmer med EXPERIENCE.md |
| `ny-analyse-venting` | Venting | [1280](ny-analyse-venting-1280.png) · [375](ny-analyse-venting-375.png) · [360](ny-analyse-venting-360.png) | Mockup: venting | Ingen | – |
| `ny-analyse-m6` | KI-feil (M6), Claude-modus | [1280](ny-analyse-m6-1280.png) · [375](ny-analyse-m6-375.png) · [360](ny-analyse-m6-360.png) | Mockup: KI-feil | Feilboksen manglet fet overskrift (første setning). Mockupen og DESIGN.md («overskrift og tekst») har den | Rettet i `93ac12c` (test først). Bildene er tatt på nytt |
| `ny-analyse-m7` | Tidsavbrudd (M7) | [1280](ny-analyse-m7-1280.png) · [375](ny-analyse-m7-375.png) · [360](ny-analyse-m7-360.png) | Mockup: KI-feil | Samme som M6 | Rettet i `93ac12c` |
| `ny-analyse-m8` | Ugyldig KI-svar (M8) | [1280](ny-analyse-m8-1280.png) · [375](ny-analyse-m8-375.png) · [360](ny-analyse-m8-360.png) | Mockup: KI-feil | Samme som M6. Mockupen har ingen egen tilstand for M8, så den er sammenlignet med «KI-feil (M6)» | Rettet i `93ac12c` |
| `analyse` | Resultat, testsett 1 | [1280](analyse-1280.png) · [375](analyse-375.png) · [360](analyse-360.png) | Mockup: resultatet · wireframe A, rapporten | På 360 px står statusmerket under kravtittelen i appen, over tittelen i mockupen | Ikke rettet, fordi DESIGN.md sier at statusmerket står «under tittelen på mobil». Mockupen er feil |
| `analyse-eksempelsvar` | Resultat med M11 | [1280](analyse-eksempelsvar-1280.png) · [375](analyse-eksempelsvar-375.png) · [360](analyse-eksempelsvar-360.png) | Mockup: resultatet med M11 | M11 vises to ganger (øverst og over «Forslag til søknadsbrevet»), bare øverst i mockupen | Ikke rettet, fordi PRD FR-4 (v1.11.0) og EXPERIENCE.md krever M11 også over brevforslagene. Mockupen er eldre |
| `analyse-ikke-funnet` | «Fant ikke analysen» | [1280](analyse-ikke-funnet-1280.png) · [375](analyse-ikke-funnet-375.png) · [360](analyse-ikke-funnet-360.png) | Mockup: «Fant ikke analysen» | Ingen | – |
| `historikk` | Analysehistorikk | [1280](historikk-1280.png) · [375](historikk-375.png) · [360](historikk-360.png) | Mockup: historikken | På 360 px er «Slett» i full bredde, men liten knapp i mockupen | Ikke rettet, fordi DESIGN.md sier bare at hver rad blir en blokk, og sier ingenting om knappebredden. Trykkflaten er minst 44 px |
| `historikk-tom` | Tom historikk (M14) | [1280](historikk-tom-1280.png) · [375](historikk-tom-375.png) · [360](historikk-tom-360.png) | Mockup: historikken · EXPERIENCE.md, M14 | Ingen | – |
| `historikk-d1` | Dialog D1 | [1280](historikk-d1-1280.png) · [375](historikk-d1-375.png) · [360](historikk-d1-360.png) | Mockup: dialogene | Ingen | – |
| `historikk-d2` | Dialog D2 | [1280](historikk-d2-1280.png) · [375](historikk-d2-375.png) · [360](historikk-d2-360.png) | Mockup: dialogene | Ingen | – |
| `personvern` | Personvern, utlogget | [1280](personvern-1280.png) · [375](personvern-375.png) · [360](personvern-360.png) | Mockup: «Personvern» | Teksten er lengre enn i mockupen: nytt avsnitt om ukryptert lagring og annen ordlyd i «Kryptert lagring» og «Slik sletter du» | Ikke rettet, fordi FR-41 er dekket, og avsnittet om ukryptert lagring kom fra code review 6-2 (R1), sjekket mot `lib/db.js` |
| `personvern-innlogget` | Personvern med «Dine data» | [1280](personvern-innlogget-1280.png) · [375](personvern-innlogget-375.png) · [360](personvern-innlogget-360.png) | Mockup: «Personvern» og «Dine data» | Ingen | – |
| `personvern-d3` | Dialog D3 | [1280](personvern-d3-1280.png) · [375](personvern-d3-375.png) · [360](personvern-d3-360.png) | Mockup: dialogene | Ingen | – |
