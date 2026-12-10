// Lagre, liste og hente analyser (arkitekturen, Data model). Krypterer og dekrypterer feltene (AD-6).
// Alle spørringer filtrerer på bruker_id, så andres analyser ikke finnes for brukeren (AD-8, NFR-7).
// Svaret fra hent() har feltene som er lagret. Sitatsjekk og antall legges til i 4-1, sletting i 6-1.
import { randomBytes } from 'node:crypto';
import { krypter, dekrypter } from './crypto.js';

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
    SELECT id, opprettet, match_score, eksempelsvar, stillingstittel
    FROM analyser WHERE bruker_id = ? ORDER BY opprettet DESC, rowid DESC`);
  const hent = db.prepare(`
    SELECT id, opprettet, tone, match_score, eksempelsvar, cv_avkortet, stillingstittel, resultat
    FROM analyser WHERE bruker_id = ? AND id = ?`);
  const finnesKilde = db.prepare('SELECT 1 FROM analyser WHERE bruker_id = ? AND kilde = ? LIMIT 1');

  const tilTall = (v) => (v === null || v === undefined ? null : Number(v));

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

    /** Brukerens analyser, nyeste først (FR-36). Kaster DekrypteringsFeil hvis en tittel ikke kan leses. */
    liste(brukerId) {
      return liste.all(brukerId).map((rad) => ({
        id: rad.id,
        opprettet: rad.opprettet,
        stillingstittel: dekrypter(nokkel, rad.id, 'stillingstittel', rad.stillingstittel),
        matchScore: tilTall(rad.match_score),
        eksempelsvar: rad.eksempelsvar === 1,
      }));
    },

    /** Analysen, eller null når den ikke finnes eller er en annens (AD-8). Kaster DekrypteringsFeil. */
    hent(brukerId, id) {
      const rad = hent.get(brukerId, String(id));
      if (!rad) return null;
      const { krav, brevforslag } = JSON.parse(dekrypter(nokkel, rad.id, 'resultat', rad.resultat));
      return {
        id: rad.id,
        opprettet: rad.opprettet,
        tone: rad.tone,
        stillingstittel: dekrypter(nokkel, rad.id, 'stillingstittel', rad.stillingstittel),
        matchScore: tilTall(rad.match_score),
        merknader: { eksempelsvar: rad.eksempelsvar === 1, cvAvkortet: rad.cv_avkortet === 1 },
        krav,
        brevforslag,
      };
    },

    /** Om brukeren har en analyse med denne kilden (`seed` for FR-5). Leser ingen krypterte felt. */
    harKilde(brukerId, kilde) {
      return Boolean(finnesKilde.get(brukerId, kilde));
    },
  };
}
