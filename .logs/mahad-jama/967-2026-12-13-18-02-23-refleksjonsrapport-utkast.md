# Refleksjonsrapport: utkast

## 2026-12-13 kl. 18:02 — Mahad Jama

### Oppgave
Første prompt:
```text
Du er redaktør for refleksjonsrapporten i IBE160. Du skriver struktur og faktadeler med kilder.
Refleksjonene skriver gruppemedlemmene selv. Ikke åpne eller vis .env.
FORMAT (fra Canvas): markdown, leveres på WISEflow. Følg malen reflection-report-template.md:
1 Gruppeinformasjon · 2 Utviklingsprosessen (2.1 oversikt, 2.2 arbeidsmetodikk, 2.3 teknologi,
2.4 faser) · 3 Utfordringer (3.1 tekniske, 3.2 samarbeid, 3.3 KI-spesifikke) · 4 Kritisk vurdering
av KI (4.1 fordeler, 4.2 begrensninger, 4.3 med/uten KI, 4.4 samlet) · 5 Etikk (5.1–5.5) ·
6 Teknologi (6.1–6.3) · 7 Konklusjon (7.1 lærdommer, 7.2 annerledes, 7.3 anbefalinger,
7.4 personlig refleksjon per medlem) · 8 Vedlegg. Lengde 3000–5000 ord.
FAGLÆRERS RÅD: KI kan skrive faktadeler (2.1, 2.3, 2.4, eksempler på KI-feil og forslag fra
loggene). Personlige deler skal være gruppas egne ord: oppgavefordeling, hvordan VI brukte KI,
VÅRE utfordringer, samarbeid, læring, avhengighet, med/uten KI, lærdommer, anbefalinger, 7.4.
Gruppa: G05, Mahad H Jama og David Chen. Hatem M Eldebsy og Emelie Klingstrøm Johansen står i
gruppa, men har ikke deltatt (skriv det nøytralt, som i README).
LES: docs/ki-bruk-og-kvalitetssikring.md, .logs/*/ (alle), code-review-*.md, sluttkontroll-*.md,
docs/evaluering.md, docs/sikkerhet.md, docs/brukertest.md, docs/ki-prompt.md, decisions.md,
docs/team-app-guide.html, CLAUDE.md og git log --format='%h %ad %an %s' --date=short.
GJØR:
1. Vis disposisjonen først og vent på mitt ja.
2. Skriv rapporten i docs/refleksjonsrapport.md. Faktadeler med kilder (commit-hash, logg).
3. Personlige deler: skriv «[SKRIVES AV MAHAD]» / «[SKRIVES AV DAVID]» med 2–3 hjelpespørsmål,
   og lim inn det vi allerede har skrevet selv i seksjon 4 i KI-loggen der det passer.
   Ikke dikt opp meninger for oss.
4. En ærlig del om det som ikke gikk etter planen, bare med kilder.
5. Tell ord til slutt.
AVSLUTT med «Standard avslutning» (commit «Dok: utkast refleksjonsrapport»).
```
Etter disposisjonen:
```text
Ja til disposisjonen, med disse endringene. Bruk malens undertitler ordrett:
5 Etiske implikasjoner: 5.1 Ansvar og eierskap · 5.2 Transparens · 5.3 Påvirkning på læring og
kompetanse · 5.4 Arbeidsmarkedet · 5.5 Datasikkerhet og personvern.
6 Teknologiske implikasjoner: 6.1 Kodekvalitet og vedlikehold · 6.2 Standarder og beste praksis ·
6.3 Fremtidig utvikling.
2.4 skal ha «Fase 1: Planlegging» og «Fase 2: Utvikling». Hva som ble gjort skriver du (KI).
«Hvordan brukte dere KI her?» er [SKRIVES AV …] – det skal vi svare på selv (faglærers råd).
I 5 og 6: skriv fakta fra repoet der det finnes (f.eks. hva som sendes til Anthropic, kryptering,
KI-merking i appen, linter/tester), men selve meningene er [SKRIVES AV …].
Slutt med «Ordantall: ca. X» (malen ber om det).
Punkt 2 (Hatem) og 3 (Davids sitat med […]): ja, som du foreslår. Merk Davids sitat
«[DAVID BEKREFTER]».
Skriv docs/refleksjonsrapport.md nå.
```

