---
id: 1
type: story
title: "Ny bruker registrerer seg, logger inn og ut"
parent: epic-innlogging-og-kryptert-lagring
covers: ["FR-6", "FR-7", "FR-8", "FR-9", "FR-10"]
okrs: []
invariants: ["NFR-5", "NFR-6", "NFR-14"]
context:
  - .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md
  - .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md
  - .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
  - .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html
after: ["1.1"]
refined: true
hitl: false
risk: medium
---

# 2-1 Ny bruker registrerer seg, logger inn og ut

## Description

**Brukerhistorie:** Som student vil jeg lage en konto og logge inn og ut, så bare jeg ser analysene mine.

Sidene «Logg inn» og «Opprett konto», scrypt-hash, sesjoner i SQLite, sperre etter 5 feilede innlogginger, rydding av utløpte sesjoner og innloggingssjekk på beskyttede sider og ruter.

## Requirements

- **FR-6 — Ny konto:** NÅR en ny bruker sender gyldig e-post og passord på minst 8 tegn, skal `POST /api/registrer` opprette kontoen.
- **FR-6 — Kort passord:** HVIS passordet har færre enn 8 tegn, SÅ skal appen avvise det med M10.
- **FR-6 — Ugyldig e-post:** HVIS e-postadressen er ugyldig, SÅ skal appen avvise den med M9.
- **FR-6 — Finnes:** HVIS e-posten er registrert fra før, SÅ skal appen svare 400 med meldingen fra FR-6.
- **FR-7 — Rett inn:** NÅR registreringen lykkes, skal appen sette sesjonscookien og vise «Ny analyse».
- **FR-8 — Innlogging:** NÅR e-post og passord er riktige, skal `POST /api/logg-inn` sette sesjonscookien.
- **FR-8 — Feil:** HVIS passordet er feil eller e-posten ukjent, SÅ skal appen svare «Feil e-post eller passord».
- **FR-9 — Utlogging:** NÅR brukeren logger ut, skal appen slette sesjonsraden og cookien.
- **FR-10 — Sider:** HVIS en bruker uten gyldig sesjon åpner en beskyttet side, SÅ skal appen sende til `/logg-inn`.
- **FR-10 — API:** HVIS en bruker uten gyldig sesjon kaller en beskyttet rute, SÅ skal appen svare 401 uten data.
- **NFR-5 — Hash:** Appen skal lagre passord bare som scrypt-hash med 16 byte tilfeldig salt.
- **NFR-6 — Utløp:** HVIS sesjonen har vært uten aktivitet i 8 timer, SÅ skal appen sende til `/logg-inn` med M15.
- **AD-7 — Origin:** HVIS en POST eller DELETE kommer fra en annen origin, SÅ skal appen svare 403.
- **FR-8 — Sperre:** HVIS en e-post har hatt 5 feilede innlogginger i løpet av 15 minutter, SÅ skal `POST /api/logg-inn` svare `429 for_mange_forsok` med «For mange feilede innlogginger. Vent 15 minutter og prøv igjen.», også med riktig passord og også for ukjent e-post (PRD 1.10, AD-7).
- **NFR-5 — Sammenligning:** Appen skal sammenligne passordhashen med `crypto.timingSafeEqual` (AD-7).
- **NFR-6 — Rydding:** Appen skal slette utløpte sesjoner automatisk ved oppstart og deretter hver time (AD-7).

## Invariants & Boundaries

- Binding invariants: `NFR-5`, `NFR-6`, `NFR-14`
- Must not change: Cookien har `HttpOnly` og `SameSite=Lax`. Databasen lagrer bare SHA-256 av tokenet (AD-7).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| FR-6 | Passord på 7 og 8 tegn | M10 / 201 | node:test |
| FR-6 | `ola@` | M9 | node:test |
| FR-6 | Samme e-post to ganger | 400 med FR-6-teksten, samme statuskode som andre avvisninger | node:test |
| FR-7 | Registrering i nettleseren | «Ny analyse» vises | Playwright |
| FR-8 | Feil passord og ukjent e-post | Samme melding | node:test |
| FR-9 | Utlogging + «tilbake» | «Logg inn» vises | Playwright |
| FR-10 | `GET /api/analyser` uten cookie | 401 uten data | node:test |
| NFR-5 | Rad i `brukere` | Starter med `scrypt$`, inneholder ikke passordet | node:test |
| NFR-6 | `sist_aktiv` 8 t + 1 min tilbake | 302 til `/logg-inn?utlopt=1`, M15 | node:test |
| FR-8 | 5 feil passord, så riktig passord | 429 og sperremeldingen | node:test |
| FR-8 | 5 feil med en ukjent e-post | Samme 429 og melding | node:test |
| FR-8 | 15 min etter første feil (falske tidtakere) | Riktig passord gir 200 | node:test |
| FR-8 | Sperret innlogging i nettleseren | Meldingen i feilboksen, passordfeltet er tomt | Playwright |
| NFR-5 | `lib/users.js` | Hashene sammenlignes med `timingSafeEqual` | Gjennomlesing i code review |
| NFR-6 | `Set-Cookie` etter innlogging | `HttpOnly`, `SameSite=Lax` og `Path=/` | node:test |
| NFR-6 | Sesjon med `sist_aktiv` 9 t tilbake, så ryddejobben | Raden er borte | node:test |

Verify: Registrer en ny bruker, se «Ny analyse», logg ut, trykk «tilbake» og se «Logg inn».

## References

- parent — .docs/planning-artifacts/tickets/epic-innlogging-og-kryptert-lagring/epic-innlogging-og-kryptert-lagring.md, section Requirements
- architecture — .docs/planning-artifacts/arch-spine-cv-assistent/arch-spine-cv-assistent.md (AD-7; API; Security and privacy)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#key-flows (Flow 1)
- design — .docs/planning-artifacts/ux-system-cv-assistent/EXPERIENCE.md#meldingstekster
- design — .docs/planning-artifacts/ux-system-cv-assistent/DESIGN.md
- design — .docs/planning-artifacts/ux-system-cv-assistent/mockups/kjerneflyt.html

## Notes

- Decision: 2026-12-10 — Krav fra vår steg-for-steg-guide, steg 14 og 18: innloggingssperre (PRD 1.10, FR-8), `timingSafeEqual`, test av cookie-flaggene og automatisk rydding av utløpte sesjoner (arkitektur 1.2, AD-7).
