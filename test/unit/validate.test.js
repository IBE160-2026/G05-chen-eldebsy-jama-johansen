import test from 'node:test';
import assert from 'node:assert/strict';
import { validerKonto, validerAnnonse, normaliserAnnonse, avkortCv, MIN_ANNONSE, MAKS_ANNONSE, MAKS_CV_TEGN } from '../../lib/validate.js';
import { MELDINGER } from '../../lib/messages.js';

test('FR-6: passord på 7 tegn gir M10, 8 tegn er gyldig', () => {
  assert.deepEqual(validerKonto({ epost: 'ola@eksempel.no', passord: '1234567' }), {
    kode: 'passord_for_kort',
    melding: MELDINGER.M10,
    felt: 'passord',
  });
  assert.equal(validerKonto({ epost: 'ola@eksempel.no', passord: '12345678' }), null);
});

test('FR-6: ugyldige e-postadresser gir M9', () => {
  for (const epost of ['ola@', 'ola', '@eksempel.no', 'ola@eksempel', 'ola @eksempel.no', '', undefined, 42]) {
    assert.deepEqual(
      validerKonto({ epost, passord: '12345678' }),
      { kode: 'epost_ugyldig', melding: MELDINGER.M9, felt: 'epost' },
      String(epost),
    );
  }
});

test('FR-6: gyldige e-postadresser godtas, også med mellomrom rundt', () => {
  for (const epost of ['ola@eksempel.no', ' Kari.Nordmann+cv@uni.himolde.no ', 'a@b.co']) {
    assert.equal(validerKonto({ epost, passord: '12345678' }), null, epost);
  }
});

test('meldingstekstene står ordrett som i EXPERIENCE.md', () => {
  assert.equal(MELDINGER.M9, 'Skriv en gyldig e-postadresse, for eksempel navn@eksempel.no.');
  assert.equal(MELDINGER.M10, 'Passordet må ha minst 8 tegn.');
  assert.equal(MELDINGER.M15, 'Du ble logget ut fordi du ikke har vært aktiv på 8 timer. Logg inn igjen.');
  assert.equal(MELDINGER.kontoIkkeOpprettet, 'Kunne ikke opprette konto. Har du allerede en konto, prøv å logge inn.');
  assert.equal(MELDINGER.feilInnlogging, 'Feil e-post eller passord');
  assert.equal(MELDINGER.forMangeForsok, 'For mange feilede innlogginger. Vent 15 minutter og prøv igjen.');
});

// Story 3-2: annonsen og lengden på CV-en (FR-17, FR-18, M12).

test('FR-17: grensene er 100 og 10 000 tegn', () => {
  assert.equal(MIN_ANNONSE, 100);
  assert.equal(MAKS_ANNONSE, 10_000);
});

test('FR-17: 99 tegn gir M3, 100 og 10 000 godtas, 10 001 gir M4', () => {
  assert.deepEqual(validerAnnonse('a'.repeat(99)), { kode: 'annonse_for_kort', melding: MELDINGER.M3, felt: 'annonse' });
  assert.equal(validerAnnonse('a'.repeat(100)), null);
  assert.equal(validerAnnonse('a'.repeat(10_000)), null);
  assert.deepEqual(validerAnnonse('a'.repeat(10_001)), { kode: 'annonse_for_lang', melding: MELDINGER.M4, felt: 'annonse' });
});

test('FR-17: tegnene telles som tegn, ikke byte, og mellomrom rundt teksten telles ikke', () => {
  assert.equal(validerAnnonse('æ'.repeat(100)), null);
  assert.equal(validerAnnonse(`  ${'a'.repeat(99)}  \n`).kode, 'annonse_for_kort');
});

// Code review E03, R1: nettleseren sender linjeskift i tekstfeltet som CRLF, men teller dem som ett tegn.
test('FR-17: CRLF og CR telles som ett linjeskift, så serveren teller som nettleseren', () => {
  const linjer = (skift) => `${'a'.repeat(99)}${skift}`.repeat(100); // 9 999 tegn med LF etter trim
  assert.equal(validerAnnonse(linjer('\n')), null);
  assert.equal(validerAnnonse(linjer('\r\n')), null);
  assert.equal(validerAnnonse(linjer('\r')), null);
  assert.equal(validerAnnonse(`${linjer('\r\n')}a`).kode, 'annonse_for_lang'); // 10 001 tegn med LF
});

test('FR-17: normaliserAnnonse gir teksten med LF og uten mellomrom rundt, slik den telles og lagres', () => {
  assert.equal(normaliserAnnonse('  a\r\nb\rc\n  '), 'a\nb\nc');
  assert.equal(normaliserAnnonse(undefined), '');
});

test('M12: tom eller manglende annonse gir «Lim inn annonsen.»', () => {
  for (const annonse of [undefined, null, '', '   \n ']) {
    assert.deepEqual(validerAnnonse(annonse), { kode: 'annonse_mangler', melding: MELDINGER.M12annonse, felt: 'annonse' }, String(annonse));
  }
});

test('FR-18: CV på 15 001 tegn kuttes til 15 000 og merkes, 15 000 kuttes ikke', () => {
  assert.equal(MAKS_CV_TEGN, 15_000);
  const lang = avkortCv('a'.repeat(15_001));
  assert.equal(lang.tekst.length, 15_000);
  assert.equal(lang.avkortet, true);
  assert.deepEqual(avkortCv('a'.repeat(15_000)), { tekst: 'a'.repeat(15_000), avkortet: false });
});

test('FR-18: kuttingen deler ikke et tegn utenfor BMP (emoji) i to', () => {
  const { tekst } = avkortCv(`${'a'.repeat(14_999)}😀b`);
  assert.equal([...tekst].length, 15_000);
  assert.ok(tekst.endsWith('😀'));
});

test('meldingstekstene for annonsen og CV-en står ordrett som i EXPERIENCE.md (story 3-2)', () => {
  assert.equal(MELDINGER.M3, 'Annonsen er for kort. Lim inn minst 100 tegn.');
  assert.equal(MELDINGER.M4, 'Annonsen er for lang. Grensen er 10 000 tegn.');
  assert.equal(MELDINGER.M5, 'CV-en er lengre enn 15 000 tegn. Analysen gjelder bare de første 15 000 tegnene.');
  assert.equal(MELDINGER.M12cv, 'Velg en CV-fil.');
  assert.equal(MELDINGER.M12annonse, 'Lim inn annonsen.');
});
