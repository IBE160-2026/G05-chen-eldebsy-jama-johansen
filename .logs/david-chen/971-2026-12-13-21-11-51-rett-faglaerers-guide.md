# Rett «faglærers guide»

## 2026-12-13 kl. 21:11 — David Chen

### Oppgave
Davids prompt, ordrett:

```text
Ikke åpne eller vis .env.

Under kvalitetssikringen av refleksjonsrapporten oppdaget
vi en mulig feil i beskrivelsen av steg-for-steg-guiden.

I sesjonslogg 987 omtales TEAM_APP_GUIDE_1.html som
«faglærers guide», mens refleksjonsrapporten beskriver
den som vår egen guide.

1. Kjør git status og git pull --ff-only dersom
   arbeidsområdet er rent.
2. Undersøk guidens opprinnelse ved å gjennomgå relevante
   sesjonslogger, dokumentasjon og Git-historikk.
3. Finn alle relevante forekomster av «faglærers guide»
   og tilsvarende formuleringer.
4. Dersom dokumentasjonen bekrefter at vi utarbeidet
   guiden selv, bruk følgende presisering:

   «Vår steg-for-steg-guide, utarbeidet med utgangspunkt
   i faglærers krav og kursmateriale.»

5. Legg inn en datert korrigering i historiske logger
   der beskrivelsen er feil. Behold den opprinnelige
   teksten for sporbarhet.
6. Sørg for konsistent og korrekt beskrivelse i
   refleksjonsrapporten og øvrig aktiv dokumentasjon.
7. Dersom opprinnelsen er uklar, stopp og presenter
   funnene før du gjør endringer.

Ikke endre kildekode, omskriv Git-historikk eller bruk
force push. Ikke kjør npm run evaluer.

Følg CLAUDE.md for nødvendig sesjonslogging.
Vis meg git diff og vent på godkjenning før commit og push.
```

> Commit the working tree changes with a sensible message.

### Plan
- Synke repoet, og deretter undersøke guidens opprinnelse i README, Mahads logger 968 og 970, KI-loggen og selve guiden.
- Rette «faglærers guide» i aktive dokumenter og legge en datert korrigering i logg 987, med den opprinnelige teksten i behold.
- Vise diffen og committe etter Davids ja.

### Resultat
- **Opprinnelsen er klar:** guiden er vår egen.
  - Tittelen er «Team app – steg-for-steg-guide (G05, IBE160)».
  - README linje 300 beskriver hvordan vi lagde den.
  - Mahad har allerede rettet det samme i KI-loggen (logg 970).
- **Refleksjonsrapporten** er fjernet fra repoet av Mahad i `1a22c6d`, fordi den leveres på WISEflow. Den må rettes der.
- **Commit `615bf09`:**
  - 10 stories, endringsloggen i PRD og arkitektur og `CLAUDE.md` sier nå «vår steg-for-steg-guide».
  - Logg 987 har fått en datert korrigering, og den opprinnelige teksten står uendret.
  - KI-loggen har fått en ny rad.
- Kildekoden, README og `docs/team-app-guide.html` er uendret. `.env` er ikke åpnet.
- `npm test`: 440 av 440 tester er grønne.

### Åpne punkter
- Refleksjonsrapporten på WISEflow skal beskrive guiden som «Vår steg-for-steg-guide, utarbeidet med utgangspunkt i faglærers krav og kursmateriale».
