// All logging går hit (AD-12, NFR-3). Bare feltene på hvitelista skrives.
// Request- og responsbody, CV-tekst, sitater og annonser logges aldri.

const TILLATTE_FELT = ['metode', 'rute', 'status', 'ms', 'feilkode', 'modus'];

// Bare for linjen om feil ved dekryptering (AD-6): analyse-id og feltnavn, godkjent av gruppa 2026-12-10.
const ANALYSE_ID = /^[A-Za-z0-9_-]{22}$/;
const KRYPTERTE_FELT = ['stillingstittel', 'cv_tekst', 'annonse_tekst', 'resultat'];

// Bare for linjen om KI-feil (AD-12, story 4-2): feilkoden, typen fra Anthropic, HTTP-statusen, årsaken til M8
// og tokens, aldri meldingen.
const KI_FEILKODER = ['ki_feil', 'ki_tidsavbrudd', 'ki_ugyldig_svar'];
const KI_TYPE = /^[A-Za-z_]{1,40}$/;
const KI_ARSAKER = ['json', 'max_tokens', 'skjema'];
const erTokens = (n) => Number.isInteger(n) && n >= 0;

// Et stisegment logges bare som det er når det ser ut som et fast navn i appen
// (små bokstaver, tall, bindestrek og punktum, maks 20 tegn). Alt annet blir ':id'.
const FAST_SEGMENT = /^[a-z0-9][a-z0-9.-]{0,19}$/;

/** Fjerner spørrestreng og id-er fra en sti, f.eks. /analyse/q3Xv… → /analyse/:id. */
export function ruteUtenId(sti) {
  const utenSporring = String(sti).split('?')[0];
  return utenSporring
    .split('/')
    .map((segment) => (segment === '' || FAST_SEGMENT.test(segment) ? segment : ':id'))
    .join('/');
}

export function createLogger({
  write = (linje) => process.stdout.write(`${linje}\n`),
  now = () => new Date(),
} = {}) {
  function skriv(felt) {
    const linje = { tid: now().toISOString() };
    for (const navn of TILLATTE_FELT) {
      if (felt[navn] !== undefined && felt[navn] !== null) linje[navn] = felt[navn];
    }
    write(JSON.stringify(linje));
  }

  return {
    /** Én linje per forespørsel. Ukjente felt blir sett bort fra. */
    request(felt) {
      skriv({ ...felt, rute: felt.rute === undefined ? undefined : ruteUtenId(felt.rute) });
    },
    /** Fast oppstartslinje uten brukerdata. */
    start({ modus, host, port }) {
      // 0.0.0.0 og :: er adressen serveren lytter på, ikke en adresse å åpne. POST og DELETE godtas bare med et
      // lokalt vertsnavn (AD-7), så linjen viser localhost.
      const vert = host === '0.0.0.0' || host === '::' ? 'localhost' : host;
      write(`CV-assistenten kjører på http://${vert}:${port} (modus: ${modus})`);
    },
    /**
     * Et lagret felt kunne ikke dekrypteres (AD-6). Bare analyse-id og feltnavn, aldri innholdet.
     * Id-en og feltnavnet skrives bare når de har formatet appen selv lager.
     */
    dekrypteringFeilet({ analyseId, felt }) {
      const linje = { tid: now().toISOString(), feilkode: 'kan_ikke_lese_data' };
      if (ANALYSE_ID.test(String(analyseId))) linje.analyseId = analyseId;
      if (KRYPTERTE_FELT.includes(felt)) linje.felt = felt;
      write(JSON.stringify(linje));
    },
    /**
     * Et KI-kall feilet (FR-28, FR-29). Typen (f.eks. «authentication_error») og HTTP-statusen skrives bare
     * når de har formatet fra API-et. Årsaken til M8 og tokens skrives bare når de er et kjent ord og hele tall. Meldingen fra Anthropic logges aldri, fordi den kan gjengi input (NFR-3).
     */
    kiFeil({ feilkode, type, httpStatus, arsak, tokensInn, tokensUt }) {
      const linje = { tid: now().toISOString() };
      if (KI_FEILKODER.includes(feilkode)) linje.feilkode = feilkode;
      if (typeof type === 'string' && KI_TYPE.test(type)) linje.type = type;
      if (Number.isInteger(httpStatus) && httpStatus >= 100 && httpStatus <= 599) linje.httpStatus = httpStatus;
      // Årsaken til M8 og tokens for kallene som ble gjort (R2 og R3 i code review E04). Bare faste ord og tall.
      if (KI_ARSAKER.includes(arsak)) linje.arsak = arsak;
      if (erTokens(tokensInn)) linje.tokensInn = tokensInn;
      if (erTokens(tokensUt)) linje.tokensUt = tokensUt;
      write(JSON.stringify(linje));
    },
    /** Oppstarten stoppes, for eksempel av en ugyldig nøkkel. Én linje med fast tekst fra appen (AD-6). */
    stopp(melding) {
      write(String(melding).split('\n')[0]);
    },
  };
}
