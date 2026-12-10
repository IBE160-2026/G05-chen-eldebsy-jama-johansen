---
title: "Ny bruker registrerer seg, logger inn og ut"
ticket: 1
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 2-1

Planen ble godkjent av Mahad H Jama 2026-12-10, før koden ble skrevet. Testene ble skrevet først og sett røde.

## Filer

- `lib/messages.js`: tekstene fra EXPERIENCE.md for FR-6, FR-8, sperren, M9, M10 og M15, og svarene ved 401, 403 og 400
- `lib/validate.js`: regler for e-post og passord (minst 8 tegn), og normalisering av e-post (små bokstaver, uten mellomrom)
- `lib/users.js`: scrypt med N = 2^15, r = 8, p = 1, 16 byte salt og 64 byte nøkkel. Sammenligning med `timingSafeEqual`, og dummy-hash for ukjent e-post
- `lib/sessions.js`:
  - token på 32 byte, og bare SHA-256 i databasen
  - 8 t utløp, og `sist_aktiv` oppdateres høyst én gang i minuttet
  - rydding ved oppstart og hver time (`unref`)
  - sperre (5 feil per 15 min) i et `Map`
- `lib/auth.js`: cookien `sid`, sesjonsmiddleware, `krevInnlogging` og Origin-sjekk (AD-7)
- `lib/routes/auth.js`: `POST /api/registrer`, `/api/logg-inn` og `/api/logg-ut`
- `lib/app.js`: `express.json` (100 kB). Alle `/api` unntatt `meta`, `registrer` og `logg-inn` krever sesjon. Ugyldig JSON gir 400
- `lib/pages.js`:
  - beskyttede sider gir 302 til `/logg-inn`, eller til `?utlopt=1`
  - M15 settes inn i HTML-en
  - `/` går til `/ny-analyse` med sesjon
- `lib/routes/meta.js`: `innlogget` er ekte
- `server.js`: `startRydding()`
- `public/logg-inn.html` og `public/registrer.html` med skjemaene fra mockupen
- `public/js/logg-inn.js`, `public/js/registrer.js`, `public/js/felles/skjema.js` og `public/js/felles/logg-ut.js`
- `public/css/app.css`: felt, knapp, feilboks og infoboks
- Tester:
  - nye: `test/unit/users.test.js`, `sessions.test.js`, `validate.test.js`, `test/api/auth.test.js` og `test/e2e/konto.spec.js`
  - endret: `pages.test.js`, `meta.test.js`, `banner.spec.js` og `test/helpers/start-app.js`

Ingen nye pakker.

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-6 Passord på 7 og 8 tegn | `auth.test.js`, `validate.test.js` | M10 / 201 |
| FR-6 `ola@` | `auth.test.js`, `validate.test.js` | M9 med `felt: "epost"` |
| FR-6 Samme e-post to ganger | `auth.test.js` | 400 `konto_ikke_opprettet` med FR-6-teksten, uten cookie. Samme statuskode som M9 og M10 |
| FR-7 Registrering i nettleseren | `konto.spec.js` | «Ny analyse» vises |
| FR-8 Feil passord og ukjent e-post | `auth.test.js` | Samme 401 og «Feil e-post eller passord» |
| FR-9 Utlogging + «tilbake» | `auth.test.js`, `konto.spec.js` | Raden og cookien er borte. «Tilbake» viser «Logg inn» |
| FR-10 `GET /api/analyser` uten cookie | `auth.test.js` | 401 `ikke_innlogget` uten data. Det samme gjelder alle beskyttede ruter i arkitekturen og de tre beskyttede sidene (302) |
| NFR-5 Rad i `brukere` | `users.test.js` | Starter med `scrypt$` og inneholder ikke passordet |
| NFR-6 `sist_aktiv` 8 t + 1 min tilbake | `auth.test.js`, `sessions.test.js` | 302 til `/logg-inn?utlopt=1`, og siden har M15. Raden er slettet |
| FR-8 5 feil passord, så riktig | `auth.test.js` | 429 `for_mange_forsok` og sperremeldingen |
| FR-8 5 feil med ukjent e-post | `auth.test.js` | Samme 429 og melding |
| FR-8 15 min etter første feil (falske tidtakere) | `auth.test.js`, `sessions.test.js` | Riktig passord gir 200 |
| FR-8 Sperret innlogging i nettleseren | `konto.spec.js` | Meldingen står i feilboksen, passordfeltet er tomt og e-posten står igjen |
| NFR-5 `timingSafeEqual` | Gjennomlesing av `sjekkHash` i `lib/users.js` (og et søk i `users.test.js`) | Brukes |
| NFR-6 `Set-Cookie` etter innlogging | `auth.test.js` | `HttpOnly`, `SameSite=Lax` og `Path=/` |
| NFR-6 Sesjon med `sist_aktiv` 9 t tilbake, så ryddejobben | `sessions.test.js` | Raden er borte, og den ferske står igjen |
| AD-7 Origin | `auth.test.js` | Annen origin eller manglende Origin på POST og DELETE gir 403 |

`npm test`: 130 av 130 grønne. `npm run test:e2e`: 15 av 15 grønne. Docker: `docker compose up --build`, registrering (201), `down` og `up`. Innloggingen gir 200 med cookie-flaggene, og raden i `brukere` har en `scrypt$`-hash.

## Avvik og ting å vite

- Epicen E02 hadde sperren mot gjetting som non-goal. PRD 1.10 og storyen krever den, så epicen er rettet. Godkjent av Mahad.
- «Logg inn» og «Opprett konto» sjekker ikke input i nettleseren først. De viser meldingen fra serveren, så tekstene bare står i `lib/messages.js`. EXPERIENCE.md krever sjekk i nettleseren bare for «Ny analyse». Godkjent av Mahad.
- En ukjent `/api`-rute gir nå 401 uten sesjon og 404 med sesjon (Consistency conventions, Tilgang). `meta.test.js` er endret.
- En POST eller DELETE uten `Origin` gir 403. Nettlesere sender `Origin` på POST og DELETE med `fetch`, og testhjelperen gjør det samme.
- Sperretelleren telles ikke opp mens e-posten er sperret, så sperren varer 15 minutter fra første feil og blir ikke forlenget.
- `personvern.html` viser fortsatt bare menyen for utlogget bruker. «Dine data» og menyen for innlogget bruker kommer i 2-3 og 6-2.
- 2-2 (testbrukeren) kan bruke `createUsers(db).opprett()` i `lib/seed.js`.
