// API-testene for story 2-1: registrering, innlogging, utlogging, sperre og sesjon (FR-6–FR-10, NFR-5, NFR-6, AD-7).
import test from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { startApp, cookieFra } from '../helpers/start-app.js';
import { MELDINGER } from '../../lib/messages.js';

const MIN = 60 * 1000;

async function feil(res) {
  return (await res.json()).feil;
}

test('FR-6: passord på 7 tegn gir M10, passord på 8 tegn gir 201', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const kort = await app.post('/api/registrer', { epost: 'sju@eksempel.no', passord: '1234567' });
  assert.equal(kort.status, 400);
  assert.deepEqual(await feil(kort), { kode: 'passord_for_kort', melding: MELDINGER.M10, felt: 'passord' });

  const ok = await app.post('/api/registrer', { epost: 'atte@eksempel.no', passord: '12345678' });
  assert.equal(ok.status, 201);
});

test('FR-6: «ola@» gir M9', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const res = await app.post('/api/registrer', { epost: 'ola@', passord: 'passord123' });
  assert.equal(res.status, 400);
  assert.deepEqual(await feil(res), { kode: 'epost_ugyldig', melding: MELDINGER.M9, felt: 'epost' });
});

test('FR-6: samme e-post to ganger gir 400 med FR-6-teksten, samme statuskode som andre avvisninger', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  assert.equal((await app.post('/api/registrer', { epost: 'kari@eksempel.no', passord: 'passord123' })).status, 201);
  const igjen = await app.post('/api/registrer', { epost: 'Kari@eksempel.no', passord: 'annet-passord' });
  assert.equal(igjen.status, 400);
  assert.deepEqual(await feil(igjen), { kode: 'konto_ikke_opprettet', melding: MELDINGER.kontoIkkeOpprettet });
  assert.equal(igjen.headers.get('set-cookie'), null);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM brukere').get().n, 1);
});

