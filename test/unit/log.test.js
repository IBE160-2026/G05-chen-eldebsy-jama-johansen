import test from 'node:test';
import assert from 'node:assert/strict';
import { createLogger, ruteUtenId } from '../../lib/log.js';

function nyLogg() {
  const linjer = [];
  const log = createLogger({ write: (l) => linjer.push(l), now: () => new Date('2026-12-10T12:00:00Z') });
  return { log, linjer };
}

test('NFR-3: bare felt fra hvitelista skrives (AD-12)', () => {
  const { log, linjer } = nyLogg();
  log.request({
    metode: 'POST',
    rute: '/api/analyser',
    status: 201,
    ms: 12,
    modus: 'demo',
    feilkode: undefined,
    body: 'CV-tekst som aldri skal logges',
    cvTekst: 'Sara Nguyen Lie',
  });
  assert.equal(linjer.length, 1);
  const felt = JSON.parse(linjer[0]);
  assert.deepEqual(Object.keys(felt).sort(), ['metode', 'modus', 'ms', 'rute', 'status', 'tid']);
  assert.equal(felt.tid, '2026-12-10T12:00:00.000Z');
  assert.ok(!linjer[0].includes('Sara'));
  assert.ok(!linjer[0].includes('CV-tekst'));
});

test('NFR-3: feilkode er tillatt, melding er det ikke', () => {
  const { log, linjer } = nyLogg();
  log.request({ metode: 'GET', rute: '/x', status: 500, ms: 1, modus: 'claude', feilkode: 'ki_feil', melding: 'hemmelig' });
  const felt = JSON.parse(linjer[0]);
  assert.equal(felt.feilkode, 'ki_feil');
  assert.equal(felt.melding, undefined);
});

test('AD-12: ruten logges uten id og uten spørrestreng', () => {
  assert.equal(ruteUtenId('/analyse/q3XvAbCdEfGhIjKlMnOpQr'), '/analyse/:id');
  assert.equal(ruteUtenId('/api/analyser/q3XvAbCdEfGhIjKlMnOpQr'), '/api/analyser/:id');
  assert.equal(ruteUtenId('/logg-inn?utlopt=1'), '/logg-inn');
  assert.equal(ruteUtenId('/css/app.css'), '/css/app.css');
  assert.equal(ruteUtenId('/api/meta'), '/api/meta');
});

test('AD-12: ruter med ukjent innhold blir ikke logget som de er', () => {
  assert.equal(ruteUtenId('/Sara%20Nguyen%20Lie'), '/:id');
  assert.equal(ruteUtenId('/api/x/Æøå tekst'), '/api/x/:id');
});

test('NFR-3 og AD-12 (story 4-2): KI-feil logges med feilkode, type og HTTP-status, aldri meldingen', () => {
  const { log, linjer } = nyLogg();
  log.kiFeil({ feilkode: 'ki_feil', type: 'authentication_error', httpStatus: 401, melding: 'Sara Nguyen Lie' });
  log.kiFeil({ feilkode: 'ki_tidsavbrudd' });
  log.kiFeil({ feilkode: 'noe annet', type: 'Sara Nguyen Lie har CV', httpStatus: '401 Sara' });
  assert.deepEqual(JSON.parse(linjer[0]), {
    tid: '2026-12-10T12:00:00.000Z', feilkode: 'ki_feil', type: 'authentication_error', httpStatus: 401,
  });
  assert.deepEqual(JSON.parse(linjer[1]), { tid: '2026-12-10T12:00:00.000Z', feilkode: 'ki_tidsavbrudd' });
  // Ukjent feilkode, type med mellomrom og status som ikke er et tall blir ikke skrevet.
  assert.deepEqual(JSON.parse(linjer[2]), { tid: '2026-12-10T12:00:00.000Z' });
  assert.ok(!linjer.join('\n').includes('Sara'));
});

test('R2 og R3 (code review E04): KI-feil logges med årsak og tokens, men bare kjente årsaker og hele tall', () => {
  const { log, linjer } = nyLogg();
  log.kiFeil({ feilkode: 'ki_ugyldig_svar', arsak: 'skjema', tokensInn: 1800, tokensUt: 100 });
  log.kiFeil({ feilkode: 'ki_ugyldig_svar', arsak: 'Sara Nguyen Lie', tokensInn: '12 Sara', tokensUt: -1 });
  assert.deepEqual(JSON.parse(linjer[0]), {
    tid: '2026-12-10T12:00:00.000Z', feilkode: 'ki_ugyldig_svar', arsak: 'skjema', tokensInn: 1800, tokensUt: 100,
  });
  assert.deepEqual(JSON.parse(linjer[1]), { tid: '2026-12-10T12:00:00.000Z', feilkode: 'ki_ugyldig_svar' });
  assert.ok(!linjer.join('\n').includes('Sara'));
});
