// FR-25, NFR-12: sitatsjekken fjerner sitater som ikke står ordrett i CV-en og senker statusen ett nivå.
// Mellomrom og linjeskift normaliseres i både sitat og CV-tekst (R3).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sjekkSitater, normaliser } from '../../lib/quotes.js';
import { hentCvTekst } from '../../lib/cv-text.js';
import { lesSett, lesMockSvar, settMappe } from '../helpers/testdata.js';

const CV = lesSett(1).cv;

function krav(status, sitat) {
  return {
    nr: 1, krav: 'Krav', onskelig: false, status, sitat,
    begrunnelse: 'Begrunnelse', ats: { niva: 'høy', forklaring: 'Forklaring' }, forslag: null,
  };
}

test('FR-25: oppdiktet sitat på et dekket krav gir delvis, uten sitat og med flagget', () => {
  const [k] = sjekkSitater([krav('dekket', 'Fem års erfaring med React og TypeScript')], CV);
  assert.equal(k.status, 'delvis');
  assert.equal(k.sitat, null);
  assert.equal(k.sitatIkkeBekreftet, true);
});

test('FR-25: oppdiktet sitat på et delvis krav gir mangler', () => {
  const [k] = sjekkSitater([krav('delvis', 'Har laget et REST-API i Express')], CV);
  assert.equal(k.status, 'mangler');
  assert.equal(k.sitat, null);
  assert.equal(k.sitatIkkeBekreftet, true);
});

test('FR-25: ett endret ord eller annen stor/liten bokstav blir ikke godtatt', () => {
  const ekte = 'Brukte Git og GitHub med pull requests i teamet';
  assert.equal(sjekkSitater([krav('dekket', ekte)], CV)[0].status, 'dekket');
  assert.equal(sjekkSitater([krav('dekket', ekte.replace('teamet', 'firmaet'))], CV)[0].status, 'delvis');
  assert.equal(sjekkSitater([krav('dekket', ekte.toUpperCase())], CV)[0].status, 'delvis');
});

test('FR-25: tomt sitat ved dekket eller delvis regnes som ikke bekreftet', () => {
  assert.equal(sjekkSitater([krav('dekket', '')], CV)[0].status, 'delvis');
  assert.equal(sjekkSitater([krav('delvis', null)], CV)[0].status, 'mangler');
  assert.equal(sjekkSitater([krav('dekket', '   ')], CV)[0].sitatIkkeBekreftet, true);
});

test('FR-24: et krav som mangler, beholder status, får sitat null og er ikke merket', () => {
  const [k] = sjekkSitater([krav('mangler', null)], CV);
  assert.equal(k.status, 'mangler');
  assert.equal(k.sitat, null);
  assert.equal(k.sitatIkkeBekreftet, false);
});

test('FR-25: ekte sitat får sitatIkkeBekreftet false og står urørt', () => {
  const sitat = 'Bachelor i IT og digitalisering, Fjordvik høgskole';
  const [k] = sjekkSitater([krav('dekket', sitat)], CV);
  assert.deepEqual(k, { ...krav('dekket', sitat), sitatIkkeBekreftet: false });
});

test('FR-25: sitat fra cv.pdf med andre linjeskift og mellomrom blir godtatt', async () => {
  const pdf = await hentCvTekst(readFileSync(join(settMappe(1), 'cv.pdf')));
  assert.equal(pdf.ok, true);
  // I PDF-en står «Har» på én linje og «laget flere …» på neste.
  assert.match(pdf.tekst, /Har\nlaget flere studentprosjekter/);
  for (const sitat of [
    'Har laget flere studentprosjekter i Python og JavaScript',
    'Har  laget flere\tstudentprosjekter i Python\r\nog JavaScript',
  ]) {
    const [k] = sjekkSitater([krav('dekket', sitat)], pdf.tekst);
    assert.equal(k.status, 'dekket', sitat);
    assert.equal(k.sitat, sitat);
  }
});

for (const nr of [1, 2, 3, 4, 5]) {
  test(`FR-25, R3: alle sitatene i mock-svaret for sett ${nr} godtas mot både cv.txt og cv.pdf`, async () => {
    const pdf = await hentCvTekst(readFileSync(join(settMappe(nr), 'cv.pdf')));
    const { krav: alle } = lesMockSvar(`sett-${nr}`);
    for (const cvTekst of [lesSett(nr).cv, pdf.tekst]) {
      const sjekket = sjekkSitater(alle, cvTekst);
      assert.deepEqual(sjekket.map((k) => k.status), alle.map((k) => k.status));
      assert.ok(sjekket.every((k) => k.sitatIkkeBekreftet === false));
    }
  });
}

test('sjekkSitater endrer ikke kravene den får', () => {
  const inn = [krav('dekket', 'Finnes ikke i CV-en')];
  sjekkSitater(inn, CV);
  assert.equal(inn[0].status, 'dekket');
  assert.equal(inn[0].sitat, 'Finnes ikke i CV-en');
});

test('normaliser gjør alle mellomrom og linjeskift om til ett mellomrom og fjerner dem i endene', () => {
  assert.equal(normaliser('  a\n\nb\t c d  '), 'a b c d');
});
