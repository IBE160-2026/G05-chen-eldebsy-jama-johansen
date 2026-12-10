// Skjemaet for KI-svaret (arkitekturen, «AI and probabilistic boundaries», FR-28).
// SVAR_SKJEMA sendes som output_config.format. validerSvar() sjekker svaret selv, uten ekstra pakke,
// fordi JSON-skjemaet ikke kan uttrykke alle reglene (1–20 krav, sitat ved dekket og delvis, kravNr som finnes).
// Svaret har ingen score og ingen nr. Koden regner scoren og nummererer (FR-26, AD-3).

export const STATUSER = Object.freeze(['dekket', 'delvis', 'mangler']);
export const ATS_NIVAER = Object.freeze(['høy', 'middels', 'lav']);
export const MAKS_KRAV = 20;

const tekstEllerNull = { anyOf: [{ type: 'string' }, { type: 'null' }] };

export const SVAR_SKJEMA = Object.freeze({
  type: 'object',
  additionalProperties: false,
  required: ['stillingstittel', 'krav', 'brevforslag'],
  properties: {
    stillingstittel: { type: 'string' },
    krav: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['krav', 'onskelig', 'status', 'sitat', 'begrunnelse', 'ats', 'forslag'],
        properties: {
          krav: { type: 'string' },
          onskelig: { type: 'boolean' },
          status: { type: 'string', enum: [...STATUSER] },
          sitat: tekstEllerNull,
          begrunnelse: { type: 'string' },
          ats: {
            type: 'object',
            additionalProperties: false,
            required: ['niva', 'forklaring'],
            properties: {
              niva: { type: 'string', enum: [...ATS_NIVAER] },
              forklaring: { type: 'string' },
            },
          },
          forslag: tekstEllerNull,
        },
      },
    },
    brevforslag: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['tekst', 'kravNr'],
        properties: {
          tekst: { type: 'string' },
          kravNr: { type: 'array', items: { type: 'integer' } },
        },
      },
    },
  },
});

const erObjekt = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const harTekst = (v) => typeof v === 'string' && v.trim() !== '';

/** Ett krav, eller en feilmelding. Mangler får alltid sitat null, og dekket får forslag null. */
function validerKrav(k, i) {
  const hvor = `krav ${i + 1}`;
  if (!erObjekt(k)) return `${hvor} er ikke et objekt`;
  if (!harTekst(k.krav)) return `${hvor} mangler tekst`;
  if (typeof k.onskelig !== 'boolean') return `${hvor}: onskelig er ikke true eller false`;
  if (!STATUSER.includes(k.status)) return `${hvor}: ukjent status`;
  if (!harTekst(k.begrunnelse)) return `${hvor} mangler begrunnelse`;
  if (!erObjekt(k.ats) || !ATS_NIVAER.includes(k.ats.niva) || !harTekst(k.ats.forklaring)) return `${hvor}: ugyldig ats`;
  if (k.sitat !== null && typeof k.sitat !== 'string') return `${hvor}: sitat er ikke tekst eller null`;
  if (k.forslag !== null && typeof k.forslag !== 'string') return `${hvor}: forslag er ikke tekst eller null`;
  if (k.status !== 'mangler' && !harTekst(k.sitat)) return `${hvor}: ${k.status} uten sitat`;
  return {
    krav: k.krav.trim(),
    onskelig: k.onskelig,
    status: k.status,
    sitat: k.status === 'mangler' ? null : k.sitat,
    begrunnelse: k.begrunnelse.trim(),
    ats: { niva: k.ats.niva, forklaring: k.ats.forklaring.trim() },
    forslag: k.status === 'dekket' || !harTekst(k.forslag) ? null : k.forslag.trim(),
  };
}

function validerBrevforslag(b, i, antallKrav) {
  const hvor = `brevforslag ${i + 1}`;
  if (!erObjekt(b) || !harTekst(b.tekst)) return `${hvor} mangler tekst`;
  if (!Array.isArray(b.kravNr) || b.kravNr.length === 0) return `${hvor} bygger ikke på noe krav`;
  if (!b.kravNr.every((n) => Number.isInteger(n) && n >= 1 && n <= antallKrav)) return `${hvor}: kravNr finnes ikke`;
  return { tekst: b.tekst.trim(), kravNr: [...b.kravNr] };
}

/**
 * Sjekker KI-svaret. Gir `{ ok: true, svar }` med et ryddet svar, eller `{ ok: false, feil }`.
 * Feilmeldingen sier bare hvor feilen er, aldri innholdet (NFR-3).
 */
export function validerSvar(data) {
  if (!erObjekt(data)) return { ok: false, feil: 'svaret er ikke et objekt' };
  if (typeof data.stillingstittel !== 'string') return { ok: false, feil: 'stillingstittel er ikke tekst' };
  if (!Array.isArray(data.krav) || data.krav.length < 1 || data.krav.length > MAKS_KRAV) {
    return { ok: false, feil: `krav må være en liste med 1–${MAKS_KRAV} krav` };
  }
  if (!Array.isArray(data.brevforslag)) return { ok: false, feil: 'brevforslag er ikke en liste' };

  const krav = [];
  for (const [i, k] of data.krav.entries()) {
    const r = validerKrav(k, i);
    if (typeof r === 'string') return { ok: false, feil: r };
    krav.push(r);
  }
  const brevforslag = [];
  for (const [i, b] of data.brevforslag.entries()) {
    const r = validerBrevforslag(b, i, krav.length);
    if (typeof r === 'string') return { ok: false, feil: r };
    brevforslag.push(r);
  }
  return { ok: true, svar: { stillingstittel: data.stillingstittel.trim(), krav, brevforslag } };
}
