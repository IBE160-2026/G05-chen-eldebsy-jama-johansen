// GET /api/analyser og /api/analyser/:id (arkitekturen, API). Krever sesjon (app.js).
// Et felt som ikke kan dekrypteres, gir 500 kan_ikke_lese_data uten innhold, og appen kjører videre (AD-6).
// Ny analyse (POST) kommer i 3-2, sletting i 6-1.
import { Router } from 'express';
import { DekrypteringsFeil } from '../crypto.js';
import { MELDINGER } from '../messages.js';

function feil(res, status, kode, melding) {
  res.locals.feilkode = kode;
  res.status(status).json({ feil: { kode, melding } });
}

export function createAnalyserRouter({ analyses, log }) {
  const router = Router();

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
