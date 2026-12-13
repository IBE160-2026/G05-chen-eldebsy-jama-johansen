---
id: 2
type: story
title: "Testbrukeren og eksempelanalysen finnes etter oppstart, kryptert"
parent: epic-innlogging-og-kryptert-lagring
covers: ["FR-5"]
okrs: []
invariants: ["NFR-1", "NFR-2", "NFR-3"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/decisions.md
  - README.md
after: [1, "1.3", "1.2"]
refined: true
hitl: false
risk: medium
---

# 2-2 Testbrukeren og eksempelanalysen finnes etter oppstart, kryptert

## Description

**Brukerhistorie:** Som sensor vil jeg logge inn med en ferdig testbruker som har en eksempelanalyse, så jeg ser appen med data med en gang.

Feltkryptering med AES-256-GCM og seeding av testbrukeren med eksempelanalysen av sett 1, så sensor kan logge inn i en tom database.

## Requirements

- **FR-5 — Testbruker:** NÅR appen starter og testbrukerens e-post mangler, skal `lib/seed.js` opprette testbrukeren.
- **FR-5 — Eksempelanalyse:** NÅR testbrukeren ikke har en analyse med `kilde = 'seed'`, skal `lib/seed.js` lagre eksempelanalysen av sett 1.
- **FR-5 — Tilbake:** NÅR eksempelanalysen er slettet og appen starter på nytt, skal den finnes igjen.
- **FR-5 — README:** README skal vise testbrukerens e-post og passord og si at de bare er for fiktive data.
- **NFR-1 — Kryptert:** Appen skal lagre `stillingstittel`, `cv_tekst`, `annonse_tekst` og `resultat` kryptert med AES-256-GCM.
- **NFR-1 — Flyttet felt:** HVIS et kryptert felt flyttes til en annen rad, SÅ skal dekrypteringen feile.
- **NFR-2 — Nøkkel:** HVIS `ENCRYPTION_KEY` mangler, SÅ skal appen lage `data/encryption.key` med tilgang 0600 ved første oppstart.
- **NFR-2 — Ugyldig nøkkel:** HVIS `ENCRYPTION_KEY` eller `data/encryption.key` ikke er 32 byte i base64, SÅ skal appen stoppe med én norsk linje i loggen om hva som er feil og hvordan nøkkelen lages, og exit-kode 1. Ingen stack trace, og nøkkelen skrives aldri til loggen (AD-6).
- **NFR-1 — Kan ikke dekryptere:** HVIS et lagret felt ikke kan dekrypteres, SÅ skal ruten svare `500 kan_ikke_lese_data` uten innhold, og appen skal fortsette å kjøre (AD-6).

## Invariants & Boundaries

- Binding invariants: `NFR-1`, `NFR-2`, `NFR-3`
- Must not change: Testbrukeren er en vanlig konto som kan slettes og kommer tilbake ved neste oppstart (arkitekturen).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-5 | Tom database | Testbrukeren logger inn og har én analyse | node:test |
| FR-5 | Slett eksempelanalysen, start på nytt | Den finnes igjen | node:test |
| NFR-1 | Søk i `app.db` etter en linje fra `cv.txt` | Ingen treff | node:test |
| NFR-1 | Kryptert felt kopiert til annen analyse-id | Feil ved dekryptering | node:test |
| NFR-2 | Start uten `ENCRYPTION_KEY` | `data/encryption.key` finnes med 0600 | node:test |
| NFR-2 | `ENCRYPTION_KEY=abc`, og en nøkkel på 16 byte | Exit-kode 1, norsk melding, ingen stack trace og ikke nøkkelen i loggen | node:test (barneprosess) |
| NFR-1 | Data kryptert med én gyldig nøkkel, appen startet med en annen | `GET /api/analyser/:id` gir 500 `kan_ikke_lese_data`, og `/api/meta` svarer fortsatt | node:test |

Verify: Start appen med tom `DATA_DIR`, logg inn med testbrukeren fra README og hent eksempelanalysen via `GET /api/analyser`.

## References

- parent — .docs/planning-artifacts/tickets/epic-innlogging-og-kryptert-lagring/epic-innlogging-og-kryptert-lagring.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-6; Data model; Structural seed and operations, Testbrukeren)
- decisions — .docs/planning-artifacts/decisions.md (punkt 7)

## Notes

- Decision: 2026-12-10 — Trenger 1-2 fordi Playwright settes opp der. Alle stories etter 2-2 får dermed Playwright (parallell sprintplan).
- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 14: feil krypteringsnøkkel gir en tydelig feil, ikke krasj (arkitektur 1.2, AD-6).
