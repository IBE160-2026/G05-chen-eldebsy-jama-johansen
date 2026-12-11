// En enkel PDF med mange sider for testene av S1 i docs/sikkerhet.md. Hver side viser samme tekst `linjer` ganger.
// Ingen pakke: PDF-en skrives som tekst, med xref-tabell, så pdfjs kan lese den.
export function pdfMedSider(antall, tekst = 'Erfaring med Python', linjer = 1) {
  const objekter = ['<< /Type /Catalog /Pages 2 0 R >>'];
  const barn = Array.from({ length: antall }, (_, i) => `${4 + i} 0 R`).join(' ');
  objekter.push(`<< /Type /Pages /Count ${antall} /Kids [${barn}] >>`);
  const strom = `BT /F1 12 Tf 14 TL 72 720 Td ${Array(linjer).fill(`(${tekst}) Tj T*`).join(' ')} ET`;
  objekter.push(`<< /Length ${strom.length} >>\nstream\n${strom}\nendstream`);
  const side = '<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 3 0 R/Resources<</Font<</F1<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>>>>>>>';
  for (let i = 0; i < antall; i += 1) objekter.push(side);
  let ut = '%PDF-1.4\n';
  const posisjoner = [];
  objekter.forEach((o, i) => {
    posisjoner.push(ut.length);
    ut += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = ut.length;
  ut += `xref\n0 ${objekter.length + 1}\n0000000000 65535 f \n`;
  for (const p of posisjoner) ut += `${String(p).padStart(10, '0')} 00000 n \n`;
  ut += `trailer\n<< /Size ${objekter.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(ut, 'latin1');
}
