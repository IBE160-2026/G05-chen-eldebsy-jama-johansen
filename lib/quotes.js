// Sitatsjekk (FR-25, NFR-12, AD-3). Et sitat må stå ordrett i CV-teksten etter at mellomrom og linjeskift
// er normalisert i begge, fordi tekst fra PDF har andre linjeskift enn TXT (R3). Store og små bokstaver og
// alle andre tegn må være like.
// Står sitatet ikke der, fjernes det, `sitatIkkeBekreftet` settes, og statusen går ett nivå ned:
// dekket blir delvis, delvis blir mangler. Et krav som mangler, har aldri sitat.
// Eksempelsvaret (FR-4) skal ikke hit (unntaket i NFR-12). Sitatene logges aldri (NFR-3).

const ETT_NIVA_NED = { dekket: 'delvis', delvis: 'mangler' };

/** NFC, og alle mellomrom og linjeskift (også hardt mellomrom) blir ett mellomrom. */
export function normaliser(tekst) {
  return tekst.normalize('NFC').replace(/\s+/g, ' ').trim();
}

/** Nye krav med sjekkede sitater. Kravene som sendes inn, endres ikke. */
export function sjekkSitater(krav, cvTekst) {
  const cv = normaliser(cvTekst);
  return krav.map((k) => {
    if (k.status === 'mangler') return { ...k, sitat: null, sitatIkkeBekreftet: false };
    const sitat = typeof k.sitat === 'string' ? normaliser(k.sitat) : '';
    if (sitat && cv.includes(sitat)) return { ...k, sitatIkkeBekreftet: false };
    return { ...k, status: ETT_NIVA_NED[k.status], sitat: null, sitatIkkeBekreftet: true };
  });
}
