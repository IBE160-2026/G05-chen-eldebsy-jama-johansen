// GET /api/meta: modusen og om brukeren er innlogget. Innlogging kommer i story 2-1.
import { Router } from 'express';

export function createMetaRouter({ config }) {
  const router = Router();
  router.get('/meta', (req, res) => {
    res.json({ modus: config.modus, innlogget: false });
  });
  return router;
}
