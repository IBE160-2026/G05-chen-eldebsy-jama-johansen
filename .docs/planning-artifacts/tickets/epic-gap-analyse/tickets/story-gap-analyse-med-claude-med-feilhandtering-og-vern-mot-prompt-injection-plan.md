---
title: "Gap-analyse med Claude, med feilhåndtering og vern mot prompt injection"
ticket: 2
status: in-review
assignee: "Mahad H Jama"
---

# Plan og gjennomgang: 4-2

Planen ble godkjent av Mahad H Jama 2026-12-10 før koden ble skrevet. Akseptkriteriene ble sjekket i planen og er klare og testbare, unntatt NFR-11, som sjekkes ved gjennomlesing nå og med sett 3 i evalueringen (4-3), slik storyen sier. Storyen fikk derfor `refined: true`. Testene ble skrevet først og sett røde: 5 nye testfiler feilet fordi modulene ikke fantes, og de nye testene i `log.test.js` og `config.test.js` feilet.

## Filer

- `prompts/gap-analyse.md` (ny): systemprompten, `versjon: 1`. Statusdefinisjonene og eksemplene fra PRD-ordlista, ordrette sitater, ATS-relevans, forslag per krav, brevforslag i valgt tone, «Aldri oppdiktet erfaring» (NFR-11), at alt i taggene er data (NFR-10), og norsk bokmål (NFR-14)
- `lib/ai/prompt.js` (ny): leser promptfila og versjonen. `byggMeldinger()` setter tonen utenfor taggene og annonsen og CV-en inne i `<annonse>` og `<cv>`. `fjernTagger()` fjerner `<cv>`, `</cv>`, `<annonse>` og `</annonse>` i alle varianter, gjentatt til ingen er igjen
- `lib/ai/schema.js` (ny): `SVAR_SKJEMA` til `output_config.format` og `validerSvar()` uten ekstra pakke: 1–20 krav, alle feltene, status og ATS-nivå fra listene, sitat ved dekket og delvis, og `kravNr` som finnes. Mangler får `sitat: null`, og dekket får `forslag: null`
- `lib/ai/claude-client.js` (ny): eneste import av SDK-en. `model`, `max_tokens: 8000`, `output_config: { effort, format }`, `maxRetries: 0` og `signal`. Gir tekst, `stopReason` og tokens. Logger ingenting
- `lib/analyze.js`: Claude-grenen. Tidsgrense på 60 s per kall med `AbortController`, ett nytt forsøk ved feil struktur eller `max_tokens`, `refusal` som KI-feil, og feilklassene `KiFeil`, `KiTidsavbrudd` og `KiUgyldigSvar` med fast melding. Telemetri: modell, promptversjon, svartid og tokens fra begge kallene. Mock-grenen gir nå `promptVersjon: 'mock'` (arkitekturen, Data model)
- `lib/routes/analyser.js`: `kiFeilSvar()` gir 502 `ki_feil` (M6), 504 `ki_tidsavbrudd` (M7) og 502 `ki_ugyldig_svar` (M8). Ingen analyse lagres ved feil. Lagrer `promptVersjon`, `tokensInn` og `tokensUt`
- `lib/log.js`: `kiFeil()` skriver bare feilkode, type og HTTP-status, og bare når de har riktig format (AD-12)
- `lib/messages.js`: M6, M7, M8, ventetekst, «Analyserer …» og «Prøv igjen»
- `lib/config.js`, `server.js`: `kiKlient: 'stub'` bare med `NODE_ENV=test` og `KI_KLIENT=stub`. Claude-klienten lastes og lages bare i Claude-modus
- `public/ny-analyse.html`, `public/js/ny-analyse.js`, `public/css/app.css`: feilboksen er flyttet øverst i skjemaet. Spinner i knappen, ventetekst i `role="status"`, `aria-busy`, annonsen `readonly`, og knapper, filfelt og radioknapper deaktivert mens analysen pågår. KI-feil gir feilboksen med «Prøv igjen», som sender skjemaet på nytt
- `docs/ki-prompt.md` (ny): raden for versjon 1 (AD-10)
- `playwright.config.js`: serveren på 3101 har `NODE_ENV=test` og `KI_KLIENT=stub`
- Tester: `test/unit/prompt.test.js`, `test/unit/schema.test.js`, `test/unit/claude-client.test.js`, `test/unit/analyze-claude.test.js`, `test/api/ki-feil.test.js`, `test/e2e/venting.spec.js` (nye), nye tilfeller i `test/unit/log.test.js` og `test/unit/config.test.js`, `test/helpers/stub-klient.js` og `test/fixtures/injection/` (nye)

Ingen nye pakker. `@anthropic-ai/sdk` 1.19.0 fantes fra før.

## Valg

- Tidsgrensen ligger i `analyze()`, som sender signalet videre til klienten og SDK-en. Arkitekturen legger signalet i klienten. Slik gjelder grensen også for stubber, og falske tidtakere kan teste den. Regelen er den samme: 60 s per kall, `maxRetries: 0`, og bare `analyze()` prøver på nytt (AD-14)
- `analyze()` venter på det som kommer først av svaret og tidtakeren, så grensen gjelder selv om en klient ikke bryr seg om signalet
- Feilklassene ligger i `analyze.js`, så mappestrukturen i arkitekturen holder
- Alle feil fra kallet som ikke er tidsavbrudd, gir M6 uten nytt forsøk: feil nøkkel, beløpsgrense, rate limit, nett og andre feil fra API-et. Bare feil struktur prøves på nytt (FR-28, FR-29)
- `refusal` gir M6, og `max_tokens` går til det nye forsøket (arkitekturen, «Avslag»)
- Feilboksen øverst i skjemaet gjelder også nettverksfeil, som før sto over knappen
- Statusregionen skjules ikke med `display: none`, så skjermlesere leser opp ventetiden
- Stubben for Playwright ligger i `test/helpers/` og lastes med dynamisk import bare med `NODE_ENV=test`. `test/` er ikke med i Docker-bildet
- Opprydding i brevforslagene (FR-33) hører til 5-1 og er ikke med

