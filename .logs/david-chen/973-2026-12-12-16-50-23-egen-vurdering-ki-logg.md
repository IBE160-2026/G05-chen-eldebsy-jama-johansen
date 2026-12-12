# Egen vurdering i KI-loggen (steg 27)

## 2026-12-12 kl. 16:50 — David Chen

### Oppgave
Davids meldinger, ordrett:

1. «kan du starte på steg 27?»
2. «1: Godtok etter jeg så gjennom / 2: mente her så lagde vi fiktive CV og annoser? Selv om jeg la inn ekte annonser først / 3: Stemmer med tre annonser men mente vi byttet alle annonser til fiktiv? / 4: Godtok etter jeg så gjennom / 5: Mahad endret jeg godkjente / 6: Godkjenner hverandre sine task, det gir større kontroll»
3. «7: Godkjent etter man så gjennom / 8: Gokjent etter man så gjennom / 9: Godkjent etter gjennomgang / 10: godkjent etter gjennomgang / 11: Fulgte PRD-en da det gjør det lettere for forbruker å kopiere til sin egen søknad da det ga bare forslag på punkter der det er delvis match / 12: Dette pga jeg brukte claude sky som kunne jobbet over natta, det gjelder denne og 5-1 og 5-2 / 13: Rettet det som var mest kritiske / 14: Godkjent da det var quick fix»
4. «15; sleit med API men fant ut til slutt, ble ekstra forsiktig pga det gjelder personlig nøkkel / 16: Ingen brudd / 17; Godkjent ved gjennonmgang / 18; Var pga det ikke var kritiske? / 19: Dette var vel pga API kravet som jeg var usikker på / 20; Rettet de som var middels, små feil som ikke var kritiske lot jeg gå / 21: Usikker på denne?»
5. «22: stemmer etter vi endret prompt fra v1 som ga ikke bestått / 23: godkjent etter gjennogang / 24; Riktig / 25; ja teste og godkjent / 26; riktig / 27; Ga videre beskjed til Mahad»
6. «ja, V1 ga avvik som førte til at v2 ble laget og avviket forsvant?»

### Plan
- KI fant Davids 27 rader og samlet fakta fra loggene i fire bolker. David skrev vurderingene, og KI la dem inn med rettet grammatikk.

### Resultat
- Kolonnen «Vår vurdering» i alle Davids 27 rader har nå Davids egne ord (commit `5616be3`).
- Faktasjekk underveis: rad 3 (alle finn.no-annonsene ble byttet til fiktive i `8225887`, David hadde rett), rad 20 (S2 og S6 ble også rettet) og rad 21 (v2 fjernet arbeidsoppgavene fra kravene, men NFR-10 er fortsatt ikke bestått).
- Rad 11 sier at appen bare gir forslag ved delvis match. PRD-en gir brevforslag for dekket og delvis (FR-33). Ordlyden er beholdt, fordi David ikke ba om å endre den.
- `npm test` 440 av 440.

### Åpne punkter
- Del 4 «Gruppens egen gjennomgang» i `docs/ki-bruk-og-kvalitetssikring.md` er tom og fylles ut av gruppa.
