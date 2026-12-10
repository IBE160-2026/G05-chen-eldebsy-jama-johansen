// FR-28 (story 4-2): skjemaet for KI-svaret og valideringen i kode (arkitekturen, «AI and probabilistic boundaries»).
import test from 'node:test';
import assert from 'node:assert/strict';
import { SVAR_SKJEMA, validerSvar } from '../../lib/ai/schema.js';
import { svarFraMock } from '../helpers/stub-klient.js';

const gyldig = () => structuredClone(svarFraMock('sett-1'));

test('svarene fra mock-svar/ for sett 1–5 i KI-formen er gyldige', () => {
  for (const navn of ['sett-1', 'sett-2', 'sett-3', 'sett-4', 'sett-5', 'eksempel']) {
    const r = validerSvar(svarFraMock(navn));
    assert.equal(r.ok, true, `${navn}: ${r.feil}`);
  }
});

test('et gyldig svar gir kravene og brevforslagene tilbake med samme innhold', () => {
  const r = validerSvar(gyldig());
  assert.equal(r.ok, true);
  assert.equal(r.svar.krav.length, 8);
  assert.equal(r.svar.stillingstittel, 'Sommerutvikler – web');
  assert.deepEqual(r.svar.krav[0].ats, { niva: 'høy', forklaring: gyldig().krav[0].ats.forklaring });
});

const ugyldige = {
  'ikke et objekt': () => 'tekst',
  null: () => null,
  'mangler krav': (s) => { delete s.krav; },
  'ingen krav': (s) => { s.krav = []; },
  'over 20 krav': (s) => { s.krav = Array.from({ length: 21 }, () => s.krav[0]); },
  'ukjent status': (s) => { s.krav[0].status = 'oppfylt'; },
  'ukjent ATS-nivå': (s) => { s.krav[0].ats.niva = 'veldig høy'; },
  'mangler ats': (s) => { delete s.krav[0].ats; },
  'tom begrunnelse': (s) => { s.krav[0].begrunnelse = '  '; },
  'tomt krav': (s) => { s.krav[0].krav = ''; },
  'onskelig er tekst': (s) => { s.krav[0].onskelig = 'nei'; },
  'dekket uten sitat': (s) => { s.krav[0].sitat = null; },
  'delvis med tomt sitat': (s) => { const k = s.krav.find((x) => x.status === 'delvis'); k.sitat = ''; },
  'stillingstittel er ikke tekst': (s) => { s.stillingstittel = 7; },
  'brevforslag mangler': (s) => { delete s.brevforslag; },
  'brevforslag uten tekst': (s) => { s.brevforslag[0].tekst = ''; },
  'brevforslag uten krav': (s) => { s.brevforslag[0].kravNr = []; },
  'kravNr peker på et krav som ikke finnes': (s) => { s.brevforslag[0].kravNr = [9]; },
  'kravNr er ikke heltall': (s) => { s.brevforslag[0].kravNr = [1.5]; },
};

for (const [navn, endre] of Object.entries(ugyldige)) {
  test(`FR-28: ugyldig svar blir avvist: ${navn}`, () => {
    const s = gyldig();
    const resultat = endre(s);
    const r = validerSvar(resultat === undefined ? s : resultat);
    assert.equal(r.ok, false);
    assert.equal(typeof r.feil, 'string');
  });
}

test('koden rydder: mangler får sitat null og dekket får forslag null', () => {
  const s = gyldig();
  const mangler = s.krav.findIndex((k) => k.status === 'mangler');
  s.krav[mangler].sitat = 'noe KI-en fant på';
  s.krav[0].forslag = 'Et forslag ved dekket';
  const r = validerSvar(s);
  assert.equal(r.ok, true);
  assert.equal(r.svar.krav[mangler].sitat, null);
  assert.equal(r.svar.krav[0].forslag, null);
});

test('JSON-skjemaet til output_config.format har alle feltene og ingen ekstra', () => {
  assert.equal(SVAR_SKJEMA.type, 'object');
  assert.equal(SVAR_SKJEMA.additionalProperties, false);
  assert.deepEqual(SVAR_SKJEMA.required.sort(), ['brevforslag', 'krav', 'stillingstittel']);
  const krav = SVAR_SKJEMA.properties.krav.items;
  assert.equal(krav.additionalProperties, false);
  assert.deepEqual(krav.required.sort(), ['ats', 'begrunnelse', 'forslag', 'krav', 'onskelig', 'sitat', 'status']);
  assert.deepEqual(krav.properties.status.enum, ['dekket', 'delvis', 'mangler']);
  assert.deepEqual(krav.properties.ats.properties.niva.enum, ['høy', 'middels', 'lav']);
  const brev = SVAR_SKJEMA.properties.brevforslag.items;
  assert.deepEqual(brev.required.sort(), ['kravNr', 'tekst']);
  assert.ok(!JSON.stringify(SVAR_SKJEMA).includes('matchScore'), 'KI-en gir ingen score (FR-26)');
});
