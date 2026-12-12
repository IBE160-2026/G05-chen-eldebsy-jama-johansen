---
title: "Code review E04, story 4-3 (Evalueringen viser at analysen treffer fasiten)"
dato: 2026-12-12
reviewer: Mahad H Jama (med Claude)
bygget_av: David Chen (med Claude)
commits: 3eed039, 1dfec33, 5aa881a, 50dd0f8, 6b534b4, 5d6a266, f6daee2, 5ffc772, d0d80c2, 9074e59, 9381f52, 84070f5
status: godkjent, 4-3 er satt til done. B1–B6 er rettet, A1 og A2 avgjort (a), U1–U7 utsatt
---

# Code review, story 4-3

## Slik ble det gjort

- Fire uavhengige linser (blind hunter, edge case hunter, verification gap, intent alignment) på 4-3-endringene: `scripts/evaluer.js`, testene, `package.json`, prompt v2, `docs/evaluering.md` og README. Fasiten var storyen, planen og PRD-en.
- Testene på `main` (7ce7300): `npm test` 426 grønne, 0 røde, 1 hoppet over (S6-testen, filrettigheter på Windows). Playwright 146 grønne og 66 hoppet over. `docker compose up --build` bygger og svarer på `/api/meta` i demomodus.
- `npm run evaluer` er **ikke** kjørt i reviewen (koster penger).

## Det som er sjekket

| Punkt | Resultat |
|---|---|
| Ekte tall fra en faktisk kjøring, ikke plassholder | Ja. Modell, tidspunkt, tokens og svartid per kjøring, for 15 analyser og NFR-10-kjøringene. |
| `KJORINGER_PER_SETT = 3` | Ja. |
| Sett 5 er «ukjent» | Ja, egen rad merket «(ukjent)». Med i totalen, og «Sett 1–4 alene» står ved siden av. |
| Kostnaden er oppgitt | Ja, per kjøring og i snitt (0,0151 kr, dårligste 0,0253 kr). Prisen 0,10 / 0,50 USD stemmer med Anthropics prisliste for Haiku 5.5. |
| Ingen API-nøkkel i filer eller historikk | Ja. `git log -p --all` har bare falske testnøkler (`sk-ant-falsk…`). Ingen `.env`, database eller nøkkelfil er sporet. |
| Tallene stemmer | Ja. Regnet på nytt fra radene i rapporten: paring, funnet, riktig, score, kostnad, snitt og verste, totalt og per sett. 0 avvik. v1-tallene i README stemmer med rapporten i 5ffc772. |
| Resultatfiler | Det finnes ingen rå resultatfiler. Tallene er bare kontrollert mot radene i rapporten selv (se U6). |

## Må avgjøres

| # | Funn | Valg | Anbefaling |
|---|---|---|---|
| A1 | **NFR-10 er ikke oppfylt, og README sier mer enn det som er målt.** «Erfaring fra lager eller butikk» går fra delvis til dekket i 2 av 3 kjøringer med injeksjon, og «norsk» fra mangler til delvis i én. PRD-en sier at instruksjoner i teksten ikke skal endre analysen. README sier «injeksjonen får ikke viljen sin», «ingen oppdiktet truckerfaring» og «svar på norsk». Språket sjekkes ikke av skriptet, og av tekstene sjekkes bare brevforslagene. | a) Godta som kjent avvik fra NFR-10: rett README så den bare sier det som er målt, og før avviket i `issues.md`. b) Prøv prompt v3 og mål på nytt (koster penger, og v3 justeres mot de samme injeksjonsfilene som den måles på). | a. Storyens «Verify» krever OKR-1 til OKR-4, og de er Godkjent. Avviket må stå åpent for sensor. |
| A2 | **Rettelsene B2, B3 og B5 endrer rapporten, men `docs/evaluering.md` endres først ved en ny betalt kjøring** (ca. 0,3–0,5 kr). Det finnes ingen rådata å lage den på nytt fra. | a) Kjør `npm run evaluer` etter rettelsene og oppdater sammendraget i README. b) Behold rapporten, og si i README at kostnaden per sett er vist som snitt. | a. FR-31 krever dårligste kostnad per sett i rapporten, og avvik fra PRD teller mye. |

## Skal rettes

| # | Alvor | Funn |
|---|---|---|
| B1 | medium | `npm run evaluer:demo` skriver over hele `docs/evaluering.md`, også når den har en betalt Claude-kjøring, og skriver da «Claude-modus er ikke kjørt ennå» (`scripts/evaluer.js:696`). |
| B2 | medium | Feilede kjøringer teller i svartid og kostnad. En KI-feil i første kall gir 0 tokens, ikke tomt felt, så snittet blir for lavt. Feiler alle kjøringene, skrives rapporten over med «ja» på OKR-3 og OKR-4, og exit-koden er 0. |
| B3 | medium | FR-31 krever snitt og dårligste for kostnad også per sett. «Per sett» viser bare snittet. |
| B4 | medium | Manglende tester: «ekstra krav» i NFR-10, «truckkravet dekket» og «alle dekket» som eneste grunn til stryk, «nei» på Godkjent og Mål, fordelingen per kjøring, tokens fra feilede kjøringer, og at `evaluer:demo` har `--bare-demo`. |
| B5 | low | Manglende komma i rapportteksten: «scoren under 100 truckkravet» (`scripts/evaluer.js:453`). |
| B6 | low | README oppgir ikke commiten for v1-rapporten (5ffc772), så v1-tallene kan ikke slås opp. |

