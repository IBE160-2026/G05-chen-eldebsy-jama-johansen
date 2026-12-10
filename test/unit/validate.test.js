import test from 'node:test';
import assert from 'node:assert/strict';
import { validerKonto } from '../../lib/validate.js';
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
