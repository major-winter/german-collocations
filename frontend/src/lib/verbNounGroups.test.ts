import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CollocationResponse, VerbNounPair, VerbNounRelation } from '@collocations/types';
import { groupCount, groupHeadings, groupPairs, hasAnyResults, isThinPage, headingParts, initialOpen, openAfterClick, RELATION_ORDER } from './verbNounGroups.ts';

function pair(relation: VerbNounRelation, partner: string): VerbNounPair {
  return {
    relation, partner, chip: partner, chipArticle: null, phrase: partner, phraseNoun: partner,
    score: 1, frequency: 5, examples: [],
  };
}

test('noun page headings', () => {
  assert.deepEqual(groupHeadings('noun', 'Kritik'), {
    obj: 'Kritik + Verb',
    dat: 'Kritik im Dativ + Verb',
    obl: 'Präposition + Kritik + Verb',
    nsubj: 'Kritik als Subjekt',
  });
});

test('verb page headings', () => {
  assert.deepEqual(groupHeadings('verb', 'üben'), {
    obj: 'Substantiv + üben',
    dat: 'Substantiv im Dativ + üben',
    obl: 'Präposition + Substantiv + üben',
    nsubj: 'Substantiv als Subjekt',
  });
});

test('groupPairs orders obj, obl, nsubj and keeps the order inside a group', () => {
  const groups = groupPairs([pair('nsubj', 'kommen'), pair('obj', 'üben'), pair('obj', 'äußern')]);
  assert.deepEqual(
    groups.map((group) => [group.relation, group.pairs.map((item) => item.partner)]),
    [
      ['obj', ['üben', 'äußern']],
      ['nsubj', ['kommen']],
    ],
  );
});

test('initialOpen opens the first chip of the first group only', () => {
  const groups = groupPairs([pair('obl', 'stehen'), pair('nsubj', 'kommen')]);
  const open = initialOpen(groups);
  assert.equal(open.obl, 0);
  assert.equal(open.nsubj, null);
  assert.ok(open.obj === null || open.obj === undefined);
});

test('hasAnyResults counts lab pairs as results', () => {
  const empty: CollocationResponse = { word: 'x', collocations: [], verbNounPairs: null };
  assert.equal(hasAnyResults(empty), false);
  assert.equal(
    hasAnyResults({ ...empty, verbNounPairs: { side: 'noun', lemma: 'x', article: null, pairs: [pair('obj', 'üben')] } }),
    true,
  );
  assert.equal(hasAnyResults({ ...empty, verbNounPairs: { side: 'noun', lemma: 'x', article: null, pairs: [] } }), false);
});

test('heading parts mark the noun, so it can be blue', () => {
  assert.deepEqual(headingParts('noun', 'Kritik').obl, [
    { text: 'Präposition + ', noun: false },
    { text: 'Kritik', noun: true },
    { text: ' + Verb', noun: false },
  ]);
  assert.deepEqual(headingParts('verb', 'üben').nsubj, [
    { text: 'Substantiv', noun: true },
    { text: ' als Subjekt', noun: false },
  ]);
});

test('clicking the open chip keeps it open; clicking another opens that one', () => {
  const open = { obj: 2, dat: null, obl: 0, nsubj: null };
  assert.deepEqual(openAfterClick(open, 'obj', 2), { obj: 2, dat: null, obl: 0, nsubj: null });
  assert.deepEqual(openAfterClick(open, 'obj', 4), { obj: 4, dat: null, obl: 0, nsubj: null });
  assert.deepEqual(openAfterClick(open, 'nsubj', 1), { obj: 2, dat: null, obl: 0, nsubj: 1 });
});

test('isThinPage: some partners, but fewer than THIN_PAGE_MAX (#79 floor)', () => {
  const entry = { word: 'a', section: 'adjective', cooccurrence: 3, significance: 7, examples: [] } as unknown as CollocationResponse['collocations'][number];
  const page = (n: number, pairs = 0): CollocationResponse => ({
    word: 'x',
    collocations: Array.from({ length: n }, () => entry),
    verbNounPairs: { side: 'noun', lemma: 'x', article: null, pairs: Array.from({ length: pairs }, () => pair('obj', 'üben')) },
  });
  assert.equal(isThinPage(page(0)), false); // empty: its own message
  assert.equal(isThinPage(page(1)), true);
  assert.equal(isThinPage(page(2, 2)), true);
  assert.equal(isThinPage(page(3, 2)), false);
  assert.equal(isThinPage({ word: 'x', collocations: [entry], verbNounPairs: null }), true);
});

test('groupCount: verb-noun groups plus word-class sections, as the page shows them', () => {
  const entry = (section: string) =>
    ({ word: 'a', section, cooccurrence: 3, significance: 7, examples: [] }) as unknown as CollocationResponse['collocations'][number];
  const page: CollocationResponse = {
    word: 'x',
    collocations: [entry('adjective'), entry('adjective'), entry('other')],
    verbNounPairs: { side: 'noun', lemma: 'x', article: null, pairs: [pair('obj', 'a'), pair('obj', 'b'), pair('nsubj', 'c')] },
  };
  assert.equal(groupCount(page), 4); // obj, nsubj, adjective, other
  assert.equal(groupCount({ word: 'x', collocations: [], verbNounPairs: null }), 0);
});

test('the dative group comes right after the object group (#107)', () => {
  assert.deepEqual(RELATION_ORDER, ['obj', 'dat', 'obl', 'nsubj']);
  const groups = groupPairs([pair('nsubj', 'a'), pair('obl', 'b'), pair('dat', 'c'), pair('obj', 'd')]);
  assert.deepEqual(groups.map((g) => g.relation), ['obj', 'dat', 'obl', 'nsubj']);
});

test('dative headings on both pages, the noun in its colour (#107)', () => {
  assert.equal(groupHeadings('noun', 'Frage').dat, 'Frage im Dativ + Verb');
  assert.equal(groupHeadings('verb', 'helfen').dat, 'Substantiv im Dativ + helfen');
  assert.deepEqual(headingParts('verb', 'helfen').dat, [
    { text: 'Substantiv', noun: true },
    { text: ' im Dativ + helfen', noun: false },
  ]);
});

test('a page without an object group opens on the dative one (#107)', () => {
  const open = initialOpen(groupPairs([pair('obl', 'bei der Arbeit'), pair('dat', 'Menschen')]));
  assert.deepEqual(open, { obj: null, dat: 0, obl: null, nsubj: null });
});
