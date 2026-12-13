# KI-gjennomgang David Chen (steg 27)

## 2026-12-13 kl. 17:36 — David Chen

### Oppgave
Davids prompt (limt inn), ordrett:

> Ikke åpne eller vis .env.
>
> Vi har funksjonsfrys. Ingen nye funksjoner, pakker eller endringer i applikasjonens prompt eller kildekode.
>
> Gjennomfør følgende oppgaver i denne rekkefølgen:
>
> 1. SYNKRONISER GITHUB
> - Kjør git status først.
> - Dersom arbeidsområdet er rent, kjør git pull --ff-only.
> - Ved konflikter eller lokale endringer, stopp og informer meg.
> - Oppsummer kort hvilke endringer Mahad har gjort.
> - Ikke bruk force push eller omskriv Git-historikken.
>
> 2. STEG 27 – MIN PERSONLIGE VURDERING AV KI-BRUKEN
> - Les docs/ki-bruk-og-kvalitetssikring.md.
> - Finn instruksjonene for steg 27 i TEAM_APP_GUIDE.html dersom filen er tilgjengelig.
> - Gjennomgå mine egne KI-logger, commits, beslutninger og dokumenterte vurderinger.
> - Finn konkrete eksempler på når jeg godkjente, avviste, korrigerte eller utfordret KI-genererte forslag.
> - Oppsummer faktagrunnlaget kort med relevante referanser.
> - Still meg tre konkrete refleksjonsspørsmål basert på mine faktiske bidrag, ett spørsmål om gangen.
> - Vent på svarene mine før du skriver noe i dokumentet.
> - Bruk mine egne ord og refleksjoner. Du kan rette skrivefeil og strukturere teksten, men ikke finne på erfaringer, læringspunkter eller personlige vurderinger.
> - Vis meg teksten for godkjenning før den legges inn under «### David Chen» i seksjon 4.
> - Følg eksisterende struktur og krav til dato og godkjenning.
> - Ikke endre Mahads personlige vurdering eller historiske logger.
> - Kontroller også om den nye formuleringen i seksjon 2 om hvem som skrev «Vår vurdering», stemmer med mine logger. Rapporter eventuelle avvik uten å endre teksten.
>
> 3. RYDD MIN EGEN ISSUES.MD
> - Finn issues.md som tilhører David Chen.
> - Gjennomgå alle åpne punkter.
> - Undersøk Git-historikken og relevante filer for å kontrollere hvilke problemer som faktisk er løst.
> - Lukk kun punkter som dokumenterbart er løst.
> - Legg inn korrekt commit-hash og en kort forklaring på hvordan hvert problem ble løst.
> - Behold eksisterende historikk og dokumentasjon.
> - Ikke marker uavklarte eller utsatte problemer som løst.
> - Ikke endre andre gruppemedlemmers issues.md.
> - Vis meg en oversikt over hva som lukkes og hva som fortsatt står åpent.
>
> 4. SLUTTKONTROLL
> - Kjør git diff og git status.
> - Kontroller at kun de avtalte dokumentasjonsfilene er endret.
> - Oppsummer alle endringer og eventuelle gjenstående punkter.
> - Foreslå en passende commit-melding.
> - Vent på min godkjenning før commit og push.
>
> VIKTIGE REGLER:
> - Ikke åpne eller vis .env.
> - Ikke kjør npm run evaluer.
> - Ikke inkluder personopplysninger, ekte CV-er eller stillingsannonser.
> - Ikke slett eller omskriv historiske KI-logger.
> - Ikke endre tidligere vurderinger for å fremstille prosjektet bedre.
> - Ikke dikt opp commit-hasher eller dokumentasjon.
> - Skill tydelig mellom dokumenterte fakta og antakelser.
>
> Start med punkt 1 og fortsett deretter til faktagrunnlaget og første refleksjonsspørsmål i punkt 2.

Svarene underveis, ordrett:

