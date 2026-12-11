# Sikkerhetsgjennomgang (Steg 23)

## 2026-12-11 kl. 23:05 — David Chen

### Oppgave
Davids meldinger, ordrett:

1. «kan vi starte på del 4 uten den API nøkkel?»
2. «Ja, start steg 23»
3. «Rett S1, S2 og S6»

### Plan
- Gikk gjennom sjekklisten i Steg 23: hemmeligheter, innlogging, tilgang, opplasting, prompt injection, kryptering, logger, headere, npm audit og Docker.
- Prøvde angrepene mot en lokal demo-server på port 3199 med midlertidig database i scratchpad. Ingen ekte CV-er, ingen nøkkel.
- Viste funnene før noe ble endret. Rettet S1, S2 og S6 etter Davids ja, hver med en test som feilet først.

### Resultat
- [docs/sikkerhet.md](../../docs/sikkerhet.md): 0 høye, 1 middels, 6 lave funn.
- S1 (`c3bd9be`): en PDF med 22 000 sider låste serveren i 15 s. Nå leses høyst 50 sider og til 15 000 tegn, og ulest tekst gir M5.
- S2 (`fa10a24`): POST og DELETE godtas bare med localhost, 127.0.0.1 eller [::1] som vertsnavn (DNS rebinding).
- S6 (`11aa6ea`): databasefila får tilgang 0600.
- S3, S4, S5 og S7 er godtatt eller utsatt med grunn i dokumentet. README og KI-logg er oppdatert (`d50f54b`).
- Tester: `npm test` 427 av 427, Playwright 146 grønne og 66 hoppet over. `docker compose up --build` er ikke kjørt i denne økten.

### Åpne punkter
- S3: ingen grense på antall analyser per bruker i Claude-modus. Utsatt etter v1, beløpsgrensen på nøkkelen beskytter.
- Kjøres appen bak et annet vertsnavn enn localhost, 127.0.0.1 eller [::1], må det legges til i `sjekkOrigin` (S2).
