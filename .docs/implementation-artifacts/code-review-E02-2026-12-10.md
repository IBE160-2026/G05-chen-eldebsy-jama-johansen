---
title: "Code review E02 Innlogging og kryptert lagring (2-1, 2-2, 2-3)"
dato: 2026-12-10
reviewer: David Chen (med Claude, bmad-code-review)
bygget_av: Mahad H Jama
commits: c871da8..6ba082a (23 commits, uten commitene for 3-1 som ligger imellom)
status: rettet, må avgjøres venter på gruppa
---

# Code review E02 Innlogging og kryptert lagring

## Slik ble det gjort

- H5-gjennomgang som for E01, med de samme fire uavhengige reviewerne.
- Diffen var de 23 commitene for E02, tatt én og én i rekkefølge (3431 linjer). Commitene for 3-1 som ligger imellom, var ikke med.
- Fasiten var storyene 2-1, 2-2 og 2-3 med verifiseringstabellene, PRD-en og arkitekturen.
- Hvert funn er sjekket mot koden på HEAD (6676d23).
- Appen lytter bare på 127.0.0.1 (AD-13). Funn som krever en angriper på nettet (tjenestenekt, å sperre testbrukeren med vilje), er derfor vurdert som lave.
- `npm test` var grønn før gjennomgangen: 196 av 196.

**Oppsummert:** 1 må avgjøres, 5 skal rettes, 1 utsatt, 20 avvist.

## Må avgjøres (gruppa)

- [ ] **A1 – Et nøkkelbytte ødelegger hele historikken, og testbrukeren blir aldri reparert.** [lib/crypto.js:75-80, lib/analyses.js:47-52, lib/seed.js:23, README.md]
  - `ENCRYPTION_KEY` brukes uten å se om `data/encryption.key` allerede har en annen nøkkel.
  - Et realistisk tilfelle: sensor kjører Docker uten `.env`, og nøkkelfila havner i volumet. Senere legger sensor inn `ENCRYPTION_KEY` for å prøve Claude.
  - Da kan ingen gamle rader leses, og `GET /api/analyser` gir 500 for *hele* lista. Det gjelder også nye analyser, så brukeren kan ikke finne eller slette de ødelagte radene.
  - `seed()` ser bare at eksempelanalysen finnes (`harKilde`), så testbrukerens historikk gir 500 for godt.
  - README sier at API-et svarer 500 «for dem» (de gamle). Det stemmer ikke med koden.
  - **Alternativer:**
    - (a) Stopp oppstarten med én linje når `ENCRYPTION_KEY` og en eksisterende nøkkelfil ikke er like (som AD-6 for ugyldig nøkkel).
    - (b) La lista hoppe over eller merke rader som ikke kan leses, og la seedingen legge inn eksempelanalysen på nytt når den ikke kan leses. Det endrer API-et, så det må tas med E06/6-1.
    - (c) Bare rett README-en.
  - **Anbefalt:** (a) nå og (b) i 6-1. (a) er liten og stopper feilen før data blir uleselige. (b) gjør at appen tåler at det skjer likevel.

## Skal rettes

David sa ja til å rette alle (2026-12-10). Hvert punkt har en test som ble rød før rettelsen eller når koden ble brutt med vilje, og en egen «Fiks:»-commit. Etterpå: `npm test` 209 av 209, Playwright 21 av 21, og `docker compose up --build` ble `healthy` både uten `.env` og med en `.env` med tomme `HOST=`, `PORT=` og `DATA_DIR=`.

- [x] **R1 (middels) – Sperren etter 5 feil kan omgås med samtidige forsøk (FR-8).** Rettet i dee8435. [lib/routes/auth.js:33-41]
  - `erSperret` sjekkes før scrypt, som er asynkron. `registrerFeil` kjører først etterpå.
  - Mange forsøk som sendes samtidig, kommer derfor alle forbi sjekken.
  - **Retting:**
    - Registrer forsøket før passordet sjekkes, og nullstill ved riktig passord.
    - Test: 10 samtidige feil forsøk skal gi 429 på de som kommer etter grensen.
  - Kilde: edge-case-hunter.
