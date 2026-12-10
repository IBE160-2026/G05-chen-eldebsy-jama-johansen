# Promptlogg: gap-analysen

Systemprompten ligger i [`prompts/gap-analyse.md`](../prompts/gap-analyse.md). Versjonen står i frontmatter (`versjon:`) og lagres på hver analyse (`prompt_versjon`), så vi vet hvilken prompt som ga hvilket svar (NFR-18, AD-10).

Hver endring i prompten øker versjonen og får en ny rad her, i samme commit som endringen. Endres prompt, modell eller effort, kjøres evalueringen (`npm run evaluer`, story 4-3) på nytt før innlevering. Prompten justeres bare mot sett 1–4. Sett 5 er «ukjent» og brukes bare til måling (PRD, R2).

**Fast oppsett rundt prompten** (endres ikke uten ny rad):

- Modell `claude-haiku-5-5` (fra `ANTHROPIC_MODEL`), effort `low` (fra `ANTHROPIC_EFFORT`), `max_tokens` 8 000.
- Strukturert svar med JSON-skjemaet i `lib/ai/schema.js` (`output_config.format`). Appen validerer svaret selv i tillegg.
- CV og annonse sendes bare inne i `<cv>` og `<annonse>`, og taggene fjernes fra input først (`lib/ai/prompt.js`).
- Koden har siste ord: sitatsjekk, nedjustering av status, match-score og «Uten tittel» (AD-3).

| Versjon | Dato | Hva prompten gjør og hva som er endret | Hvorfor den er bygd slik | Hva den skal hindre |
|---|---|---|---|---|
| 1 | 2026-12-10 | Første versjon. Finner kravene i annonsen i samme rekkefølge (1–20), setter status dekket, delvis eller mangler med definisjonene og eksemplene fra PRD-ordlista, og gir ordrett sitat, begrunnelse, ATS-relevans, forslag per krav, brevforslag i valgt tone og stillingstittel, alt i ett kall. Laget i story 4-2. | Statusdefinisjonene står ordrett fra PRD-en, så KI-en og fasiten bruker samme målestokk (OKR-2). «Velg det laveste ved tvil» fordi sitatsjekken bare kan senke statusen, ikke heve den. Ett kall med strukturert svar holder svartid og kostnad nede (OKR-3, OKR-4). Prompten gir ingen score, fordi koden regner den (FR-26). Ikke målt mot fasit ennå, det gjøres i 4-3. | Oppdiktet erfaring i forslag og brevforslag (NFR-11): eget avsnitt «Aldri oppdiktet erfaring». Prompt injection (NFR-10): alt i taggene er data, og instruksjoner der skal overses. Engelsk svar (NFR-14): alt skal være på norsk bokmål, også når input ber om noe annet. Sitater som ikke står i CV-en (NFR-12): sitatet skal kopieres tegn for tegn, og koden fjerner det ellers. |
