// POST /api/registrer, /api/logg-inn og /api/logg-ut (FR-6–FR-9, AD-7).
import { Router } from 'express';
import { MELDINGER } from '../messages.js';
import { validerKonto } from '../validate.js';
import { krevInnlogging, lesToken, settCookie, slettCookie } from '../auth.js';

function feil(res, status, { kode, melding, felt }) {
  res.locals.feilkode = kode;
  res.status(status).json({ feil: felt ? { kode, melding, felt } : { kode, melding } });
}

export function createAuthRouter({ users, sessions }) {
  const router = Router();
  const { limiter } = sessions;

  // Alle avvisninger er 400, så statuskoden ikke avslører om e-posten finnes (FR-6).
  router.post('/registrer', async (req, res) => {
    const { epost, passord } = req.body ?? {};
    const ugyldig = validerKonto({ epost, passord });
    if (ugyldig) return feil(res, 400, ugyldig);

    const bruker = await users.opprett({ epost, passord });
    if (!bruker) return feil(res, 400, { kode: 'konto_ikke_opprettet', melding: MELDINGER.kontoIkkeOpprettet });

    settCookie(res, sessions.opprett(bruker.id));
    res.status(201).json({});
  });

  router.post('/logg-inn', async (req, res) => {
    const { epost, passord } = req.body ?? {};

    // Sperren sjekkes før passordet, og gjelder også ukjente e-poster (FR-8).
    if (limiter.erSperret(epost)) {
      return feil(res, 429, { kode: 'for_mange_forsok', melding: MELDINGER.forMangeForsok });
    }

    // Forsøket telles før passordet sjekkes. Sjekken er asynkron (scrypt), og ellers kommer samtidige
    // forsøk forbi sperren før noen av dem er telt. Riktig passord nullstiller telleren under.
    limiter.registrerFeil(epost);
    const bruker = await users.loggInn({ epost, passord });
    if (!bruker) {
      return feil(res, 401, { kode: 'feil_innlogging', melding: MELDINGER.feilInnlogging });
    }

    limiter.nullstill(epost);
    settCookie(res, sessions.opprett(bruker.id));
    res.status(200).json({});
  });

  router.post('/logg-ut', krevInnlogging, (req, res) => {
    sessions.slett(lesToken(req));
    slettCookie(res);
    res.status(204).end();
  });

  return router;
}
