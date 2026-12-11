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

*Fylles inn i 7-2: bildene sammenlignes med `.docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html`.*