### Plan
- Lese kildene, vise disposisjonen og vente på ja.
- Skrive rapporten, kontrollere commit-hasher og lenker, føre KI-logg og README, teste, committe og pushe.

### Resultat
- `docs/refleksjonsrapport.md`, ca. 3200 ord (`b09e6a5`, `5ad791b`). Alle commit-hasher finnes, og de relative lenkene virker.
- `reflection-report-template.md` ble ikke funnet. Overskriftene er tatt fra promptene.
- Loggene ble lest uten «Oppgave»-delene, altså ikke de ordrette promptene. Code reviewene er ikke lest i sin helhet. Funnene er tatt fra loggene og KI-loggen seksjon 4.
- Ny rad i KI-loggen og en linje i README. `.env` ble ikke åpnet.
- `npm test`: 439 grønne, 1 hoppet over.

### Åpne punkter
- Mahad og David skriver feltene [SKRIVES AV …] i refleksjonsrapporten, fjerner hjelpespørsmålene og utkastboksen og oppdaterer ordantallet (3000–5000). Frist 15.12.
- David bekrefter det forkortede sitatet i 7.2 ([DAVID BEKREFTER]).
- Sammenligne overskriftene i rapporten med `reflection-report-template.md` før levering på WISEflow.
- Mahad fyller ut «Vår vurdering» i KI-loggen for refleksjonsrapporten.

## 2026-12-13 kl. 18:20 — Mahad Jama

### Oppgave
```text
Ikke åpne eller vis .env. Rediger docs/refleksjonsrapport.md slik:
1. Kort ned faktadelene til omtrent halvparten. Behold kilder. Personlige [SKRIVES AV]-felt og
   sitater fra seksjon 4 skal stå urørt.
2. Legg til «Context engineering» som eget underavsnitt i 2.2 (faglærer: rapporten skal vise
   hvordan vi fulgte prinsippene): CLAUDE.md med regler og sensorveiledning, beslutninger skrevet
   til fil (decisions.md, PRD-endringslogg), /clear mellom steg, sesjonslogger med prompten
   ordrett, issues.md, review i ny økt av en annen person, små stories, testsett med fasit.
   Kort, med kilder. Etter det: [SKRIVES AV MAHAD] / [SKRIVES AV DAVID] – «hva av dette virket
   for deg, og hva ville du gjort annerledes?»
3. 3.1: gjør NFR-10, PDF og linjeskift til 3–4 korte faktalinjer. Hovedteksten er
   [SKRIVES AV …] om VÅRE utfordringer, ikke Claudes.
4. 5 og 6: maks 2–3 faktasetninger per underpunkt. Resten er [SKRIVES AV …] med malens
   spørsmål ordrett som hjelpespørsmål.
5. 2.4: vis til at alle prompter står ordrett i .logs/ og steg-for-steg-guiden.
6. Linje om Hatem: «la inn» i stedet for «skrev».
7. Flytt utkastboksen til en kort merknad nederst: «Faktadelene er skrevet med hjelp av Claude
   Code ut fra repoet; refleksjonene er våre egne.» (åpenhet om KI-bruk).
8. Tell ord.
AVSLUTT med «Standard avslutning» (commit «Dok: refleksjonsrapport mer refleksjon, mindre fakta»).
```

### Plan
- Finne malen (`reflection-report-template.md` på skrivebordet) for å bruke spørsmålene ordrett.
- Hente fakta til context engineering: `CLAUDE.md` (`0384616`), `decisions.md` (`0d9045e`), PRD-endringsloggen, antall logger og punkter i `issues.md`, guiden.
- Skrive om rapporten, sjekke sitater og commit-hasher, telle ord, føre KI-logg, teste, committe og pushe.

