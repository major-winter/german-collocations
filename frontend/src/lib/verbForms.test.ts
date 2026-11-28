import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CollocationExample, CollocationResponse, VerbNounPair } from '@collocations/types';
import { verbForms } from './verbForms.ts';

const ex = (searchWord: string): CollocationExample => ({ sentence: 's', searchWord, collocateWord: 'x' });
function pair(...searchWords: string[]): VerbNounPair {
  return {
    relation: 'obj', partner: 'x', chip: 'x', chipArticle: null, phrase: 'x', phraseNoun: 'x',
    score: 1, frequency: 5, examples: searchWords.map(ex),
  };
}
const verbPage = (word: string, pairs: VerbNounPair[], lemma = word): CollocationResponse => ({
  word,
  collocations: [],
  verbNounPairs: { side: 'verb', lemma, article: null, pairs },
});

test('the forms found in the sentences, without the headword, most frequent first', () => {
  const page = verbPage('treffen', [
    pair('treffen', 'trifft', 'traf', 'getroffen'),
    pair('traf', 'getroffen', 'treffen', 'getroffen'),
    pair('trafen', 'treffen'),
  ]);
  assert.deepEqual(verbForms(page), ['getroffen', 'traf', 'trifft', 'trafen']);
});

test('a sentence-initial capital is the same form; the headword in any case is dropped', () => {
  const page = verbPage('treffen', [pair('Traf', 'traf', 'Treffen', 'treffen')]);
  assert.deepEqual(verbForms(page), ['traf']);
});

test('the verb lemma is dropped too, when the headword was an inflected form', () => {
  const page = verbPage('traf', [pair('traf', 'treffen', 'trifft')], 'treffen');
  assert.deepEqual(verbForms(page), ['trifft']);
});

test('forms also come from the other sections of the page', () => {
  const page = verbPage('treffen', [pair('traf')]);
  page.collocations = [{ word: 'hart', cooccurrence: 1, significance: 1, section: 'adjective', examples: [ex('trifft')] }];
  assert.deepEqual(verbForms(page), ['traf', 'trifft']);
});

test("a clipped spelling like mach' is not a form", () => {
  assert.deepEqual(verbForms(verbPage('machen', [pair("mach'", 'macht', 'mach-')])), ['macht']);
});

test('no line when no form differs from the headword', () => {
  assert.deepEqual(verbForms(verbPage('treffen', [pair('treffen', 'Treffen')])), []);
});

test('only verb pages get a line: a noun page and a page without pairs get none', () => {
  const noun = verbPage('Frage', [pair('Fragen')]);
  noun.verbNounPairs!.side = 'noun';
  assert.deepEqual(verbForms(noun), []);
  assert.deepEqual(verbForms({ word: 'hart', collocations: [], verbNounPairs: null }), []);
});