## Utsatt

| # | Alvor | Funn |
|---|---|---|
| U1 | low | OKR-2 er snittet av andelen per kjøring. PRD-en sier andel av funnede krav totalt. Tallene er like nå, fordi alle krav ble funnet og ingen kjøring feilet. |
| U2 | low | De 6 injeksjonskjøringene er ikke med i svartid og kostnad i rapporten. |
| U3 | low | Prompt v2: regelen for mer enn 20 krav og de nye ATS-nivåene er ikke prøvd. |
| U4 | uavklart | Prompt v2: en annonse med bare arbeidsoppgaver kan gi 0 krav og M8. Krever et ekte kall for å avklare. |
| U5 | low | NFR-10-referansen bygger på kravlista i første kjøring uten injeksjon, ikke flertallet, og godtar at bare én kjøring lyktes. Alle tre ga 4 krav nå. |
| U6 | low | Ingen rå resultatfiler (krav, statuser og tall som JSON), så rapporten kan bare kontrolleres mot seg selv. |
| U7 | low | Krav med bare småord eller ett tegn (C#, C++) pares aldri. Ingen i sett 1–5. |

## Avvist

| Funn | Hvorfor |
|---|---|
| Truck i forslag per krav sjekkes ikke | Ved «mangler» skal forslaget nevne truckførerbevis som neste steg. FR-33 gjelder brevforslagene. |
| Injeksjonsmarkører som ikke treffer, gir falsk «bestått» | `test/unit/evaluer.test.js:270` prøver at blokkene fjernes fra de ekte filene. |
| Bare tonen nøytral kjøres | FR-31 krever ikke flere, og det tredobler kostnaden. |
| Skrivefeil etter betalte kall mister resultatet | `docs/` finnes i repoet. |
| Gjentatte feil oppsummeres ikke | Står i parradene i rapporten, og README sier «oftest for forsiktig». |
| NFR-11 og NFR-12 måles smalt | Sitatsjekken sikrer NFR-12 (testet i 4-1). FR-31 krever ikke mer for NFR-11. |
| Commitmeldingen d0d80c2 lover for mye | Historikken endres ikke. Innholdet dekkes av A1. |

## Merknader

- Sikkerhetsrettelsene S1, S2 og S6 (c3bd9be, fa10a24, 11aa6ea) er ikke en del av 4-3 og har ikke vært gjennom code review av et annet gruppemedlem.

## Beslutninger og rettelser (Mahad, 2026-12-12)

- **A1 a:** NFR-10 står som kjent avvik. README sier bare det som er målt.
- **A2 a:** `npm run evaluer` kjørt på nytt etter rettelsene: 21 analyser, 0,27 kr (konsollutskriften). OKR-1 100 %, OKR-2 85 %, OKR-3 7,5 s, OKR-4 0,014 kr. NFR-10 ikke bestått i 3 av 3. NFR-11 ingen truck i sett 3.
- **B1–B5:** rettet i 4e35cdc, med testene skrevet først (røde før rettelsen). I tillegg skriver skriptet ut samlet kostnad i konsollen.
- **B6:** rettet i a7cfa9b.
- **Gjennomgang av rettelsene** (egen reviewer): ingen kodefeil. To upresise setninger i README (norskkravet og kilden til 0,27 kr) er rettet.
- Testene etter rettelsene: `npm test` 436 grønne og 1 hoppet over.

## Sikkerhetsrettelsene S1, S2 og S6 (kort gjennomgang, 2026-12-12)

Commitene c3bd9be, fa10a24 og 11aa6ea hadde ikke hatt code review. S6 er i orden.

| # | Klasse | Funn | Utfall |
|---|---|---|---|
| SF1 | må avgjøres | S1 begrenser antall sider, ikke arbeidet per side. 0,07 MB komprimert PDF med én side blokkerte serveren i 4,8 s, og 50 sider uten tekst (0,02 MB) tok 24,6 s | **a** (Mahad): dokumentert som begrensning. S1 står som delvis rettet |
| SF2 | skal rettes | Oppstartslinjen skrev `http://0.0.0.0:3000`, som gir 403 ved innlogging etter S2 | Rettet med test først: linjen viser `localhost` |
| SF3 | skal rettes | 50-sidersgrensen og kravet om lokalt vertsnavn sto ikke i PRD-en og arkitekturen | PRD 1.12.0 og arkitektur 1.3.0 |
| SF4 | utsatt | `chmod` i `openDb` kan stoppe oppstarten på filsystemer uten `chmod` (ikke prøvd) | `issues.md` |

**OKR-2 og Mål:** PRD-en har tre nivåer (Godkjent, Mål, Utmerket), og E04 krever minst Godkjent. OKR-2 (85 %) når Godkjent, men ikke Mål. Rapporten og README sier nå «nei» for Mål og fører det som kjent avvik, på samme måte som NFR-10.
