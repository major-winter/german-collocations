import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CollocationEntry, CollocationResponse, CollocationSection, VerbNounPair, VerbNounRelation } from '@collocations/types';
import { COMPOUNDS_GROUP_ID, jumpGroups, sectionGroupId, verbNounGroupId } from './jumpGroups.ts';

function pair(relation: VerbNounRelation): VerbNounPair {
  return {
    relation, partner: 'x', chip: 'x', chipArticle: null, phrase: 'x', phraseNoun: 'x',
    score: 1, frequency: 5, examples: [],
  };
}
function entry(section: CollocationSection): CollocationEntry {
  return { word: 'x', cooccurrence: 1, significance: 1, examples: [], section };
}
const page = (side: 'noun' | 'verb', pairs: VerbNounPair[], entries: CollocationEntry[]): CollocationResponse => ({
  word: 'x',
  collocations: entries,
  verbNounPairs: { side, lemma: 'x', article: null, pairs },
});

test('a noun page lists verb-noun groups first, then the word-class sections, as the page renders them', () => {
  const groups = jumpGroups(
    page('noun', [pair('obj'), pair('obj'), pair('obl'), pair('nsubj')], [
      entry('other'), entry('adjective'), entry('adjective'), entry('preposition'),
    ]),
  );
  assert.deepEqual(
    groups.map((g) => [g.id, g.label, g.pos, g.count]),
    [
      [verbNounGroupId('obj'), 'Verben', 'verb', 2],
      [verbNounGroupId('obl'), 'mit Präposition', 'verb', 1],
      [verbNounGroupId('nsubj'), 'als Subjekt', 'verb', 1],
      [sectionGroupId('adjective'), 'Adjektive', 'adjective', 2],
      [sectionGroupId('preposition'), 'Präpositionen', 'preposition', 1],
      [sectionGroupId('other'), 'Sonstige', 'other', 1],
    ],
  );
});

test('a page with compounds lists them last, as the page renders them (#104)', () => {
  const response = {
    ...page('noun', [pair('obj')], [entry('adjective')]),
    compounds: [
      { lemma: 'Xvertrag', frequency: 3 },
      { lemma: 'Yvertrag', frequency: 2 },
      { lemma: 'Zvertrag', frequency: 1 },
    ],
  };
  const groups = jumpGroups(response);
  assert.deepEqual(groups.map((g) => [g.id, g.label, g.count]).slice(-1), [[COMPOUNDS_GROUP_ID, 'Zusammensetzungen', 3]]);
  assert.equal(groups.length, 3);
  assert.equal(jumpGroups({ ...response, compounds: null }).length, 2);
});

test('a verb page names its groups like its cards: Objekt, mit Präposition, als Subjekt', () => {
  const groups = jumpGroups(page('verb', [pair('obj'), pair('obl'), pair('nsubj')], []));
  assert.deepEqual(
    groups.map((g) => [g.label, g.pos]),
    [['Objekt', 'noun'], ['mit Präposition', 'noun'], ['als Subjekt', 'noun']],
  );
});

test('a page without lab pairs lists only the sections', () => {
  const groups = jumpGroups({ word: 'x', collocations: [entry('adjective')], verbNounPairs: null });
  assert.deepEqual(groups.map((g) => g.label), ['Adjektive']);
});

test('ids are distinct, so each can be a scroll target', () => {
  const ids = jumpGroups(page('noun', [pair('obj'), pair('obl'), pair('nsubj')], [entry('adjective'), entry('other')])).map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('the dative group is "im Dativ" on both pages, after the objects (#107)', () => {
  const labels = (side: 'noun' | 'verb') => jumpGroups(page(side, [pair('obl'), pair('dat'), pair('obj')], [])).map((g) => g.label);
  assert.deepEqual(labels('noun'), ['Verben', 'im Dativ', 'mit Präposition']);
  assert.deepEqual(labels('verb'), ['Objekt', 'im Dativ', 'mit Präposition']);
});