- [x] **R2 (middels) – Ingen test viser at `server.js` rydder utløpte sesjoner ved oppstart (NFR-6, AD-7).** Rettet i 1fa04fd. [server.js:47]
  - Linja `startRydding()` kan fjernes uten at noen test blir rød.
  - **Retting:** et tilfelle i `oppstart.test.js` med en sesjon som er 9 timer gammel. Etter «kjører på» skal den være borte.
  - Kilde: verification-gap og intent-alignment.
- [x] **R3 (middels) – Testen sjekker ikke at ryddingen skjer hver time.** Rettet i 22d234c. [lib/sessions.js, test/unit/sessions.test.js:96-109]
  - Tidtakeren kunne gjort ingenting, og testen ville vært grønn.
  - **Retting:** bruk `t.mock.timers`, la en sesjon utløpe etter oppstart, `tick` én time, og sjekk at den er borte.
  - Kilde: verification-gap.
- [x] **R4 (lav) – `/` med en utløpt sesjon viser ikke M15.** Rettet i c31808e. [lib/pages.js:81]
  - De beskyttede sidene sender til `/logg-inn?utlopt=1`, men `/` sender alltid til `/logg-inn`.
  - Sesjonen slettes på denne forespørselen, så meldingen kommer aldri.
  - **Retting:** samme sjekk av `req.sesjonUtlopt` som på linje 50, med test.
  - Kilde: edge-case-hunter.
- [x] **R5 (lav) – README overdriver sperren.** Rettet i 6df4f4c. [README.md:51]
  - README sier «må du vente 15 minutter».
  - Sperren varer egentlig til 15 minutter etter den *første* feilen i vinduet, ofte kortere.
  - **Retting:** skriv det presist.
  - Kilde: edge-case-hunter.

## Utsatt (ført i issues.md)

- [x] **U1 – `lesSikkert` fanger bare feil i synkrone handlere.** [lib/routes/analyser.js:17-25] Handlerne er synkrone i dag, så det virker. Når en handler blir `async` (4-1, 6-1), må wrapperen bli `async` og bruke `await`, ellers blir `DekrypteringsFeil` en uhåndtert promise.

## Avvist

| Funn | Hvorfor avvist |
|---|---|
| `sist_aktiv` er `NULL` og gir NaN | Kolonnen fylles alltid av appen. |
| PUT og PATCH slipper Origin-sjekken | Det finnes ingen slike ruter. Tas når en kommer. |
| Origin som mangler, gir 403 | Strengere enn ordlyden, men med vilje. Nettlesere sender Origin på POST og DELETE. |
| D3 håndheves bare i nettleseren | Slik storyen er skrevet. API-et krever sesjon og riktig Origin. |
| En lenke med `?slettet=1` eller `?utlopt=1` viser M18 eller M15 | Lavt, og ingen data endres. |
| Gammel sesjon blir liggende ved ny innlogging i samme nettleser | Lavt. Den utløper etter 8 timer og ryddes. |
| Utlogging med utløpt sesjon gir 401 | Ufarlig. Klienten sender videre, og cookien er ugyldig. |
| Hvem som helst kan sperre testbrukeren | Appen lytter bare på 127.0.0.1. |
| Ingen grense for samtidige scrypt-kall | Samme grunn: bare lokalt. |
| Ingen øvre lengde på e-post og passord | Lavt. Bare lokalt, og JSON-grensen er 100 kB. |
| Sperretelleren kan vokse | Lavt. Den ryddes etter 15 minutter. |
| Felles teller for forespørsler uten e-post | Ufarlig. |
| To samtidige oppstarter (EEXIST) | Én container. Kan ikke skje i Docker. |
| `opprett` gir `null` i seedingen | Bare med to prosesser på samme database. |
| Ødelagt hash gir 500 | Raden lages alltid av appen. |
| Eksisterende nøkkelfil sjekkes ikke for 0600 | Fila lages med 0600 og endres ikke av appen. |
| `timingSafeEqual` sjekkes som kildetekst | Storyen sier «gjennomlesing i code review». Lest og funnet i orden. |
| FR-5 testes med `seed()` og ikke med oppstarten | `testbruker.spec.js` går gjennom selve oppstarten. |
| Menyen står både i `pages.js` og i HTML | Lavt. Tas med 6-2. |
| `.btn-danger` mangler hover, og fargene står utenfor tokenlista | Det finnes en felles `:focus-visible` (app.css:71). Resten er kosmetisk og tas i 7-1. |