1. «I reviewene»
2. «Feilen KI fant som jeg ikke har sett selv, samt det er raskere enn å lese all koden»
3. «Selv etter at vi forbedret prompten til v2, klarte vi ikke å fjerne hele avviket i NFR-10. Mahads review av steg 22 avdekket også at vi manglet testing på 360 px og hadde en ustabil test. I tillegg måtte jeg være ekstra forsiktig med API-nøkkelen, siden det var min personlige nøkkel. Dette viste meg hvor viktig det er å kvalitetssikre arbeidet til KI-en, selv når den mener at oppgaven er ferdig.»
4. «Jeg ville brukt mer tid på å gjøre grundigere undersøkelser dersom vi hadde hatt bedre tid og kapasitet. Både Mahad og jeg jobber fulltid ved siden av studiene, samtidig som to av gruppemedlemmene falt fra midtveis i prosjektet uten å gi beskjed. Jeg synes vi brukte tiden godt på planlegging, blant annet gjennom steg-for-steg-guiden. I ettertid ser jeg at vi kunne koordinert arbeidet bedre, men på grunn av tidspresset måtte vi ofte jobbe parallelt. Jeg synes fortsatt at Claude i skyen er en god løsning, men kanskje ikke den mest hensiktsmessige for akkurat dette prosjektet.»
5. «Ja, godkjent»
6. «Ja, commit og push»

### Plan
- `git status` var rent, og `git pull --ff-only` hentet 16 commits fra Mahad (sluttkontroll, NFR-10 som kjent avvik, Mahads del i seksjon 4).
- Leste steg 27 i `TEAM_APP_GUIDE_steg_1-30.html`, Davids 27 sesjonslogger og commits, og fulgte Mahads struktur i seksjon 4.
- Stilte tre spørsmål ett om gangen, viste teksten og la den inn etter godkjenning.
- Sjekket hvert åpent punkt i `issues.md` mot koden og git-historikken.

### Resultat
- «### David Chen» i seksjon 4 av `docs/ki-bruk-og-kvalitetssikring.md` med kilder per punkt og Davids egne vurderinger, «Godkjent av David Chen, 13.12.2026» (commit `4324d8c`).
- `issues.md`: 17 punkter lukket med commit-hash og forklaring, 20 står åpne. Ingen linjer er slettet.
- Avvik meldt, ikke endret: innledningen i seksjon 2 sier at Claude skrev «Vår vurdering» i mange rader, men alle Davids 27 rader har Davids egne ord siden `15864c6`. Øktene 999, 995, 993, 991 og 973 har ingen egen rad i seksjon 2.
- `npm test` 440 av 440. Ingen kildekode, prompt eller `.env` er rørt.

### Åpne punkter
- Mahad avgjør om innledningen i seksjon 2 skal presiseres for Davids rader.

## 2026-12-13 kl. 17:58 — David Chen

### Oppgave
Davids meldinger (limt inn), ordrett:

> Mahad har bekreftet at punktet «Mahad avgjør om innledningen skal presiseres» nå er gjennomført.
>
> 1. Kjør git status og deretter git pull --ff-only dersom arbeidsområdet er rent.
> 2. Finn punktet i min (David Chen) issues.md.
> 3. Bekreft endringen ved å kontrollere Git-historikken og finn riktig commit-hash.
> 4. Marker punktet som løst med en kort begrunnelse og tilhørende commit-hash.
> 5. Behold historikken og eksisterende struktur.
> 6. Ikke endre andre filer eller punkter.
> 7. Vis meg git diff og vent på min godkjenning før commit og push.
>
> Dersom du ikke finner dokumentasjon på endringen, informer meg før du lukker punktet.
>
> Ikke kjør npm run evaluer.

> Godkjent. Ikke åpne eller vis .env.
>
> Opprett også nødvendig sesjonslogg i henhold til CLAUDE.md, slik at vi følger prosjektets dokumentasjonskrav.
>
> Commit deretter med meldingen: «Logg: lukk punkt om innledningen i KI-loggen»
>
> Push til GitHub og bekreft:
> - Commit-hash.
> - At push var vellykket.
> - At arbeidsområdet er rent.
> - Om det gjenstår noen åpne punkter i min issues.md.
>
> Ikke gjør andre endringer. Ikke bruk force push.

### Plan
- `git status` var rent, og `git pull --ff-only` hentet 4 commits fra Mahad.
- Fant Mahads endring i git-historikken og lukket punktet i `issues.md` etter at David hadde sett diffen.

### Resultat
- Mahad presiserte innledningen i seksjon 2 i `220606a` («Dok: presiser KI-logg»): den sier nå at Davids rader har hans egne ord.
- Punktet i `issues.md` er lukket med `220606a` og en kort begrunnelse. Ingen andre filer eller punkter er endret.

### Åpne punkter
- Ingen nye.
