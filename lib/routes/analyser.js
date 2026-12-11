// /api/analyser (arkitekturen, API). Krever sesjon og Origin (app.js).
//   POST: ny analyse fra CV-fil eller eksempel=sett-1, annonse og tone (3-2, 3-3). Avvist input kaller aldri analyze() (FR-20).
//     Feiler KI-kallet, gis M6, M7 eller M8 og ingen analyse lagres (4-2, FR-28, FR-29, NFR-13).
//   GET /api/eksempel: annonsen og navnet på eksempel-CV-en fra testsett 1 (3-3, FR-21, UX-5).
//   GET: liste og én analyse (2-2). DELETE: én eller alle egne analyser (6-1, FR-38, FR-39).
// Et felt som ikke kan dekrypteres, gir 500 kan_ikke_lese_data uten innhold, og appen kjører videre (AD-6).
// CV-filen holdes i minnet (multer memoryStorage) og skrives aldri til disk. CV-tekst og annonse logges aldri (NFR-3).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import multer from 'multer';
import { DekrypteringsFeil } from '../crypto.js';
import { MELDINGER } from '../messages.js';
import { hentCvTekst, filnavnUtf8, MAKS_FILSTORRELSE } from '../cv-text.js';
import { validerAnnonse, normaliserAnnonse, avkortCv } from '../validate.js';
import {
  analyze, TONER, KiFeil, KiTidsavbrudd, KiUgyldigSvar,
} from '../analyze.js';

// «Prøv med eksempel» fyller alltid inn testsett 1 (UX-5). Tekstene leses én gang ved oppstart.
const SETT_1 = new URL('../../testdata/sett-1-utvikler/', import.meta.url);
const EKSEMPEL = Object.freeze({
  navn: 'sett-1',
  cvTekst: readFileSync(fileURLToPath(new URL('cv.txt', SETT_1)), 'utf8'),
  annonse: readFileSync(fileURLToPath(new URL('annonse.txt', SETT_1)), 'utf8'),
  cvNavn: 'Sara Nguyen Lie (testsett 1)',
});

/** Svaret for en feil fra KI-kallet (arkitekturen, API), eller null for andre feil. */
export function kiFeilSvar(err) {
  if (err instanceof KiTidsavbrudd) return { status: 504, kode: err.kode, melding: MELDINGER.M7 };
  if (err instanceof KiUgyldigSvar) return { status: 502, kode: err.kode, melding: MELDINGER.M8 };
  if (err instanceof KiFeil) return { status: 502, kode: err.kode, melding: MELDINGER.M6 };
  return null;
}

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

  router.get('/eksempel', (req, res) => {
    res.json({ annonse: EKSEMPEL.annonse, cvNavn: EKSEMPEL.cvNavn });
  });

  /** CV-teksten fra filen eller fra eksempelet, eller feilen for feltet «cv». */
  async function hentCv(req) {
    const { eksempel } = req.body ?? {};
    if (eksempel !== undefined) {
      // Bare sett 1, og ikke sammen med en fil (arkitekturen, API: cv eller eksempel=sett-1).
      if (eksempel !== EKSEMPEL.navn || req.file) return { status: 400, kode: 'ugyldig_foresporsel', melding: MELDINGER.ugyldigForesporsel };
      return { ok: true, tekst: EKSEMPEL.cvTekst };
    }
    if (!req.file) return { status: 400, kode: 'cv_mangler', melding: MELDINGER.M12cv, felt: 'cv' };
    req.file.originalname = filnavnUtf8(req.file.originalname);
    const cv = await hentCvTekst(req.file.buffer);
    if (cv.ok) return cv;
    return { status: cv.kode === 'fil_for_stor' ? 413 : 400, kode: cv.kode, melding: cv.melding, felt: 'cv' };
  }

  router.post('/analyser', taImotSkjema, async (req, res) => {
    const { annonse, tone } = req.body ?? {};

    // Feltene sjekkes i samme rekkefølge som i skjemaet, så den første feilen er det første feltet (FR-19).
    const cv = await hentCv(req);
    if (!cv.ok) return feil(res, cv.status, cv.kode, cv.melding, cv.felt);

    const annonseFeil = validerAnnonse(annonse);
    if (annonseFeil) return feil(res, 400, annonseFeil.kode, annonseFeil.melding, annonseFeil.felt);

    // Tonen er valgfri og er nøytral fra før, men en ukjent tone avvises (FR-22).
    if (tone !== undefined && !TONER.includes(tone)) return feil(res, 400, 'ugyldig_tone', MELDINGER.ugyldigTone, 'tone');

    // Sider som ikke ble lest (S1), gir også M5, selv om teksten er kortere enn 15 000 tegn (FR-18).
    const { tekst: cvTekst, avkortet: kuttet } = avkortCv(cv.tekst);
    const avkortet = kuttet || cv.avkortet === true;
    const annonseTekst = normaliserAnnonse(annonse);
    let svar;
    try {
      svar = await analyze({ cvText: cvTekst, adText: annonseTekst, tone }, { client: aiClient });
    } catch (err) {
      const ki = kiFeilSvar(err);
      if (!ki) throw err;
      // Feilkode, type, HTTP-status, årsaken til M8 og tokens, aldri meldingen (AD-12, NFR-3).
      log.kiFeil({
        feilkode: ki.kode, type: err.type, httpStatus: err.httpStatus,
        arsak: err.arsak, tokensInn: err.tokensInn, tokensUt: err.tokensUt,
      });
      return feil(res, ki.status, ki.kode, ki.melding);
    }

    const id = analyses.lagre({
      brukerId: req.brukerId,
      tone: svar.tone,
      matchScore: svar.matchScore,
      eksempelsvar: svar.eksempelsvar,
      cvAvkortet: avkortet,
      kilde: 'bruker',
      modell: svar.modell,
      promptVersjon: svar.promptVersjon,
      svartidMs: svar.svartidMs,
      tokensInn: svar.tokensInn,
      tokensUt: svar.tokensUt,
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

  // Sletting (FR-38, FR-39). Sesjon og Origin-sjekk ligger foran i app.js (AD-7). En annens analyse gir samme
  // 404 som en ukjent id (NFR-7, AD-8). Ingenting om innholdet logges (NFR-3).
  router.delete('/analyser/:id', (req, res) => {
    if (!analyses.slett(req.brukerId, req.params.id)) return feil(res, 404, 'ikke_funnet', MELDINGER.fantIkkeAnalysen);
    res.status(204).end();
  });

  router.delete('/analyser', (req, res) => {
    analyses.slettAlle(req.brukerId);
    res.status(204).end();
  });

  return router;
}
