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
