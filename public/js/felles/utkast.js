// Utkastet av avhukede brevforslag (story 5-2, FR-34, arkitekturen: «Avhuking og utkast skjer bare i nettleseren»).
// Ren funksjon uten DOM, så den kan testes med node:test. Avhukingen lagres verken her, på serveren eller
// i localStorage, så ingen forslag er huket av når analysen åpnes på nytt.

/**
 * Teksten i de avhukede forslagene, i rekkefølgen de står i lista (ikke rekkefølgen de ble huket av i),
 * skilt med ett mellomrom (EXPERIENCE.md, «Utkast»). Ingen ny tekst legges til. Tom tekst når ingen er valgt.
 * @param {{ nr: number, tekst: string }[]} brevforslag
 * @param {Iterable<number>} valgteNr
 */
export function lagUtkast(brevforslag, valgteNr) {
  const valgt = new Set(valgteNr);
  return brevforslag
    .filter((b) => valgt.has(b.nr))
    .map((b) => b.tekst.trim())
    .join(' ');
}
