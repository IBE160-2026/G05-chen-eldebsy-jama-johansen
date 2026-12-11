// Meldingstekstene fra EXPERIENCE.md#meldingstekster, ordrett (Consistency conventions).
// Tekster merket «PRD» der, endres bare via PRD-en. Flere tekster legges til av storyene som trenger dem.
export const MELDINGER = Object.freeze({
  // PRD, FR-6 og FR-8
  kontoIkkeOpprettet: 'Kunne ikke opprette konto. Har du allerede en konto, prøv å logge inn.',
  feilInnlogging: 'Feil e-post eller passord',
  forMangeForsok: 'For mange feilede innlogginger. Vent 15 minutter og prøv igjen.',
  // UX-8
  M9: 'Skriv en gyldig e-postadresse, for eksempel navn@eksempel.no.',
  M10: 'Passordet må ha minst 8 tegn.',
  M15: 'Du ble logget ut fordi du ikke har vært aktiv på 8 timer. Logg inn igjen.',
  // UX-9, FR-11 (story 2-3)
  M18: 'Kontoen din og alle analysene dine er slettet.',
  D3: Object.freeze({
    tittel: 'Slette kontoen din?',
    tekst: 'Kontoen og alle analysene dine slettes for godt, og du blir logget ut. Det kan ikke angres.',
    avbryt: 'Avbryt',
    bekreft: 'Slett konto for godt',
  }),
  // CV-filen (story 3-1). PRD, FR-13 og FR-16, og UX-8, FR-14 og FR-15
  feilFiltype: 'Bare PDF og TXT støttes i denne versjonen.',
  pdfUtenTekst: 'Fant ingen tekst i PDF-en. Prøv en PDF med tekst eller en TXT-fil.',
  M1: 'Filen er tom. Velg en CV-fil med innhold.',
  M2: 'Filen er for stor. Grensen er 5 MB.',
  // Annonsen og lang CV (story 3-2). UX-8, FR-17, FR-18 og M12
  M3: 'Annonsen er for kort. Lim inn minst 100 tegn.',
  M4: 'Annonsen er for lang. Grensen er 10 000 tegn.',
  M5: 'CV-en er lengre enn 15 000 tegn. Analysen gjelder bare de første 15 000 tegnene.',
  M12cv: 'Velg en CV-fil.',
  M12annonse: 'Lim inn annonsen.',
  // Tonen (story 3-3, FR-22). Skjemaet har bare de tre radioknappene, så teksten vises bare ved feil fra API-et.
  ugyldigTone: 'Velg formell, nøytral eller personlig tone.',
  // Resultatsiden (story 4-1). PRD, FR-24, FR-25 og FR-27, og UX-8 og UX-9, FR-4 og UX-2
  sitatIkkeBekreftet: 'Sitatet kunne ikke bekreftes i CV-en',
  ingenDekning: 'Ingen dekning i CV-en',
  utenTittel: 'Uten tittel',
  M11: 'Dette er et eksempelsvar. Det gjelder ikke CV-en du lastet opp.',
  M19: 'Ingen krav har status {status}.',
  tilHistorikken: 'Til analysehistorikken',
  // Claude-kallet (story 4-2). UX-8, FR-28 og FR-29, og PRD, FR-30
  M6: 'Analysen kunne ikke gjøres nå. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen om litt.',
  M7: 'Analysen tok for lang tid. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen.',
  M8: 'Svaret fra KI-en kunne ikke leses. CV-en og annonsen står fortsatt i skjemaet. Prøv igjen.',
  venting: 'Analyserer … dette kan ta opptil 30 sekunder',
  analyserer: 'Analyserer …',
  provIgjen: 'Prøv igjen',
  // Forslag og brevforslag (story 5-1). EXPERIENCE.md, «Brevforslag» og UX-3, og DESIGN.md, «KI-boks»
  forslagFraKi: 'Forslag fra KI',
  brevforslagKi: 'Huk av det du vil bruke. Utkastet består bare av teksten du velger. Appen skriver ikke noe nytt.',
  brevforslagOverskrift: 'Forslag til søknadsbrevet ({antall})',
  byggerPaKrav: 'Bygger på krav {krav}',
  hoppTilBrevutkast: 'Hopp til brevutkast ↓',
  // Code review E05: tekst fra appen når KI-en ikke ga noe forslag ved kravet (EXPERIENCE.md, M20, FR-32)
  M20: 'KI-en ga ikke noe forslag for dette kravet.',
  // Code review E05: ingen brevforslag i analysen (EXPERIENCE.md, M21, FR-34)
  M21: 'Ingen brevforslag. Ingen av kravene i annonsen er dekket i CV-en.',
  // Utkast og kopiering (story 5-2). EXPERIENCE.md, «Utkast» og «Kopier», og UX-8, FR-34 og FR-35
  ingenForslagValgt: 'Huk av minst ett forslag for å lage et utkast.',
  kopierUtkast: 'Kopier utkast',
  M13a: 'Kopiert!',
  M13b: 'Kunne ikke kopiere. Merk teksten og trykk Ctrl+C.',
  // Analysehistorikken og sletting (story 6-1). UX-8 og UX-9, FR-36, FR-38 og FR-39
  M14: 'Du har ingen analyser ennå.',
  startNyAnalyse: 'Start en ny analyse',
  M16: 'Analysen er slettet.',
  M17: 'Alle analysene dine er slettet.',
  slettAlleAnalyser: 'Slett alle analyser',
  D1: Object.freeze({
    tittel: 'Slette analysen «{tittel}»?',
    tekst: 'CV-teksten, annonsen og resultatet slettes for godt. Det kan ikke angres.',
    avbryt: 'Avbryt',
    bekreft: 'Slett for godt',
  }),
  D2: Object.freeze({
    tittel: 'Slette alle analysene dine?',
    tekst: 'Alle {antall} analyser med CV-tekst, annonser og resultater slettes for godt. Kontoen din blir værende.',
    avbryt: 'Avbryt',
    bekreft: 'Slett alle for godt',
  }),
  // Svar fra API-et uten egen tekst i EXPERIENCE.md (FR-10, AD-7)
  ikkeInnlogget: 'Du må logge inn.',
  ugyldigOrigin: 'Forespørselen kom fra en annen side og ble avvist.',
  ugyldigForesporsel: 'Forespørselen kunne ikke leses.',
  // Arkitekturen, API (AD-8) og AD-6
  fantIkkeAnalysen: 'Fant ikke analysen',
  kanIkkeLeseData: 'De lagrede dataene kunne ikke leses.',
});
