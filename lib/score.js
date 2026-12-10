// Match-score regnet ut i kode fra statusene, aldri av KI-en (FR-26, AD-3).
// (dekket × 1 + delvis × 0,5) / antall krav × 100, avrundet til nærmeste hele prosent, med ,5 rundet opp
// (PRD, ordlisten). Regnes med heltall: (2 × dekket + delvis) × 50 / antall, så 62,5 ikke blir 62,4999….

/** Antall krav med hver status. */
export function antall(krav) {
  const telling = { dekket: 0, delvis: 0, mangler: 0 };
  for (const { status } of krav) {
    if (status in telling) telling[status] += 1;
  }
  return telling;
}

/** Match-scoren i hele prosent. Ingen krav gir 0. */
export function matchScore(krav) {
  if (krav.length === 0) return 0;
  const { dekket, delvis } = antall(krav);
  return Math.round(((2 * dekket + delvis) * 50) / krav.length);
}
