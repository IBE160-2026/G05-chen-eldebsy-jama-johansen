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
  // Svar fra API-et uten egen tekst i EXPERIENCE.md (FR-10, AD-7)
  ikkeInnlogget: 'Du må logge inn.',
  ugyldigOrigin: 'Forespørselen kom fra en annen side og ble avvist.',
  ugyldigForesporsel: 'Forespørselen kunne ikke leses.',
  // Arkitekturen, API (AD-8) og AD-6
  fantIkkeAnalysen: 'Fant ikke analysen',
  kanIkkeLeseData: 'De lagrede dataene kunne ikke leses.',
});
