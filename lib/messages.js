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
  // Svar fra API-et uten egen tekst i EXPERIENCE.md (FR-10, AD-7)
  ikkeInnlogget: 'Du må logge inn.',
  ugyldigOrigin: 'Forespørselen kom fra en annen side og ble avvist.',
  ugyldigForesporsel: 'Forespørselen kunne ikke leses.',
  // Arkitekturen, API (AD-8) og AD-6
  fantIkkeAnalysen: 'Fant ikke analysen',
  kanIkkeLeseData: 'De lagrede dataene kunne ikke leses.',
});
