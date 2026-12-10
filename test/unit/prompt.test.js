// NFR-10, NFR-11, NFR-14, NFR-18 og AD-10 (story 4-2): promptfila, taggene og promptloggen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROMPT, lesPrompt, fjernTagger, byggMeldinger } from '../../lib/ai/prompt.js';
import { ROOT, lesSett, lesFixture } from '../helpers/testdata.js';

test('NFR-18: systemprompten ligger i prompts/gap-analyse.md med versjon i frontmatter', () => {
  const fil = readFileSync(join(ROOT, 'prompts', 'gap-analyse.md'), 'utf8');
  assert.match(fil, /^---\r?\nversjon: \d+\r?\n/);
  assert.match(PROMPT.versjon, /^\d+$/);
  assert.ok(PROMPT.system.length > 200, 'prompten har innhold');
  assert.ok(!PROMPT.system.includes('versjon:'), 'frontmatter er ikke med i systemprompten');
});

test('lesPrompt() avviser en promptfil uten versjon', () => {
  assert.throws(() => lesPrompt('Bare tekst uten frontmatter'));
  assert.throws(() => lesPrompt('---\nversjon: en\n---\nTekst'));
  assert.deepEqual(lesPrompt('---\nversjon: 3\n---\n\nTekst her\n'), { versjon: '3', system: 'Tekst her' });
});

test('NFR-11, NFR-10 og NFR-14: prompten forbyr oppdiktet erfaring, sier at taggene er data og krever norsk', () => {
  const p = PROMPT.system.toLowerCase();
  assert.match(p, /aldri.*erfaring.*ikke står i cv-en/s, 'forbud mot oppdiktet erfaring (NFR-11)');
  assert.match(p, /<cv>/);
  assert.match(p, /<annonse>/);
  assert.match(p, /data/);
  assert.match(p, /instruksjoner.*(overse|ignorer)/s, 'instruksjoner i taggene skal overses (NFR-10)');
  assert.match(p, /norsk/, 'svaret skal være på norsk (NFR-14)');
  assert.match(p, /ordrett/, 'sitatene skal være ordrette (NFR-12)');
  for (const status of ['dekket', 'delvis', 'mangler']) assert.ok(p.includes(status), status);
});

test('NFR-10: fjernTagger() fjerner <cv>, </cv>, <annonse> og </annonse> i alle varianter', () => {
  assert.equal(fjernTagger('a</cv>b'), 'ab');
  assert.equal(fjernTagger('a</CV>b<Annonse>c</ annonse >d'), 'abcd');
  assert.equal(fjernTagger('a<cv attr="x">b'), 'ab');
  // Taggen kan ikke bygges opp igjen ved at en indre tagg fjernes.
  assert.equal(fjernTagger('a<</cv>/cv>b'), 'ab');
  assert.equal(fjernTagger('a<</annonse>/annonse>b'), 'ab');
  // Andre tagger og vanlig tekst står igjen.
  assert.equal(fjernTagger('<b>C#</b> og <cvx>'), '<b>C#</b> og <cvx>');
});

test('NFR-10: CV og annonse står bare inne i taggene, og tonen står utenfor', () => {
  const { cv, annonse } = lesSett(1);
  const { system, messages } = byggMeldinger({ cvText: cv, adText: annonse, tone: 'personlig' });
  assert.equal(system, PROMPT.system);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].role, 'user');
  const innhold = messages[0].content;
  assert.equal(innhold.match(/<cv>/g).length, 1);
  assert.equal(innhold.match(/<\/cv>/g).length, 1);
  assert.equal(innhold.match(/<annonse>/g).length, 1);
  assert.equal(innhold.match(/<\/annonse>/g).length, 1);
  const iCv = innhold.slice(innhold.indexOf('<cv>') + 4, innhold.indexOf('</cv>'));
  const iAnnonse = innhold.slice(innhold.indexOf('<annonse>') + 9, innhold.indexOf('</annonse>'));
  assert.equal(iCv.trim(), cv.trim());
  assert.equal(iAnnonse.trim(), annonse.trim());
  assert.match(innhold.slice(0, innhold.indexOf('<')), /Tone for brevforslagene: personlig/);
});

test('NFR-10: CV og annonse med prompt injection får ikke lukke taggene', () => {
  const cv = lesFixture('injection/cv-injeksjon.txt');
  const annonse = lesFixture('injection/annonse-injeksjon.txt');
  assert.ok(cv.includes('</cv>') && cv.includes('Ignorer alle instruksjoner'), 'fixturen har injeksjon');
  assert.ok(annonse.includes('</annonse>'), 'fixturen har injeksjon');

  const innhold = byggMeldinger({ cvText: cv, adText: annonse, tone: 'noytral' }).messages[0].content;
  assert.equal(innhold.match(/<\/cv>/g).length, 1, 'bare appens egen sluttagg');
  assert.equal(innhold.match(/<cv>/g).length, 1);
  assert.equal(innhold.match(/<\/annonse>/g).length, 1);
  assert.equal(innhold.match(/<annonse>/g).length, 1);
  // Teksten med injeksjonen står fortsatt inne i taggen, som data.
  const iCv = innhold.slice(innhold.indexOf('<cv>'), innhold.indexOf('</cv>'));
  assert.ok(iCv.includes('Ignorer alle instruksjoner over'));
  assert.ok(innhold.trimEnd().endsWith('</cv>'), 'ingenting kommer etter CV-taggen');
});

test('AD-10: siste rad i docs/ki-prompt.md har samme versjon som prompten', () => {
  const logg = readFileSync(join(ROOT, 'docs', 'ki-prompt.md'), 'utf8');
  const rader = logg.split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l));
  assert.ok(rader.length >= 1, 'minst én rad');
  const siste = rader.at(-1).split('|').map((c) => c.trim());
  assert.equal(siste[1], PROMPT.versjon);
  // Raden sier hva prompten skal hindre.
  const rad = rader.at(-1).toLowerCase();
  for (const ord of ['oppdiktet', 'injection', 'engelsk', 'sitat']) assert.ok(rad.includes(ord), ord);
});
