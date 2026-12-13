# KI-gjennomgang Mahad

## 2026-12-13 kl. 10:08 — Mahad Jama

### Oppgave
Brukerens meldinger, ordrett:

1.
```text
Hjelp meg å skrive min del av «4. Gruppens egen gjennomgang» i docs/ki-bruk-og-kvalitetssikring.md.
Du strukturerer og finner fakta. Vurderingene skriver JEG.
Ikke åpne eller vis .env. Ikke skriv noe fra min CV eller annonse.
LES: hele docs/ki-bruk-og-kvalitetssikring.md, .logs/mahad-jama/*.md,
git log --author="Mahad" --oneline, min del av docs/brukertest.md, og
.docs/implementation-artifacts/code-review-*.md der jeg er reviewer.
GJØR:
1. Lag «### Mahad H Jama» i seksjon 4. Erstatt den kursive plassholderlinjen med en kort
   innledning om at hvert medlem skriver sin egen del.
2. Gi meg et utkast med punkter som BARE bygger på loggene og commitene mine: hva jeg planla og
   bygget, KI-forslag jeg godtok, endret eller forkastet (og hvorfor), feil i KI-kode som ble
   rettet (commit-hash), gjennomganger jeg gjorde (reviews), og brukertesten min. Merk hvert
   punkt [fra logg …] eller [fra commit …]. Finnes ingen kilde: «[FYLL INN SELV]».
3. Still meg 3 spørsmål om hva jeg mener om KI-ens arbeid, ett om gangen, og skriv svarene mine
   med mine ord.
4. Jeg leser og retter. Ikke endre teksten min etterpå uten å spørre.
5. Sjekk at loggtabellen i seksjon 2 har rader for mine økter. Ikke finn på noe.
6. Nederst i min del: «Godkjent av Mahad H Jama, [dagens dato]» først når jeg har sagt ja.
AVSLUTT med «Standard avslutning» (commit «Dok: KI-gjennomgang Mahad»).
```

2.
```text
Rettelser:
- Linje 89: endre «faglærers guide» til «vår egen guide».
- Linje 101: endre «Jeg foreslo» til «Jeg ba Claude forklare OKR-2 med modell og effort».
- Linje 104: i review av steg 22 avviste jeg kravet om at brevet skulle kunne redigeres og
  lastes ned, fordi det ikke er med i v1. Og i 7-2 sammenlignet jeg appen med mockupen selv,
  fordi storyen krever at et gruppemedlem gjør det.
- Oppsett-raden: ikke nødvendig.
- Davids reviews: ja, ta dem med.

Svar på spørsmål 1 (skriv ordrett):
Jeg syns KI gjorde nytte for seg i både planleggingen, reviewene og omfanget. I forbindelse med
planleggingen stilte KI spørsmål og fant motsetningen i PRD og UX som jeg selv ikke hadde fanget
opp. Dette bidro til en kvalitetssikring som styrket arbeidet med app-utviklingen. I tillegg
gjorde KI uavhengige reviews og oppdaget feil som muligens jeg ikke hadde klart å se. Begge disse
gjorde KI mye kjappere enn det jeg hadde klart å gå igjennom, så det var gull verdt.
```

3.
```text
Ja, legg til: «For D4–D6 hadde en KI sammenlignet først.»
```

4.
```text
Svar på spørsmål 2 (skriv ordrett):
Da jeg sammenlignet appen med mockupen, manglet fet tittel i feilboksen. Under testingen med
skjermleser ble ikke «Analysen er slettet» lest opp. Ved sikkerhetsrettelsene lå de nye
grensene i koden uten at PRD-en var endret. Det er viktig at PRD-en samsvarer med det vi bygger.
Alt dette viser at KI-arbeidet er grundig, men at det alltid kan være noe den misser eller ikke
får med seg. Derfor er det viktig at et menneske alltid kvalitetssikrer.
```

5.
```text
Svar på spørsmål 3 (skriv ordrett):
Ikke undervurder tiden det tar å bygge en app. Selv om vi begge jobber fulltid, ønsker jeg at vi
hadde kommet tidligere i gang med planleggingen. Det er viktig å oppdatere PRD-en først, og det må
vi huske på neste gang, fordi den legger grunnlaget for alt arbeid fremover.
```

6.
```text
Ja, godkjent – før inn linjen, commit og push.
Vår vurdering til raden: Claude fant fakta i loggene mine og stilte spørsmålene, men vurderingene
er mine. Jeg rettet at guiden var vår egen og ikke faglærers, og la til at en KI sammenlignet
D4–D6 først, så det stemmer med loggen.
```

### Plan
- Lese KI-loggen, sesjonsloggene, commitene, brukertesten og review-rapportene for E03, E05, 6-1/7-1 og 4-3.
- Skrive utkastet med kildemerking, rette etter svarene og stille tre spørsmål ett om gangen.
- Etter ja: godkjenningslinje, rad i loggtabellen, tester, commit og push.