test('FR-6: manglende eller feil body gir 400, ikke 500', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  assert.equal((await app.post('/api/registrer', {})).status, 400);
  const ødelagt = await fetch(`${app.url}/api/registrer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: app.url },
    body: '{ikke json',
  });
  assert.equal(ødelagt.status, 400);
});

test('FR-7: registreringen setter sesjonscookien, og brukeren er innlogget', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('ny@eksempel.no');
  assert.match(cookie, /^sid=[A-Za-z0-9_-]{43}$/);
  const meta = await (await fetch(`${app.url}/api/meta`, { headers: { Cookie: cookie } })).json();
  assert.equal(meta.innlogget, true);
  const side = await fetch(`${app.url}/ny-analyse`, { headers: { Cookie: cookie }, redirect: 'manual' });
  assert.equal(side.status, 200);
});

test('NFR-6: Set-Cookie etter innlogging har HttpOnly, SameSite=Lax og Path=/', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('flagg@eksempel.no', 'passord123');
  const res = await app.post('/api/logg-inn', { epost: 'flagg@eksempel.no', passord: 'passord123' });
  assert.equal(res.status, 200);
  const satt = res.headers.get('set-cookie');
  assert.match(satt, /^sid=[A-Za-z0-9_-]{43};/);
  assert.match(satt, /;\s*HttpOnly/i);
  assert.match(satt, /;\s*SameSite=Lax/i);
  assert.match(satt, /;\s*Path=\//i);
});

test('FR-8: feil passord og ukjent e-post gir samme melding', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('per@eksempel.no', 'passord123');
  const feilPassord = await app.post('/api/logg-inn', { epost: 'per@eksempel.no', passord: 'feil-passord' });
  const ukjent = await app.post('/api/logg-inn', { epost: 'ukjent@eksempel.no', passord: 'passord123' });
  assert.equal(feilPassord.status, 401);
  assert.equal(ukjent.status, 401);
  const a = await feil(feilPassord);
  assert.deepEqual(a, { kode: 'feil_innlogging', melding: 'Feil e-post eller passord' });
  assert.deepEqual(await feil(ukjent), a);
  assert.equal(feilPassord.headers.get('set-cookie'), null);
});

test('FR-8: riktig e-post (med store bokstaver) og passord logger inn', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('lise@eksempel.no', 'passord123');
  const res = await app.post('/api/logg-inn', { epost: 'LISE@eksempel.no', passord: 'passord123' });
  assert.equal(res.status, 200);
  const cookie = cookieFra(res);
  const meta = await (await fetch(`${app.url}/api/meta`, { headers: { Cookie: cookie } })).json();
  assert.equal(meta.innlogget, true);
});

test('FR-8: 5 feil passord, så riktig passord gir 429 og sperremeldingen', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('sperret@eksempel.no', 'passord123');
  for (let i = 0; i < 5; i++) {
    const res = await app.post('/api/logg-inn', { epost: 'sperret@eksempel.no', passord: `feil-${i}-passord` });
    assert.equal(res.status, 401, `forsøk ${i + 1}`);
  }
  const riktig = await app.post('/api/logg-inn', { epost: 'sperret@eksempel.no', passord: 'passord123' });
  assert.equal(riktig.status, 429);
  assert.deepEqual(await feil(riktig), { kode: 'for_mange_forsok', melding: MELDINGER.forMangeForsok });
  assert.equal(riktig.headers.get('set-cookie'), null);
});

test('FR-8: 5 feil med en ukjent e-post gir samme 429 og melding', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  for (let i = 0; i < 5; i++) {
    await app.post('/api/logg-inn', { epost: 'finnes.ikke@eksempel.no', passord: 'passord123' });
  }
  const res = await app.post('/api/logg-inn', { epost: 'finnes.ikke@eksempel.no', passord: 'passord123' });
  assert.equal(res.status, 429);
  assert.deepEqual(await feil(res), { kode: 'for_mange_forsok', melding: MELDINGER.forMangeForsok });
});

test('FR-8: 15 min etter første feil gir riktig passord 200 (falske tidtakere)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  await app.registrer('vent@eksempel.no', 'passord123');

  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  for (let i = 0; i < 5; i++) {
    await app.post('/api/logg-inn', { epost: 'vent@eksempel.no', passord: 'feil-passord' });
  }
  assert.equal((await app.post('/api/logg-inn', { epost: 'vent@eksempel.no', passord: 'passord123' })).status, 429);

  t.mock.timers.tick(15 * MIN);
  assert.equal((await app.post('/api/logg-inn', { epost: 'vent@eksempel.no', passord: 'passord123' })).status, 200);
});

test('FR-9: utlogging sletter sesjonsraden og cookien', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('ut@eksempel.no');
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 1);

  const res = await app.post('/api/logg-ut', undefined, { cookie });
  assert.equal(res.status, 204);
  assert.match(res.headers.get('set-cookie'), /^sid=;/);
  assert.match(res.headers.get('set-cookie'), /(Max-Age=0|Expires=Thu, 01 Jan 1970)/i);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 0);

  // Den gamle cookien gir ingen tilgang lenger.
  const side = await fetch(`${app.url}/ny-analyse`, { headers: { Cookie: cookie }, redirect: 'manual' });
  assert.equal(side.status, 302);
  assert.equal(side.headers.get('location'), '/logg-inn');
});

test('FR-9: utlogging uten sesjon gir 401', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  const res = await app.post('/api/logg-ut');
  assert.equal(res.status, 401);
});

test('FR-10: GET /api/analyser uten cookie gir 401 uten data', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  for (const cookie of [undefined, 'sid=ukjent-token']) {
    const res = await fetch(`${app.url}/api/analyser`, { headers: cookie ? { Cookie: cookie } : {} });
    assert.equal(res.status, 401);
    assert.deepEqual(await res.json(), { feil: { kode: 'ikke_innlogget', melding: MELDINGER.ikkeInnlogget } });
  }
});

test('FR-10: alle beskyttede /api-ruter i arkitekturen gir 401 uten sesjon', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const ruter = [
    ['GET', '/api/eksempel'],
    ['GET', '/api/analyser'],
    ['GET', '/api/analyser/q3XvAbCdEfGhIjKlMnOpQr'],
    ['POST', '/api/analyser'],
    ['DELETE', '/api/analyser/q3XvAbCdEfGhIjKlMnOpQr'],
    ['DELETE', '/api/analyser'],
    ['DELETE', '/api/konto'],
    ['POST', '/api/logg-ut'],
  ];
  for (const [method, sti] of ruter) {
    const res = await fetch(`${app.url}${sti}`, { method, headers: { Origin: app.url } });
    assert.equal(res.status, 401, `${method} ${sti}`);
    assert.equal((await res.json()).feil.kode, 'ikke_innlogget');
  }
});

test('FR-10: beskyttede sider uten sesjon sender til /logg-inn', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  for (const sti of ['/ny-analyse', '/analyse/q3XvAbCdEfGhIjKlMnOpQr', '/historikk']) {
    const res = await fetch(`${app.url}${sti}`, { redirect: 'manual' });
    assert.equal(res.status, 302, sti);
    assert.equal(res.headers.get('location'), '/logg-inn', sti);
  }
  for (const sti of ['/logg-inn', '/registrer', '/personvern']) {
    assert.equal((await fetch(`${app.url}${sti}`, { redirect: 'manual' })).status, 200, sti);
  }
});

test('NFR-6: sist_aktiv 8 t + 1 min tilbake gir 302 til /logg-inn?utlopt=1, og siden har M15', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('gammel@eksempel.no');
  app.db.prepare('UPDATE sesjoner SET sist_aktiv = ?').run(new Date(Date.now() - (8 * 60 + 1) * MIN).toISOString());

  const res = await fetch(`${app.url}/ny-analyse`, { headers: { Cookie: cookie }, redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/logg-inn?utlopt=1');
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM sesjoner').get().n, 0);

  const side = await (await fetch(`${app.url}/logg-inn?utlopt=1`)).text();
  assert.ok(side.includes(MELDINGER.M15));
  assert.ok(!(await (await fetch(`${app.url}/logg-inn`)).text()).includes(MELDINGER.M15));
});

test('NFR-6: / med utløpt sesjon sender også til /logg-inn?utlopt=1, så M15 vises (code review E02 R4)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('rot-gammel@eksempel.no');
  app.db.prepare('UPDATE sesjoner SET sist_aktiv = ?').run(new Date(Date.now() - (8 * 60 + 1) * MIN).toISOString());

  const res = await fetch(`${app.url}/`, { headers: { Cookie: cookie }, redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/logg-inn?utlopt=1');
});

test('NFR-6: utløpt sesjon mot API-et gir 401', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('api-gammel@eksempel.no');
  app.db.prepare('UPDATE sesjoner SET sist_aktiv = ?').run(new Date(Date.now() - (8 * 60 + 1) * MIN).toISOString());
  const res = await fetch(`${app.url}/api/analyser`, { headers: { Cookie: cookie } });
  assert.equal(res.status, 401);
});

test('AD-7: POST fra en annen origin eller uten Origin gir 403', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const annen = await app.post('/api/registrer', { epost: 'x@eksempel.no', passord: 'passord123' }, { origin: 'http://evil.example' });
  assert.equal(annen.status, 403);
  assert.equal((await feil(annen)).kode, 'ugyldig_origin');

  const uten = await app.post('/api/logg-inn', { epost: 'x@eksempel.no', passord: 'passord123' }, { origin: null });
  assert.equal(uten.status, 403);

  const cookie = await app.registrer('origin@eksempel.no');
  const slett = await fetch(`${app.url}/api/konto`, { method: 'DELETE', headers: { Cookie: cookie, Origin: 'http://evil.example' } });
  assert.equal(slett.status, 403);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM brukere').get().n, 1);
});

test('GET / sender til /ny-analyse med sesjon og til /logg-inn uten', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const cookie = await app.registrer('rot@eksempel.no');
  const med = await fetch(`${app.url}/`, { headers: { Cookie: cookie }, redirect: 'manual' });
  assert.equal(med.headers.get('location'), '/ny-analyse');
  const uten = await fetch(`${app.url}/`, { redirect: 'manual' });
  assert.equal(uten.headers.get('location'), '/logg-inn');
});

test('NFR-3: e-post og passord havner ikke i loggen', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('logg.sjekk@eksempel.no', 'hemmelig-passord');
  await app.post('/api/logg-inn', { epost: 'logg.sjekk@eksempel.no', passord: 'feil-hemmelighet' });
  const logg = app.logLines.join('\n');
  assert.ok(!logg.includes('logg.sjekk'));
  assert.ok(!logg.includes('hemmelig'));
});

test('FR-8: 10 samtidige feil forsøk slipper ikke forbi sperren (code review E02 R1)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('samtidig@eksempel.no', 'passord123');
  const svar = await Promise.all(
    Array.from({ length: 10 }, (_, i) => app.post('/api/logg-inn', { epost: 'samtidig@eksempel.no', passord: `feil-${i}-passord` })),
  );
  const statuser = svar.map((r) => r.status);
  assert.equal(statuser.filter((s) => s === 401).length, 5, `statuser: ${statuser}`);
  assert.equal(statuser.filter((s) => s === 429).length, 5, `statuser: ${statuser}`);
});

test('FR-8: riktig passord etter 4 feil nullstiller telleren (code review E02 R1)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  await app.registrer('fire@eksempel.no', 'passord123');
  for (let i = 0; i < 4; i++) await app.post('/api/logg-inn', { epost: 'fire@eksempel.no', passord: 'feil-passord' });
  assert.equal((await app.post('/api/logg-inn', { epost: 'fire@eksempel.no', passord: 'passord123' })).status, 200);
  for (let i = 0; i < 4; i++) {
    assert.equal((await app.post('/api/logg-inn', { epost: 'fire@eksempel.no', passord: 'feil-passord' })).status, 401);
  }
});

// S2 i docs/sikkerhet.md: Origin sammenlignes med Host, som klienten bestemmer. En side på et fremmed domene som peker
// til 127.0.0.1 (DNS rebinding), sender samme fremmede navn i begge. Bare lokale vertsnavn godtas.
function postMedHost(app, sti, { host, origin, cookie, metode = 'POST', body = {} }) {
  const data = JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = request(`${app.url}${sti}`, {
      method: metode,
      headers: {
        Host: host, Origin: origin, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data),
        ...(cookie ? { Cookie: cookie } : {}),
      },
    }, (res) => {
      let tekst = '';
      res.on('data', (del) => { tekst += del; });
      res.on('end', () => resolve({ status: res.statusCode, body: tekst ? JSON.parse(tekst) : null }));
    });
    req.on('error', reject);
    req.end(data);
  });
}

test('S2: POST og DELETE med et fremmed vertsnavn i både Host og Origin gir 403 (DNS rebinding)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  const ny = { epost: 'rebind@eksempel.no', passord: 'passord123' };

  const reg = await postMedHost(app, '/api/registrer', { host: 'ond.example:3000', origin: 'http://ond.example:3000', body: ny });
  assert.equal(reg.status, 403);
  assert.equal(reg.body.feil.kode, 'ugyldig_origin');
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM brukere').get().n, 0);

  const cookie = await app.registrer('offer@eksempel.no');
  const slett = await postMedHost(app, '/api/konto', {
    host: 'ond.example', origin: 'http://ond.example', cookie, metode: 'DELETE',
  });
  assert.equal(slett.status, 403);
  assert.equal(app.db.prepare('SELECT COUNT(*) AS n FROM brukere').get().n, 1);
});

test('S2: localhost, 127.0.0.1 og [::1] med port godtas fortsatt', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  const port = new URL(app.url).port;
  for (const [i, host] of ['localhost', '127.0.0.1', '[::1]'].entries()) {
    const res = await postMedHost(app, '/api/registrer', {
      host: `${host}:${port}`, origin: `http://${host}:${port}`, body: { epost: `lokal${i}@eksempel.no`, passord: 'passord123' },
    });
    assert.equal(res.status, 201, host);
  }
});

