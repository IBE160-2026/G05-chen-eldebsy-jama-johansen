import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from '../helpers/start-app.js';
import { DEMOBANNER } from '../../lib/pages.js';

// De seks sidene fra EXPERIENCE.md (Information Architecture) og arkitekturen (API, Sider).
const SIDER = [
  { sti: '/logg-inn', tittel: 'Logg inn – CV-assistenten' },
  { sti: '/registrer', tittel: 'Opprett konto – CV-assistenten' },
  { sti: '/ny-analyse', tittel: 'Ny analyse – CV-assistenten' },
  { sti: '/analyse/q3XvAbCdEfGhIjKlMnOpQr', tittel: 'Resultat – CV-assistenten' },
  { sti: '/historikk', tittel: 'Analysehistorikk – CV-assistenten' },
  { sti: '/personvern', tittel: 'Personvern – CV-assistenten' },
];

// De beskyttede sidene krever innlogging (FR-10), så alle sidene hentes med en sesjon.
function hent(app, sti, cookie) {
  return fetch(`${app.url}${sti}`, { headers: { Cookie: cookie } });
}

test('FR-2: alle seks sidene har demobanneret i demomodus', async (t) => {
  const app = await startApp({ env: {} });
  t.after(() => app.close());
  const cookie = await app.registrer();

  for (const { sti, tittel } of SIDER) {
    const res = await hent(app, sti, cookie);
    assert.equal(res.status, 200, sti);
    assert.match(res.headers.get('content-type'), /text\/html/);
    const html = await res.text();
    assert.ok(html.includes(DEMOBANNER), `banneret mangler på ${sti}`);
    assert.ok(html.includes('Demomodus: appen viser lagrede eksempelsvar. Ingenting sendes til Anthropic.'));
    assert.ok(!html.includes('<!--DEMOBANNER-->'), `plassholderen står igjen på ${sti}`);
    assert.ok(html.includes(`<title>${tittel}</title>`), sti);
  }
});

test('FR-2: i Claude-modus finnes ikke banneret i HTML-en', async (t) => {
  const app = await startApp({ env: { ANTHROPIC_API_KEY: 'sk-ant-falsk-nokkel' } });
  t.after(() => app.close());
  const cookie = await app.registrer();

  for (const { sti } of SIDER) {
    const res = await hent(app, sti, cookie);
    assert.equal(res.status, 200, sti);
    const html = await res.text();
    assert.ok(!html.includes('demobanner'), `banneret finnes på ${sti}`);
    assert.ok(!html.includes('Demomodus'), `bannerteksten finnes på ${sti}`);
    assert.ok(!html.includes('<!--DEMOBANNER-->'), `plassholderen står igjen på ${sti}`);
  }
});

test('sidene følger tilgjengelighetsgulvet: lang="nb", hopp-lenke og landemerker', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  const cookie = await app.registrer();

  for (const { sti } of SIDER) {
    const html = await (await hent(app, sti, cookie)).text();
    assert.ok(html.includes('<html lang="nb">'), sti);
    assert.ok(html.includes('href="#hovedinnhold"'), sti);
    for (const tag of ['<header', '<nav', '<main id="hovedinnhold"', '<footer']) {
      assert.ok(html.includes(tag), `${tag} mangler på ${sti}`);
    }
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, `én h1 på ${sti}`);
    // Banneret ligger i header, etter hopp-lenken (EXPERIENCE.md, Demobanner).
    const hopp = html.indexOf('href="#hovedinnhold"');
    const banner = html.indexOf(DEMOBANNER);
    const headerSlutt = html.indexOf('</header>');
    assert.ok(hopp < banner && banner < headerSlutt, `banneret står feil på ${sti}`);
  }
});

test('GET / uten sesjon sender til /logg-inn', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const res = await fetch(`${app.url}/`, { redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), '/logg-inn');
});

test('sikkerhetshodene er satt (arkitekturen, Security and privacy)', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const res = await fetch(`${app.url}/logg-inn`);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('referrer-policy'), 'same-origin');
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('CSS serveres, men HTML-filene med plassholder gjør ikke det', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const css = await fetch(`${app.url}/css/app.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /text\/css/);

  const raa = await fetch(`${app.url}/logg-inn.html`);
  assert.equal(raa.status, 404);
});

// Story 3-1: nettleseren og serveren bruker samme meldingstekster fra lib/messages.js (UX).
test('UX: /js/messages.js er lib/messages.js, servert som JavaScript', async (t) => {
  const app = await startApp();
  t.after(() => app.close());

  const res = await fetch(`${app.url}/js/messages.js`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /javascript/);
  const kilde = await res.text();
  assert.ok(kilde.includes('Filen er tom. Velg en CV-fil med innhold.'));
  assert.ok(kilde.includes('Filen er for stor. Grensen er 5 MB.'));
  assert.ok(!/^\s*import\s/m.test(kilde), 'fila må virke i nettleseren uten import');
});

test('FR-12: «Ny analyse» har CV-feltet for PDF og TXT, maks 5 MB', async (t) => {
  const app = await startApp();
  t.after(() => app.close());
  const cookie = await app.registrer();

  const html = await (await hent(app, '/ny-analyse', cookie)).text();
  assert.match(html, /<h2[^>]*>1\s*(&nbsp;)?\s*CV-en din<\/h2>/);
  assert.match(html, /<input id="cv" name="cv" type="file" accept="\.pdf,\.txt"/);
  assert.match(html, /<label for="cv"[^>]*>Velg CV-fil<\/label>/);
  assert.ok(html.includes('PDF eller TXT, maks 5 MB'));
  assert.ok(html.includes('<script type="module" src="/js/ny-analyse.js"></script>'));
});