### Resultat
- `docs/ki-bruk-og-kvalitetssikring.md`: innledning i seksjon 4, «### Mahad H Jama» med punkter, de tre svarene ordrett og godkjenningslinjen, og en ny rad i loggtabellen (commit `92fe652`).
- Davids funn i stories Mahad bygde, er tatt med etter Mahads ja, hentet fra review-rapportene for E01, E02, E04, 6-2 og 7-2.
- Loggtabellen har rader for alle Mahads økter unntatt maskinoppsettet 05.12, som Mahad sa ikke trengs.
- `npm test`: 439 bestått, 0 feilet, 1 hoppet over. `.env` ble ikke åpnet.

### Åpne punkter
- I flere av Mahads rader i loggtabellen (bl.a. storyene og code reviewene) viser ikke loggene at Mahad selv ga teksten i «Vår vurdering». Mahad leser gjennom dem.

## 2026-12-13 kl. 10:15 — Mahad Jama

### Oppgave
Brukerens meldinger, ordrett:

1.
```text
Vis meg «Vår vurdering» i radene mine som loggene ikke dekker.
```

2.
```text
1. L65: bytt «Jeg foreslo selv at modell og effort var årsaken» med
   «Jeg ba Claude forklare OKR-2 med modell og effort, men det var ikke testet».
2. L27: bytt «faglærers guide» med «vår egen guide» i «Hva vi ba om».
3. Legg til denne setningen rett under overskriften «2. Logg over KI-bruk»:
   «I mange rader er «Vår vurdering» skrevet av Claude ut fra beslutningene vi tok i økta, og
   godkjent av oss. Der vi skrev vurderingen selv, står det i sesjonsloggen.»
Ikke endre de andre radene. Commit «Dok: rett KI-logg» og push.
```

### Plan
- Vise radene uten egen tekst i loggene, gjøre de tre rettelsene ordrett, kjøre testene, committe og pushe.

### Resultat
- 22 rader ble vist, der loggene ikke viser at Mahad selv ga teksten.
- De tre rettelsene er gjort ordrett (commit `06443de`). Ingen andre rader er endret.
- `npm test`: 439 bestått, 0 feilet, 1 hoppet over.
- Punktet om å lese gjennom «Vår vurdering» er lukket: setningen under overskriften i seksjon 2 forklarer hvem som har skrevet tekstene.

### Åpne punkter
- Setningen i raden for OKR-2 har nå «men» to ganger etter rettelsen. Forslag til ny tekst venter på Mahads svar.

## 2026-12-13 kl. 10:20 — Mahad Jama

### Oppgave
Brukerens melding, ordrett: «ja» (til forslaget om å rette den doble «men»-setningen i raden for OKR-2, committe og pushe).

### Plan
- Bytte setningen, kjøre testene, committe og pushe.

### Resultat
- Raden sier nå: «Jeg ba Claude forklare OKR-2 med modell og effort, men det var ikke testet. Claude holdt seg til det dataene viser og skrev nettopp det.» Resten av raden er uendret.

### Åpne punkter
- David bør få beskjed om den nye setningen under overskriften i seksjon 2, siden den sier «vi» og «oss».

## 2026-12-13 kl. 17:43 — Mahad Jama

### Oppgave
Brukerens melding, ordrett:

```text
git pull --no-rebase først. Ikke åpne eller vis .env.
Bytt setningen under «2. Logg over KI-bruk» til:
«I mange av Mahads rader er «Vår vurdering» skrevet av Claude ut fra beslutningene han tok i
økta, og godkjent av ham. Davids rader har hans egne ord. Der vi skrev vurderingen selv, står
det i sesjonsloggen.»
Lukk punktet «Gi David beskjed om setningen i seksjon 2» i issues.md.
AVSLUTT med «Standard avslutning» (commit «Dok: presiser KI-logg»).
```

### Plan
- Pull, bytte setningen, lukke punktet, kjøre testene, committe, logge og pushe.

### Resultat
- `git pull --no-rebase`: fast-forward til `1cd4682` (Davids KI-gjennomgang).
- Setningen i seksjon 2 i `docs/ki-bruk-og-kvalitetssikring.md` er byttet ordrett. En kort merknad om det er lagt til i raden for «4. Gruppens egen gjennomgang», uten ny rad og uten endring i «Vår vurdering».
- Punktet «Gi David beskjed om setningen …» er lukket i `issues.md`.
- `npm test`: 440 tester, 439 grønne, 0 røde, 1 hoppet over.
- Commit `220606a` («Dok: presiser KI-logg»).
- Punktet «Mahad avgjør om innledningen i seksjon 2 … skal presiseres» i Davids `issues.md` er løst av denne endringen. Fila er ikke rørt, David kan lukke det.

### Åpne punkter
Ingen.
