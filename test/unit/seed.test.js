// Testbrukeren og eksempelanalysen (story 2-2, FR-5, NFR-1).
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb } from '../../lib/db.js';
import { createUsers } from '../../lib/users.js';
import { createAnalyses } from '../../lib/analyses.js';
import { seed, TESTBRUKER } from '../../lib/seed.js';
import { DekrypteringsFeil, dekrypter } from '../../lib/crypto.js';
import { ROOT, lesSett, lesMockSvar } from '../helpers/testdata.js';

function oppsett(path = ':memory:') {
  const db = openDb(path);
  const nokkel = randomBytes(32);
  return { db, nokkel, analyses: createAnalyses(db, nokkel), kjor: () => seed({ db, nokkel, root: ROOT }) };
}

function testbrukerId(db) {
  return Number(db.prepare('SELECT id FROM brukere WHERE epost = ?').get(TESTBRUKER.epost).id);
}

test('FR-5: tom database gir testbrukeren med én eksempelanalyse av sett 1', async () => {
  const { db, analyses, kjor } = oppsett();
  const svar = await kjor();
  assert.deepEqual(svar, { brukerOpprettet: true, analyseOpprettet: true });

  const bruker = await createUsers(db).loggInn(TESTBRUKER);
  assert.ok(bruker, 'testbrukeren kan logge inn');

  const liste = analyses.liste(bruker.id);
  assert.equal(liste.length, 1);
  assert.equal(liste[0].stillingstittel, lesMockSvar('sett-1').stillingstittel);
  assert.equal(liste[0].eksempelsvar, false);

  const rad = db.prepare('SELECT kilde, modell, tone FROM analyser').get();
  assert.deepEqual({ ...rad }, { kilde: 'seed', modell: 'mock', tone: 'noytral' });

  const analyse = analyses.hent(bruker.id, liste[0].id);
  assert.equal(analyse.krav.length, lesMockSvar('sett-1').krav.length);
  assert.deepEqual(analyse.brevforslag, lesMockSvar('sett-1').brevforslag.noytral);
  db.close();
});

test('FR-5: seedingen to ganger gir ingen dubletter', async () => {
  const { db, kjor } = oppsett();
  await kjor();
  assert.deepEqual(await kjor(), { brukerOpprettet: false, analyseOpprettet: false });
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM brukere').get().n, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM analyser').get().n, 1);
  db.close();
});

test('FR-5: slettet eksempelanalyse finnes igjen etter ny oppstart', async () => {
  const { db, analyses, kjor } = oppsett();
  await kjor();
  db.prepare('DELETE FROM analyser').run();
  assert.deepEqual(await kjor(), { brukerOpprettet: false, analyseOpprettet: true });
  assert.equal(analyses.liste(testbrukerId(db)).length, 1);
  db.close();
});

test('FR-5: slettet testbruker kommer tilbake med eksempelanalysen ved neste oppstart', async () => {
  const { db, analyses, kjor } = oppsett();
  await kjor();
  db.prepare('DELETE FROM brukere').run();
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM analyser').get().n, 0);
  assert.deepEqual(await kjor(), { brukerOpprettet: true, analyseOpprettet: true });
  assert.equal(analyses.liste(testbrukerId(db)).length, 1);
  db.close();
});

test('NFR-1: ingen linje fra cv.txt eller annonsen, og ikke stillingstittelen, står lesbart i app.db', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'cv-seed-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const fil = join(dir, 'app.db');
  const { db, kjor } = oppsett(fil);
  await kjor();
  db.close();

  const innhold = readFileSync(fil).toString('utf8');
  const { cv, annonse } = lesSett(1);
  const linjer = [...cv.split('\n'), ...annonse.split('\n')].map((l) => l.trim()).filter((l) => l.length >= 12);
  assert.ok(linjer.length > 10, 'testen har linjer å søke etter');
  for (const linje of linjer) {
    assert.equal(innhold.includes(linje), false, `fant «${linje}» i app.db`);
  }
  const mock = lesMockSvar('sett-1');
  assert.equal(innhold.includes(mock.stillingstittel), false);
  assert.equal(innhold.includes(mock.krav[0].begrunnelse), false);
});

test('NFR-1: krypterte felt kopiert til en annen analyse kan ikke dekrypteres', async () => {
  const { db, nokkel, analyses, kjor } = oppsett();
  await kjor();
  const brukerId = testbrukerId(db);
  const seedRad = db.prepare('SELECT id, cv_tekst, resultat FROM analyser').get();

  const annenId = analyses.lagre({
    brukerId,
    tone: 'noytral',
    kilde: 'bruker',
    stillingstittel: 'Annen stilling',
    cvTekst: 'annen cv',
    annonseTekst: 'annen annonse',
    resultat: { krav: [], brevforslag: [] },
  });
  db.prepare('UPDATE analyser SET resultat = ?, cv_tekst = ? WHERE id = ?').run(seedRad.resultat, seedRad.cv_tekst, annenId);

  assert.throws(
    () => analyses.hent(brukerId, annenId),
    (err) => err instanceof DekrypteringsFeil && err.analyseId === annenId && err.felt === 'resultat',
  );
  assert.throws(() => dekrypter(nokkel, annenId, 'cv_tekst', seedRad.cv_tekst), DekrypteringsFeil);
  // Den opprinnelige raden kan fortsatt leses.
  assert.equal(analyses.hent(brukerId, seedRad.id).krav.length, 8);
  db.close();
});

test('AD-8: analyse-id er 22 tegn base64url, og andres analyser finnes ikke', async () => {
  const { db, analyses, kjor } = oppsett();
  await kjor();
  const { id } = db.prepare('SELECT id FROM analyser').get();
  assert.match(id, /^[A-Za-z0-9_-]{22}$/);
  const annen = await createUsers(db).opprett({ epost: 'annen@eksempel.no', passord: 'passord123' });
  assert.equal(analyses.hent(annen.id, id), null);
  assert.deepEqual(analyses.liste(annen.id), []);
  db.close();
});
