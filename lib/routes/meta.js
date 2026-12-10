// GET /api/meta: modusen og om brukeren er innlogget (arkitekturen, API).
import { Router } from 'express';

export function createMetaRouter({ config }) {
  const router = Router();
  router.get('/meta', (req, res) => {
    res.json({ modus: config.modus, innlogget: Boolean(req.brukerId) });
  });
  return router;
}
