// /api/analyser (arkitekturen, API). Krever sesjon og Origin (app.js).
//   POST: ny analyse fra CV-fil, annonse og tone (3-2). Avvist input kaller aldri analyze() (FR-20).
//   GET: liste og én analyse (2-2). Sletting kommer i 6-1.
// Et felt som ikke kan dekrypteres, gir 500 kan_ikke_lese_data uten innhold, og appen kjører videre (AD-6).
// CV-filen holdes i minnet (multer memoryStorage) og skrives aldri til disk. CV-tekst og annonse logges aldri (NFR-3).
import { Router } from 'express';
import multer from 'multer';
import { DekrypteringsFeil } from '../crypto.js';
import { MELDINGER } from '../messages.js';
import { hentCvTekst, filnavnUtf8, MAKS_FILSTORRELSE } from '../cv-text.js';
import { validerAnnonse, avkortCv } from '../validate.js';
import { analyze } from '../analyze.js';

function feil(res, status, kode, melding, felt) {
  res.locals.feilkode = kode;
  res.status(status).json({ feil: felt ? { kode, melding, felt } : { kode, melding } });
}

// 5 MB og én fil (AD-11). Tekstfeltene får 200 kB, nok til 10 000 tegn i annonsen selv med 4 byte per tegn.
const opplasting = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAKS_FILSTORRELSE, files: 1, fields: 5, fieldSize: 200 * 1024 },
}).single('cv');

/** Tar imot skjemaet og gjør feil fra multer om til svar med feltet (FR-15: 413 og M2). */
function taImotSkjema(req, res, next) {
  opplasting(req, res, (err) => {
    if (!err) return next();
    if (!(err instanceof multer.MulterError)) return next(err);
    if (err.code === 'LIMIT_FILE_SIZE') return feil(res, 413, 'fil_for_stor', MELDINGER.M2, 'cv');
    if (err.code === 'LIMIT_FIELD_VALUE' && err.field === 'annonse') {
      return feil(res, 400, 'annonse_for_lang', MELDINGER.M4, 'annonse');
    }
    return feil(res, 400, 'ugyldig_foresporsel', MELDINGER.ugyldigForesporsel);
  });
}

export function createAnalyserRouter({ analyses, log, aiClient }) {
  const router = Router();

  router.post('/analyser', taImotSkjema, async (req, res) => {
    const { annonse, tone } = req.body ?? {};

    // Feltene sjekkes i samme rekkefølge som i skjemaet, så den første feilen er det første feltet (FR-19).
    if (!req.file) return feil(res, 400, 'cv_mangler', MELDINGER.M12cv, 'cv');
    req.file.originalname = filnavnUtf8(req.file.originalname);
    const cv = await hentCvTekst(req.file.buffer);
    if (!cv.ok) return feil(res, cv.kode === 'fil_for_stor' ? 413 : 400, cv.kode, cv.melding, 'cv');

    const annonseFeil = validerAnnonse(annonse);
    if (annonseFeil) return feil(res, 400, annonseFeil.kode, annonseFeil.melding, annonseFeil.felt);

    const { tekst: cvTekst, avkortet } = avkortCv(cv.tekst);
    const annonseTekst = annonse.trim();
    const svar = await analyze({ cvText: cvTekst, adText: annonseTekst, tone }, { client: aiClient });

    const id = analyses.lagre({
      brukerId: req.brukerId,
      tone: svar.tone,
      eksempelsvar: svar.eksempelsvar,
      cvAvkortet: avkortet,
      kilde: 'bruker',
      modell: svar.modell,
      svartidMs: svar.svartidMs,
      stillingstittel: svar.stillingstittel,
      cvTekst,
      annonseTekst,
      resultat: { krav: svar.krav, brevforslag: svar.brevforslag },
    });
    res.status(201).json({ id });
  });

  /** Kjører handleren og gjør DekrypteringsFeil om til 500 med id og feltnavn i loggen. */
  const lesSikkert = (handler) => (req, res) => {
    try {
      handler(req, res);
    } catch (err) {
      if (!(err instanceof DekrypteringsFeil)) throw err;
      log.dekrypteringFeilet({ analyseId: err.analyseId, felt: err.felt });
      feil(res, 500, 'kan_ikke_lese_data', MELDINGER.kanIkkeLeseData);
    }
  };

  router.get('/analyser', lesSikkert((req, res) => {
    res.json(analyses.liste(req.brukerId));
  }));

  router.get('/analyser/:id', lesSikkert((req, res) => {
    const analyse = analyses.hent(req.brukerId, req.params.id);
    if (!analyse) return feil(res, 404, 'ikke_funnet', MELDINGER.fantIkkeAnalysen);
    res.json(analyse);
  }));

  return router;
}
