import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adjectiveForms, labVerbPairs, nounCompounds, nounDeclensions, nounForms, verbForms, wordPrepositions } from './sourceTables.ts';
import type { LoadClient } from './tableLoad.ts';

function recorder() {
  const inserts: { text: string; values: unknown[] }[] = [];
  const client: LoadClient = {
    async query(text: string, values: unknown[] = []) {
      inserts.push({ text, values });
      return { rows: [] };
    },
  };
  return { client, inserts };
}

function dirWith(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'source-tables-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(path.join(dir, name), text);
  return dir;
}

const FILES = [
  [verbForms, 'verb_forms.tsv', 'treffen\ttrifft\ttraf\tgetroffen\thaben', ['treffen', 'trifft', 'traf', 'getroffen', 'haben']],
  [nounForms, 'noun_forms.tsv', 'Mut\tMutes\t\tt', ['Mut', 'Mutes', null, true]],
  [nounDeclensions, 'noun_declensions.tsv', 'Tisch\tTisch\tTisch\tTisch\tTisches\tTische\tTische\tTischen\tTische', ['Tisch', 'Tisch', 'Tisch', 'Tisch', 'Tisches', 'Tische', 'Tische', 'Tischen', 'Tische']],
  [nounDeclensions, 'noun_declensions.tsv', 'Montag\tMontag\tMontag\tMontag\tMontags\t\t\t\t', ['Montag', 'Montag', 'Montag', 'Montag', 'Montags', null, null, null, null]],
  [adjectiveForms, 'adjective_forms.tsv', 'gut\tbesser\tam besten', ['gut', 'besser', 'am besten']],
  [nounCompounds, 'noun_compounds.tsv', 'Schule\tHochschule\t812', ['Schule', 'Hochschule', 812]],
] as const;

for (const [source, file, line, values] of FILES) {
  test(`${file}: loads its line, refuses an empty file and one malformed line`, async () => {
    const { client, inserts } = recorder();
    await source.load(client, dirWith({ [file]: `${line}\n` }));
    assert.deepEqual(inserts[0].values, [...values]);
    assert.match(inserts[0].text, new RegExp(`^INSERT INTO ${source.tables[0]} `));
    await assert.rejects(source.load(client, dirWith({ [file]: '' })), /no rows/);
    await assert.rejects(source.load(client, dirWith({ [file]: `${line}\nkaputt\n` })), /malformed line 2/);
  });
}

const PAIR = 'obj\tangreifen\t\tFrau\teine Frau\t85\t12\t3.2\t0.00812\tAkkusativ\n';
const EXAMPLE = 'obj\tangreifen\t\tFrau\t1\tEr griff eine Frau an.\tgriff\tFrau\n';
const LAB = {
  'lab_verb_pairs.tsv': PAIR,
  'lab_verb_pair_examples.tsv': EXAMPLE,
  'lab_noun_genders.tsv': 'Frau\tdie\n',
  'lab_verb_pairs.manifest': 'pairs\t1\nexamples\t1\ngenders\t1\n',
};

test('lab: loads all three tables', async () => {
  const { client, inserts } = recorder();
  await labVerbPairs.load(client, dirWith(LAB));
  assert.deepEqual(inserts.map((i) => i.text.split(' ')[2]), ['lab_verb_pairs', 'lab_verb_pair_examples', 'lab_noun_genders']);
  assert.deepEqual(inserts[0].values, ['obj', 'angreifen', '', 'Frau', 'eine Frau', 85, 12, 3.2, 0.00812, 'Akkusativ']);
});

test('lab: a file whose line count differs from the manifest stops the load', async () => {
  for (const [name, file] of [['pairs', 'lab_verb_pairs.tsv'], ['examples', 'lab_verb_pair_examples.tsv'], ['genders', 'lab_noun_genders.tsv']]) {
    const manifest = LAB['lab_verb_pairs.manifest'].replace(`${name}\t1`, `${name}\t2`);
    await assert.rejects(
      labVerbPairs.load(recorder().client, dirWith({ ...LAB, 'lab_verb_pairs.manifest': manifest })),
      new RegExp(`${file}: read 1 lines, manifest says 2`),
    );
  }
});

test('lab: without a readable manifest nothing is read', async () => {
  const { client, inserts } = recorder();
  await assert.rejects(labVerbPairs.load(client, dirWith({ ...LAB, 'lab_verb_pairs.manifest': '' })), /no readable manifest/);
  assert.equal(inserts.length, 0);
});

test('lab: an example without its pair stops the load', async () => {
  const other = EXAMPLE.replace('angreifen', 'treffen');
  await assert.rejects(labVerbPairs.load(recorder().client, dirWith({ ...LAB, 'lab_verb_pair_examples.tsv': other })), /1 of 1 lines/);
});

test('lab: an export without pairs stops the load', async () => {
  const empty = { ...LAB, 'lab_verb_pairs.tsv': '', 'lab_verb_pairs.manifest': 'pairs\t0\nexamples\t1\ngenders\t1\n' };
  await assert.rejects(labVerbPairs.load(recorder().client, dirWith(empty)), /lab_verb_pairs\.tsv: no rows/);
});

test('word prepositions come from the committed review file', async () => {
  const { client, inserts } = recorder();
  const [counts] = await wordPrepositions.load(client, '/nowhere');
  assert.ok(counts.loaded > 0);
  assert.equal(inserts[0].values.length % 5, 0);
});