### Resultat
- `docs/refleksjonsrapport.md` omarbeidet (`b10dc46`). Faktadelene gikk fra ca. 2100 til ca. 1250 ord (tabeller medregnet), og «Context engineering» (ca. 170 ord, med kilder) er nytt i 2.2. Totalt ca. 2600 ord før refleksjonene.
- 3.1, 5 og 6 har korte fakta og [SKRIVES AV …] med malens spørsmål ordrett. 2.4 viser til `.logs/` og guiden. Utkastboksen er erstattet med en merknad om KI-bruk nederst.
- Alle sju sitatene er identiske med forrige versjon (sjekket linje for linje). Alle 27 commit-hasher finnes.
- Malen ble funnet denne gangen. Overskriftene avviker fortsatt fra den, f.eks. «2.3 Teknologi og verktøy», «2.4 Utviklingsfaser», «3. Utfordringer og løsninger», «4. Kritisk vurdering av KI sin påvirkning», «7. Konklusjon og læring». Ikke endret, siden det ikke var del av oppgaven.
- Ny rad i KI-loggen. README trengte ingen endring. `.env` ble ikke åpnet.
- `npm test`: 439 grønne, 1 hoppet over.

### Åpne punkter
- Mahad fyller ut «Vår vurdering» i KI-loggen for omarbeidingen av refleksjonsrapporten.
- Rapporten er ca. 2600 ord. Den må opp i 3000–5000 når refleksjonene er skrevet (dekkes av punktet om [SKRIVES AV …]).

## 2026-12-13 kl. 20:57 — Mahad Jama

### Oppgave
```text
Ikke åpne eller vis .env.
1. git pull --no-rebase.
2. Søk etter alle steder som lenker til eller nevner refleksjonsrapport.md (README, docs/, .docs/, issues.md). Vis meg listen og vent på mitt svar før du endrer noe.
3. Etter mitt ja: slett docs/refleksjonsrapport.md med git rm, og fjern eller rett lenkene du fant, slik at ingen lenke peker på en fil som ikke finnes.
4. AVSLUTT med «Standard avslutning» (commit «Dok: fjerner utkast til refleksjonsrapport, leveres på WISEflow»).
```

Svar etter listen:
```text
Ja:
1: Bytt README-linjen med «Refleksjonsrapporten leveres på WISEflow».
2–4: La stå. Legg til i dagens KI-loggrad at fila er fjernet.
I tillegg: bytt bare «[FYLL INN SELV]» i de to radene for 13.12 (linje 75 og 76) med:
Rad 75: Utkastet var for faktatungt og fulgte ikke malens overskrifter. Vi ba om kortere fakta og mer plass til egen refleksjon.
Rad 76: Bedre balanse. Refleksjonene skrev vi deretter selv ut fra egne stikkord, med hjelp av KI til formuleringen. Den ferdige rapporten leveres på WISEflow, så utkastet er fjernet fra repoet.
5: Lukk de fem punktene i issues.md med merknaden «Gjort i den endelige rapporten, som leveres på WISEflow». «Vår vurdering» ×2 lukkes fordi den er fylt inn nå.
6: La stå.
```

### Plan
- Pull, søke etter alle omtaler (uten `.env`), vise listen og vente på svar.
- Etter ja: `git rm` av rapporten, rette README, fylle inn «Vår vurdering» i KI-loggen, lukke punktene i `issues.md`, teste, committe og pushe.

### Resultat
- `docs/refleksjonsrapport.md` slettet med `git rm` (`1a22c6d`). Den endelige rapporten leveres på WISEflow.
- README: lenken er byttet med «Refleksjonsrapporten leveres på WISEflow.» Det var den eneste ekte lenken til fila.
- KI-loggen: «Vår vurdering» er fylt inn i radene for 13.12. Rad 76 sier at utkastet er fjernet fra repoet, så det fikk ingen egen rad.
- `issues.md`: de fem punktene om refleksjonsrapporten er lukket (løst 2026-12-13).
- Sesjonsloggene og `team-app-guide.html` er urørt som historikk. Der står filnavnet bare som tekst. Etter endringen er det ingen lenker som peker på fila.
- `npm test`: 439 grønne, 1 hoppet over. `.env` ble ikke åpnet.

### Åpne punkter
Ingen.
