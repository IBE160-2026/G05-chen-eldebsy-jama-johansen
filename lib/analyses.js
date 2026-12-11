// Lagre, liste og hente analyser (arkitekturen, Data model). Krypterer og dekrypterer feltene (AD-6).
// Alle spørringer filtrerer på bruker_id, så andres analyser ikke finnes for brukeren (AD-8, NFR-7).
// Svaret fra hent() har feltene som er lagret, og `antall` per status (arkitekturen, «Analyse», 4-1).
// Sitatsjekken og scoren gjøres før lagring (analyze.js). Sletting av én eller alle (6-1, FR-38, FR-39, AD-15).
import { randomBytes } from 'node:crypto';
import { krypter, dekrypter } from './crypto.js';
import { antall, matchScore } from './score.js';

export function nyAnalyseId() {
  return randomBytes(16).toString('base64url');
}

export function createAnalyses(db, nokkel) {
  const settInn = db.prepare(`
    INSERT INTO analyser (id, bruker_id, opprettet, tone, match_score, eksempelsvar, cv_avkortet, kilde,
      modell, prompt_versjon, svartid_ms, tokens_inn, tokens_ut,
      stillingstittel, cv_tekst, annonse_tekst, resultat)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const liste = db.prepare(`
    SELECT id, opprettet, match_score, eksempelsvar, stillingstittel,
      CASE WHEN match_score IS NULL THEN resultat END AS resultat
    FROM analyser WHERE bruker_id = ? ORDER BY opprettet DESC, rowid DESC`);
  const hent = db.prepare(`
    SELECT id, opprettet, tone, match_score, eksempelsvar, cv_avkortet, stillingstittel, resultat
    FROM analyser WHERE bruker_id = ? AND id = ?`);
  const finnesKilde = db.prepare('SELECT 1 FROM analyser WHERE bruker_id = ? AND kilde = ? LIMIT 1');
  // secure_delete er på (AD-15), så slettede felt overskrives i databasefilen.
  const slettEn = db.prepare('DELETE FROM analyser WHERE bruker_id = ? AND id = ?');
  const slettAlle = db.prepare('DELETE FROM analyser WHERE bruker_id = ?');

  const tilTall = (v) => (v === null || v === undefined ? null : Number(v));
  // Analyser lagret før 4-1 har ingen score. Den regnes ut fra kravene, i lista som i hent() (FR-26).
  const scoreFraResultat = (rad) => matchScore(JSON.parse(dekrypter(nokkel, rad.id, 'resultat', rad.resultat)).krav);

  return {
    /** Lagrer analysen kryptert og gir id-en. */
    lagre({
      brukerId, tone, matchScore = null, eksempelsvar = false, cvAvkortet = false, kilde,
      modell = null, promptVersjon = null, svartidMs = null, tokensInn = null, tokensUt = null,
      stillingstittel, cvTekst, annonseTekst, resultat,
    }) {
      const id = nyAnalyseId();
      settInn.run(
        id, brukerId, new Date().toISOString(), tone, matchScore, eksempelsvar ? 1 : 0, cvAvkortet ? 1 : 0, kilde,
        modell, promptVersjon, svartidMs, tokensInn, tokensUt,
        krypter(nokkel, id, 'stillingstittel', stillingstittel ?? ''),
        krypter(nokkel, id, 'cv_tekst', cvTekst),
        krypter(nokkel, id, 'annonse_tekst', annonseTekst),
        krypter(nokkel, id, 'resultat', JSON.stringify(resultat)),
      );
      return id;
    },

    /** Brukerens analyser, nyeste først (FR-36). Kaster DekrypteringsFeil hvis en tittel (eller resultatet til en analyse uten score) ikke kan leses. */
    liste(brukerId) {
      return liste.all(brukerId).map((rad) => ({
        id: rad.id,
        opprettet: rad.opprettet,
        stillingstittel: dekrypter(nokkel, rad.id, 'stillingstittel', rad.stillingstittel),
        matchScore: tilTall(rad.match_score) ?? scoreFraResultat(rad),
        eksempelsvar: rad.eksempelsvar === 1,
      }));
    },

    /** Analysen, eller null når den ikke finnes eller er en annens (AD-8). Kaster DekrypteringsFeil. */
    hent(brukerId, id) {
      const rad = hent.get(brukerId, String(id));
      if (!rad) return null;
      const resultat = JSON.parse(dekrypter(nokkel, rad.id, 'resultat', rad.resultat));
      // Analyser lagret før 4-1 mangler feltet. De er seedet fra sett 1, der alle sitatene finnes.
      const krav = resultat.krav.map((k) => ({ ...k, sitatIkkeBekreftet: k.sitatIkkeBekreftet === true }));
      return {
        id: rad.id,
        opprettet: rad.opprettet,
        tone: rad.tone,
        stillingstittel: dekrypter(nokkel, rad.id, 'stillingstittel', rad.stillingstittel),
        // Scoren ble lagret da analysen ble laget (FR-26). Er den tom (seedet før 4-1), regnes den ut nå.
        matchScore: tilTall(rad.match_score) ?? matchScore(krav),
        antall: antall(krav),
        merknader: { eksempelsvar: rad.eksempelsvar === 1, cvAvkortet: rad.cv_avkortet === 1 },
        krav,
        brevforslag: resultat.brevforslag,
      };
    },

    /** Sletter analysen. Gir true når den fantes og var brukerens egen, ellers false (AD-8, FR-38). */
    slett(brukerId, id) {
      return slettEn.run(brukerId, String(id)).changes === 1;
    },

    /** Sletter alle brukerens analyser og gir antallet. Kontoen blir værende (FR-39). */
    slettAlle(brukerId) {
      return Number(slettAlle.run(brukerId).changes);
    },

    /** Om brukeren har en analyse med denne kilden (`seed` for FR-5). Leser ingen krypterte felt. */
    harKilde(brukerId, kilde) {
      return Boolean(finnesKilde.get(brukerId, kilde));
    },
  };
}
