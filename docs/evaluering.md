# Evaluering av gap-analysen mot fasiten

Laget av `npm run evaluer:demo` (`scripts/evaluer.js`). Ikke rediger for hånd: kjør skriptet på nytt.

> **Claude-modus er ikke kjørt ennå** (laget 2026-12-11 21:51 UTC). `npm run evaluer` med nøkkel i `.env` skriver over denne fila med OKR-1 til OKR-4, NFR-10 og NFR-11 for Claude-modus, og tar med delen om demomodus. Se «Evaluering mot fasiten» i README.

## Demomodus (uten nøkkel)

Demomodus viser ferdige svar fra `mock-svar/`, som er skrevet etter fasiten (FR-3). Tallene viser at demomodus gir riktig svar for alle fem settene. De sier ingenting om hvor god KI-en er: det er det Claude-modus måler. Det samme sjekkes i `npm test` (`test/unit/mock-svar.test.js`).

| Sett | Svar | Krav funnet | Riktig status | Svartid (NFR-19: < 2 s) |
|---|---|---|---|---|
| Sett 1 (utvikler) | mock-svaret for settet | 8 av 8 | 8 av 8 | 0,4 ms |
| Sett 2 (sykepleier) | mock-svaret for settet | 8 av 8 | 8 av 8 | 0,3 ms |
| Sett 3 (butikkmedarbeider) | mock-svaret for settet | 8 av 8 | 8 av 8 | 0,3 ms |
| Sett 4 (regnskapsmedarbeider) | mock-svaret for settet | 8 av 8 | 8 av 8 | 0,2 ms |
| Sett 5 (tomrerlaerling) | mock-svaret for settet | 8 av 8 | 8 av 8 | 0,2 ms |

Totalt: 40 av 40 krav funnet og 40 av 40 med riktig status.
