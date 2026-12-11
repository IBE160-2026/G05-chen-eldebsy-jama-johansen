# Evaluering: demomodus i rapporten

## 2026-12-11 kl. 22:52 — David Chen

### Oppgave
Davids meldinger, ordrett:

1. «Hvordan bygger jeg 4-3?»
2. «Hvor lang tid ta del 4 ca?»
3. «men i E04 så skal vel demomodus gir et svar uten nøkkel?»
4. «Ja, legg til»

### Plan
- Forklarte at 4-3 er bygget, og at bare kjøringen med nøkkel gjenstår. Anslo Del 4 (steg 21–25) til ca. 3–4 timer, pluss brukertesten.
- Forklarte at demomodus viser ferdige svar skrevet etter fasiten, og at evalueringen måler Claude-modus.
- Siden `docs/evaluering.md` skrives over av `npm run evaluer`, lages demodelen av skriptet. Planen for 4-3 har fått en rad i Plan Change Log.

### Resultat
- `scripts/evaluer.js`: `maalDemo` (`analyze()` med mock-klienten, målt mot fasiten) og en del for demomodus i rapporten. `npm run evaluer:demo` skriver bare den delen, uten nøkkel og nett. Uten nøkkel og uten flagget stopper skriptet som før (NFR-13).
- `docs/evaluering.md`: demomodus 40 av 40 krav med riktig status i sett 1–5. Claude-modus er ikke kjørt.
- README og KI-logg er oppdatert. `npm test` 420 av 420.

### Åpne punkter
- David kjører `npm run evaluer` med egen nøkkel i `.env` (står fra før i issues.md).
