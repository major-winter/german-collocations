import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestExamples, parseSimplicity, type Simplicity } from './examples.ts';

const PAIR = { leftWordId: 1, rightWordId: 2, leftWord: 'dichter', rightWord: 'Nebel' };

function scores(...entries: [id: number, clauses: number, words: number][]): Map<number, Simplicity> {
  return new Map(entries.map(([id, clauseCount, wordCount]) => [id, { clauseCount, wordCount }]));
}

test('a single clause comes before fewer words, then the shorter sentence', async () => {
  const { examples } = await bestExamples(
    [PAIR],
    ['1\tx dichter Nebel', '2\ty dichter Nebel', '3\tz dichter Nebel', '4\tw dichter Nebel'],
    scores([1, 2, 3], [2, 1, 9], [3, 1, 5], [4, 3, 2]),
    's',
  );
  assert.deepEqual(examples.map(([, , id]) => id), [3, 2, 1]);
});

test('an equally simple later sentence does not replace an earlier one', async () => {
  const { examples } = await bestExamples(
    [PAIR],
    ['1\tdichter Nebel', '2\tdichter Nebel', '3\tdichter Nebel', '4\tdichter Nebel'],
    scores([1, 1, 2], [2, 1, 2], [3, 1, 2], [4, 1, 2]),
    's',
  );
  assert.deepEqual(examples.map(([, , id]) => id), [1, 2, 3]);
});

test('the right word must directly follow the left one; punctuation does not count', async () => {
  const { examples, sentences } = await bestExamples(
    [PAIR],
    ['1\tNebel dichter', '2\tdichter grauer Nebel', '3\t„dichter“ Nebel, dichter Nebel.'],
    scores([1, 1, 1], [2, 1, 1], [3, 1, 1]),
    's',
  );
  assert.deepEqual(examples, [[1, 2, 3]]);
  assert.deepEqual([...sentences.keys()], [3]);
});

test('a left word with two right words keeps both pairs', async () => {
  const other = { leftWordId: 1, rightWordId: 3, leftWord: 'dichter', rightWord: 'Wald' };
  const { examples } = await bestExamples([PAIR, other], ['1\tdichter Nebel, dichter Wald'], scores([1, 1, 4]), 's');
  assert.deepEqual(examples, [[1, 2, 1], [1, 3, 1]]);
});

test('a score file of another package stops the load', async () => {
  await assert.rejects(bestExamples([PAIR], ['1\ta', '2\tb'], scores([1, 1, 1]), 's'), /sentence 2 has no/);
  await assert.rejects(bestExamples([PAIR], ['1\ta'], scores([1, 1, 1], [2, 1, 1]), 's'), /1 sentences, but 2/);
});

test('a malformed or empty score file stops the load', async () => {
  await assert.rejects(parseSimplicity(['1\t2'], 'f'), /f: malformed/);
  await assert.rejects(parseSimplicity([], 'f'), /f: no scores/);
  assert.deepEqual(await parseSimplicity(['7\t12\t2'], 'f'), scores([7, 2, 12]));
});
