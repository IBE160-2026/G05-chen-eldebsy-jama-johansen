# Kjente avvik fra brukertest

## 2026-12-12 kl. 14:36 — Mahad Jama

### Oppgave

Prompt (limt inn), ordrett:

> Ikke åpne eller vis .env. Se på de fire funnene fra brukertesten min i issues.md.
> 1. Sitat kuttet midt i: undersøk årsaken i koden (uten min CV – bruk testsettene). Er det en feil i koden, vis meg rettelsen med test først og vent på ja.
> 2. Feil kravnummer på brevforslag, status som varierer mellom kjøringer, og års erfaring som ikke regnes som dekket: før som kjente avvik i README under «Kjente avvik», kort og ærlig, med henvisning til docs/brukertest.md.
> Avslutt med «Standard avslutning» (commit «Dok: kjente avvik fra brukertest»).

Andre prompt, ordrett:

> Før det kuttede sitatet som et fjerde kjent avvik i README: KI-en velger av og til én linje fra PDF-en som slutter midt i en setning. Sitatet er ordrett, men ufullstendig. Vi lager ikke prompt v3 under funksjonsfrysen, fordi forrige promptendring gjorde sett 5 dårligere. Lukk punktet i issues.md.
> Bytt også «Vår vurdering» i den nye raden i docs/ki-bruk-og-kvalitetssikring.md med: «Claude undersøkte sitatet med testsettene i stedet for min CV, og fant at årsaken er linjeskift i PDF-en, ikke en feil i koden. Jeg valgte å føre det som kjent avvik i stedet for en ny prompt under funksjonsfrysen.»
> Commit og push.

### Plan

- Leste Mahads svar i `docs/brukertest.md` og koden som håndterer sitater: `lib/quotes.js`, `lib/ai/schema.js`, `lib/analyze.js`, `lib/cv-text.js`, `public/js/analyse.js`, `public/css/app.css` og prompten. `.env` ble ikke åpnet.
- Kjørte PDF-uttrekket (`hentCvTekst`) og sitatsjekken (`sjekkSitater`) på `cv.pdf` i testsett 1–5 med et skript i scratchpad-mappa.
- Fant ingen feil i koden, så ingen kode er endret og det kom ingen rettelse å vente på.

### Resultat

- **Sitatet som var kuttet midt i:** ingen feil i koden.
  - Ingenting i koden forkorter et sitat: skjemaet har ingen lengdegrense, visningen kutter ikke (ingen `text-overflow`), og et svar som stopper på `max_tokens`, forkastes og prøves på nytt. Bare CV-er over 15 000 tegn kuttes, og da viser appen M5.
  - I PDF-uttrekket for testsett 1–5 slutter 2–4 linjer per CV midt i en setning, f.eks. «Informatikkstudent med interesse for webutvikling og databaser. Har». Alle fem eksemplene ble godtatt av sitatsjekken, fordi de står ordrett i CV-en.
  - Prompten (`prompts/gap-analyse.md`) sier «Velg et kort sitat, helst én linje eller én setning». Mest sannsynlig valgte KI-en én PDF-linje. Det er ikke bekreftet mot Mahads analyse, fordi CV-en ikke skal deles med KI-en.
- `34a316b` Dok: kjente avvik fra brukertest.
  - Tre nye punkter under «Kjente avvik» i README med lenke til `docs/brukertest.md#mahad-h-jama`: feil kravnummer på et brevforslag (appen sjekker at kravet finnes, ikke at teksten handler om det), status som varierer mellom analyser, og års erfaring som ikke regnes sammen fra jobbperiodene.
  - Ny rad i `docs/ki-bruk-og-kvalitetssikring.md`. «Vår vurdering» er et utkast som Mahad fyller inn.
- `issues.md`: årsaken er ført inn i punktet om det kuttede sitatet. Punktet står fortsatt åpent, fordi det ikke er rettet. De tre andre punktene står også åpne: de er ført opp som kjente avvik, ikke rettet.
- `npm test`: 439 grønne og 1 hoppet over. Lenkesjekken: 61 lenker, 0 feil.

Etter andre prompt:

- Det ufullstendige sitatet står som et fjerde kjent avvik fra brukertesten i README, med Mahads begrunnelse: ingen prompt v3 under funksjonsfrysen, fordi forrige promptendring gjorde sett 5 dårligere (100 % → 75 % riktig status, tallene står allerede i README).
- «Vår vurdering» i raden i KI-loggen er byttet med Mahads tekst, og «Hva KI leverte» nevner det fjerde avviket.
- Lukket i `issues.md`: det kuttede sitatet, valget mellom prompt v3 og kjent avvik, og vurderingen i KI-loggen.

### Åpne punkter

- Ingen nye. Feil kravnummer, status som varierer og års erfaring står fortsatt åpne i `issues.md`, fordi de er ført som kjente avvik og ikke rettet.
