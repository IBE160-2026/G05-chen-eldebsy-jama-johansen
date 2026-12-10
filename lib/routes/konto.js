// DELETE /api/konto (FR-11, NFR-4, AD-15). Står bak krevInnlogging og Origin-sjekken i app.js.
import { Router } from 'express';
import { slettCookie } from '../auth.js';

export function createKontoRouter({ users }) {
  const router = Router();

  // Brukeren, sesjonene og analysene slettes i én setning (ON DELETE CASCADE). Ingenting logges om innholdet.
  router.delete('/konto', (req, res) => {
    users.slett(req.brukerId);
    slettCookie(res);
    res.status(204).end();
  });

  return router;
}
