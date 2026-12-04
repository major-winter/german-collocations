import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveLemmaTables,
  loadAdjectiveAttributeExamples,
  loadAdjectiveAttributes,
  loadLemmaCollocations,
  loadLemmas,
  loadVerbPrepositions,
  loadWordPos,
  loadWordsAndCollocations,
  type Corpus,
} from './corpusTables.ts';
import type { LoadClient } from './tableLoad.ts';

const IDS = {
  words: [{ id: 1, text: 'Haus' }, { id: 2, text: 'groß' }],
  lemmas: [{ id: 11, text: 'Haus' }, { id: 12, text: 'groß' }],
};

function corpusWith(files: Record<string, string>) {
  const dataDir = mkdtempSync(path.join(tmpdir(), 'corpus-tables-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(path.join(dataDir, name), text);
  const inserts: Record<string, unknown[][]> = {};
  const client: LoadClient = {
    async query<Row extends object>(text: string, values: unknown[] = []) {
      if (text.includes('FROM words')) return { rows: IDS.words as Row[] };
      if (text.includes('FROM lemmas')) return { rows: IDS.lemmas as Row[] };
      const [, table, columns] = /^INSERT INTO (\w+) \(([^)]*)\)/.exec(text) ?? [];
      const width = columns.split(',').length;
      inserts[table] ??= [];
      for (let i = 0; i < values.length; i += width) inserts[table].push(values.slice(i, i + width));
      return { rows: [] };
    },
  };
  const corpus: Corpus = { client, dataDir, prefix: 'p' };
  return { corpus, inserts };
}

test('words: stopwords and tokens without a letter are left out, with their pairs', async () => {
  const { corpus, inserts } = corpusWith({
    'p-words.txt': '1\tHaus\t30\n2\tgroß\t20\n3\tund\t99\n4\t2025\t9\n',
    'p-co_n.txt': '2\t1\t5\t17.25\n3\t1\t8\t2.5\n4\t1\t8\t2.5\n',
  });
  const [words, pairs] = await loadWordsAndCollocations(corpus);
  assert.deepEqual(inserts.words, [[1, 'Haus', 30], [2, 'groß', 20]]);
  assert.deepEqual(inserts.collocations, [[2, 1, 5, 17.25]]);
  assert.equal(words.filtered, 2);
  assert.deepEqual([pairs.filtered, pairs.missing], [2, 0]);
});

test('words: a pair with an id the words file does not have stops the load', async () => {
  const { corpus } = corpusWith({ 'p-words.txt': '1\tHaus\t30\n', 'p-co_n.txt': '1\t77\t5\t1.0\n' });
  await assert.rejects(loadWordsAndCollocations(corpus), /p-co_n\.txt: 1 of 1/);
});

test('words: CRLF line ends do not reach the values', async () => {
  const { corpus, inserts } = corpusWith({ 'p-words.txt': '1\tHaus\t30\r\n', 'p-co_n.txt': '1\t1\t5\t1.5\r\n' });
  await loadWordsAndCollocations(corpus);
  assert.deepEqual(inserts.words, [[1, 'Haus', 30]]);
});

const manyTags = (unknown: number) =>
  Array.from({ length: 100 }, (_, i) => `${i < unknown ? 'Unbekannt' : 'Haus'}\tT${i}\t1\n`).join('');

test('word_pos: 2 % unknown words pass, 3 % stop the load', async () => {
  await loadWordPos(corpusWith({ 'word_pos.tsv': manyTags(2) }).corpus);
  await assert.rejects(loadWordPos(corpusWith({ 'word_pos.tsv': manyTags(3) }).corpus), /3\.00 %, limit 2 %/);
});

test('word_pos: the measured mix of packages, 77 % unknown, stops the load', async () => {
  await assert.rejects(loadWordPos(corpusWith({ 'word_pos.tsv': manyTags(77) }).corpus), /77\.00 %/);
});

test('word_pos: a stopword is filtered, not unknown', async () => {
  const { corpus, inserts } = corpusWith({ 'word_pos.tsv': 'und\tCCONJ\t9\nHaus\tNOUN\t30\n' });
  const [counts] = await loadWordPos(corpus);
  assert.deepEqual([counts.filtered, counts.missing], [1, 0]);
  assert.deepEqual(inserts.word_pos, [[1, 'NOUN', 30]]);
});

test('lemmas: every distinct lemma once, words resolved, 2 % limit', async () => {
  const { corpus, inserts } = corpusWith({ 'word_lemma.tsv': 'Haus\tHaus\t30\ngroß\tgroß\t20\nHaus\tgroß\t1\n' });
  await loadLemmas(corpus);
  assert.deepEqual(inserts.lemmas, [['Haus'], ['groß']]);
  assert.deepEqual(inserts.word_lemmas, [[1, 11, 30], [2, 12, 20], [1, 12, 1]]);
  const { corpus: foreign } = corpusWith({ 'word_lemma.tsv': 'Haus\tHaus\t30\nFremd\tHaus\t1\n' });
  await assert.rejects(loadLemmas(foreign), /word_lemma\.tsv: 1 of 2/);
});

const LEMMA_FILES = [
  [loadLemmaCollocations, 'lemma_collocations.tsv', 'lemma_collocations', 'Haus\tgroß\t7', [11, 12, '7']],
  [loadVerbPrepositions, 'verb_preposition.tsv', 'verb_prepositions', 'Haus\tgroß\tDativ\t7', [11, 12, 'Dativ', '7']],
  [loadAdjectiveAttributes, 'adjective_attribute.tsv', 'adjective_attributes', 'Haus\tgroß\t7', [11, 12, '7']],
  [
    loadAdjectiveAttributeExamples, 'adjective_attribute_examples.tsv', 'adjective_attribute_examples',
    'Haus\tgroß\tDas große Haus.\tHaus\tgroße', [11, 12, 'Das große Haus.', 'Haus', 'große'],
  ],
] as const;

for (const [load, file, table, line, values] of LEMMA_FILES) {
  test(`${file}: both lemmas in file order, an unknown one or a broken line stops the load`, async () => {
    const { corpus, inserts } = corpusWith({ [file]: `${line}\n` });
    await load(corpus);
    assert.deepEqual(inserts[table], [[...values]]);
    await assert.rejects(load(corpusWith({ [file]: `${line.replace('groß', 'fremd')}\n` }).corpus), /1 of 1 lines/);
    await assert.rejects(load(corpusWith({ [file]: 'Haus\tgroß\n' }).corpus), /malformed line 1/);
  });
}

test('an empty grammatical case is kept', async () => {
  const { corpus, inserts } = corpusWith({ 'verb_preposition.tsv': 'Haus\tgroß\t\t7\n' });
  await loadVerbPrepositions(corpus);
  assert.deepEqual(inserts.verb_prepositions, [[11, 12, '', '7']]);
});

// On the statement, not on rows: whether Postgres shuffles ties depends on its
// plan for the real table size, and no small table made it do so (#114).
test('tied tags of a lemma are ordered by the tag', async () => {
  const statements: string[] = [];
  const client: LoadClient = {
    query: async (text: string) => {
      statements.push(text);
      return { rows: [] };
    },
  };
  await deriveLemmaTables({ client, dataDir: '', prefix: '' });
  const [dominantPos] = statements.filter((text) => text.includes('INSERT INTO lemma_dominant_pos'));
  assert.match(dominantPos, /ORDER BY lemma_id, count DESC, pos\s*$/);
});
