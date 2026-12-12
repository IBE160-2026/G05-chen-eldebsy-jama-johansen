# Brukertest med egen CV (Steg 24)

Briefen sier at et gruppemedlem skal kunne bruke sin egen CV og finne minst ett forslag hen faktisk ville brukt. Hver av oss tester appen med sin egen CV og en ekte annonse hen vil søke på, og svarer på fem spørsmål.

- Appen kjøres med `docker compose up --build` i Claude-modus, med egen API-nøkkel i `.env`.
- CV-en og annonsen lastes opp i nettleseren og havner aldri i git, i loggen eller i chatten med KI-en.
- Her står bare våre egne vurderinger, uten navn på firma, stilling eller noe fra CV-en.
- Svarene er skrevet med våre egne ord. KI-en har stilt spørsmålene og skrevet dem inn.

## Spørsmålene

1. Var gap-analysen riktig?
2. Hvilket forslag ville du faktisk brukt?
3. Var noe feil eller oppdiktet?
4. Var noe vanskelig å forstå?
5. Hva ville du endret?

## Svarene

### David Chen

*2026-12-12, prompt v2, `claude-haiku-5-5`, Docker på egen maskin.*

1. **Var gap-analysen riktig?** «Ja, stort sett.» Ingen krav David ville gitt en annen status.
2. **Hvilket forslag ville du faktisk brukt?** Et forslag ved et krav: formuleringsforslaget ved et krav med status «delvis», om hvordan noe han allerede har i CV-en, kan skrives så det svarer bedre på kravet.
3. **Var noe feil eller oppdiktet?** «Nei, ingenting.»
4. **Var noe vanskelig å forstå?** «Nei, alt var klart.»
5. **Hva ville du endret?** «Kanskje mer forslag til søknadsbrevet? Samt mer til utkast? F.eks. utkastet kunne vært en hel søknad til stillingen.»

**Vår vurdering:** Briefens krav er oppfylt for David: han fant et forslag han ville brukt, og ingenting var oppdiktet. Ønsket om at utkastet skal bli en hel søknad, er med vilje ikke med i v1. Appen er i forslagsmodus og skriver aldri et helt brev (PRD-en: «Forslagsmodus», og «Full omskriving av søknadsbrev eller CV» under «Senere trinn (utenfor v1)»), slik at studenten skriver søknaden selv. Flere brevforslag og et lengre utkast kan vurderes etter v1.
