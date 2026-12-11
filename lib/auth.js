// Middleware for sesjon, innlogging og Origin (AD-7, FR-10). Brukes av app.js og pages.js.
import { MELDINGER } from './messages.js';

export const COOKIE_NAVN = 'sid';

function feil(res, status, kode, melding) {
  res.locals.feilkode = kode;
  res.status(status).json({ feil: { kode, melding } });
}

/** Leser `sid` fra Cookie-headeren. Vi har ingen cookie-pakke (decisions.md), og vi trenger bare én cookie. */
export function lesToken(req) {
  for (const del of (req.headers.cookie ?? '').split(';')) {
    const [navn, ...verdi] = del.trim().split('=');
    if (navn === COOKIE_NAVN) return verdi.join('=');
  }
  return undefined;
}

/** Cookien har HttpOnly, SameSite=Lax og Path=/. Ikke Secure, fordi appen kjører på http lokalt (AD-7). */
export function settCookie(res, token) {
  res.cookie(COOKIE_NAVN, token, { httpOnly: true, sameSite: 'lax', path: '/' });
}

export function slettCookie(res) {
  res.clearCookie(COOKIE_NAVN, { httpOnly: true, sameSite: 'lax', path: '/' });
}

/** Setter `req.brukerId` ved gyldig sesjon, og `req.sesjonUtlopt` når sesjonen var utløpt (M15). */
export function sesjon(sessions) {
  return (req, res, next) => {
    const svar = sessions.hent(lesToken(req));
    req.brukerId = svar?.brukerId ?? null;
    req.sesjonUtlopt = svar?.utlopt === true;
    next();
  };
}

/** 401 uten data når det ikke finnes en gyldig sesjon (FR-10). */
export function krevInnlogging(req, res, next) {
  if (req.brukerId) return next();
  feil(res, 401, 'ikke_innlogget', MELDINGER.ikkeInnlogget);
}

// Appen kjører bare lokalt (AD-13). En side på et fremmed domene som peker til 127.0.0.1 (DNS rebinding), sender
// det fremmede navnet i både Host og Origin, så Host må være et lokalt navn (S2 i docs/sikkerhet.md).
const LOKALE_NAVN = new Set(['localhost', '127.0.0.1', '[::1]']);

function erLokalHost(host) {
  try {
    return LOKALE_NAVN.has(new URL(`http://${host}`).hostname);
  } catch {
    return false;
  }
}

/**
 * POST og DELETE må ha et lokalt vertsnavn og Origin lik appens egen, ellers 403 (AD-7). Mangler Origin,
 * avvises også forespørselen.
 */
export function sjekkOrigin(req, res, next) {
  if (req.method !== 'POST' && req.method !== 'DELETE') return next();
  const host = req.get('host');
  const egen = `${req.protocol}://${host}`;
  if (erLokalHost(host) && req.get('origin') === egen) return next();
  feil(res, 403, 'ugyldig_origin', MELDINGER.ugyldigOrigin);
}