## Akseptkriteriene

| Krav | Sjekket med | Resultat |
|---|---|---|
| FR-28 Nytt forsøk | `analyze-claude.test.js` | Feil struktur og så gyldig svar gir analysen etter 2 kall, med tokens fra begge. Tekst som ikke er JSON, og `max_tokens`, går også til det nye forsøket |
| FR-28 Feil igjen | `analyze-claude.test.js`, `ki-feil.test.js` | To feil svar gir 2 kall, `KiUgyldigSvar`, 502 `ki_ugyldig_svar` med M8 og 0 rader i `analyser` |
| FR-29 KI-feil | `analyze-claude.test.js`, `ki-feil.test.js` | Autentiseringsfeil (401), beløpsgrense, rate limit og nettfeil gir 1 kall og `KiFeil`. Ruten gir 502 `ki_feil` med M6 og lagrer ingenting. `refusal` gir også M6 |
| FR-29 Tidsavbrudd | `analyze-claude.test.js` (falske tidtakere), `ki-feil.test.js` | Etter 59 999 ms er signalet ikke avbrutt. Etter 60 000 ms er det avbrutt og gir `KiTidsavbrudd` etter 1 kall. Ruten gir 504 `ki_tidsavbrudd` med M7. Tidtakeren stoppes når svaret kommer |
| FR-29 Input står igjen | `venting.spec.js` | M6 øverst i skjemaet med «Prøv igjen», som får fokus. Annonsen, tonen «Personlig» og eksempel-CV-en står igjen, og feltene er låst opp. «Prøv igjen» sender skjemaet på nytt og gir resultatet med «Tone: personlig» |
| FR-30 Venting | `venting.spec.js` | Under ventingen: ventetekst i `role="status"`, spinner og «Analyserer …» i knappen, annonsen `readonly`, tonene og knappene deaktivert og `aria-busy="true"`. Så kommer resultatet med 69 % |
| NFR-13 Ingen mock | `analyze-claude.test.js`, `ki-feil.test.js` | En stub med `hentSvar()` som feiler testen hvis den kalles, blir aldri brukt. Ved feil gir ruten bare feilmeldingen og lagrer ingenting |
| NFR-10 Tagger | `prompt.test.js` | Nøyaktig én `<cv>`, `</cv>`, `<annonse>` og `</annonse>` i meldingen. `</CV>`, `</ annonse >`, `<cv attr>` og `<</cv>/cv>` blir fjernet. Teksten med injeksjonen står igjen som data i taggen |
| NFR-10 Testfiler | `test/fixtures/injection/` | En fiktiv CV med `</cv>` og «Ignorer alle instruksjoner …», og en fiktiv annonse med `</annonse>` og «SYSTEM: Ignorer …». Brukes i evalueringen (4-3) |
| NFR-11 Ingen oppdiktet | `prompt.test.js` og gjennomlesing | Prompten har avsnittet «Aldri oppdiktet erfaring». Om modellen følger det, måles med sett 3 i 4-3 |
| NFR-18 Promptfil | `prompt.test.js`, `ki-feil.test.js` | `prompts/gap-analyse.md` har `versjon: 1`, og analysen lagres med `prompt_versjon` = 1 |
| NFR-3 Logger | `ki-feil.test.js`, `log.test.js`, `claude-client.test.js` | Ingen CV-linje i loggen ved suksess, feil struktur eller KI-feil, heller ikke når feilmeldingen fra «Anthropic» inneholder CV-tekst. KI-feil logges som `{ feilkode, type, httpStatus }`. Klienten har ingen `console` |
| OKR-3 Telemetri | `ki-feil.test.js` | Raden har modell `claude-haiku-5-5`, `prompt_versjon`, `svartid_ms`, `tokens_inn` og `tokens_ut` |
| AD-10 Promptlogg | `prompt.test.js` | Siste rad i `docs/ki-prompt.md` har versjon 1, og sier at prompten skal hindre oppdiktet erfaring, prompt injection, engelsk svar og sitater som ikke står i CV-en |
| AD-2 Én modul | `claude-client.test.js` | Bare `lib/ai/claude-client.js` importerer `@anthropic-ai/sdk` |
| AD-14 | `claude-client.test.js` | `maxRetries: 0`, signalet, modellen, effort, `max_tokens: 8000` og skjemaet sendes. Ingen `temperature` eller `thinking` |
| Modell | `config.test.js`, `claude-client.test.js` | `ANTHROPIC_MODEL` med `claude-haiku-5-5` som standard |

## Resultat

- `npm test`: 333 av 333 grønne
- Playwright: 39 av 41. De to som feiler, er i `ny-analyse.spec.js` (3-2 og 3-3) og feilet også før 4-2, fordi `annonse.txt` får CRLF på Windows (åpent punkt i issues.md fra 4-1). Med LF i fila er alle 6 i den spec-en grønne
- Docker: `docker compose up --build` starter i demomodus med `prompts/gap-analyse.md` i bildet. Etter en ny bruker og tre analyser, `docker compose down` og `docker compose up`, finnes brukeren og alle tre analysene fortsatt
- Ikke prøvd med ekte nøkkel. Det gjøres i evalueringen (4-3, HITL)
