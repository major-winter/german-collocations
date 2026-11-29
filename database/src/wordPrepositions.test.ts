import { test } from 'node:test';
import assert from 'node:assert/strict';
import { candidates, parseHeadPrepositionLine, type HeadPrepositionRow, type LemmaInfo } from './wordPrepositions.ts';

// Defaults: use 10 %, share 50 %, lift 50.
function row(overrides: Partial<HeadPrepositionRow> = {}): HeadPrepositionRow {
  return {
    wordClass: 'noun', head: 'Wort', preposition: 'für', count: 100, acc: 0, dat: 0,
    headUses: 1000, headPps: 200, prepPps: 1000, classPps: 100_000, ...overrides,
  };
}
const lemmas = new Map<string, LemmaInfo>(
  ['Wort', 'Grund', 'Landesamt', 'Landesämter'].map((lemma) => [lemma, { pos: 'NOUN', frequency: 100 }]),
);
const found = (rows: HeadPrepositionRow[], known = lemmas) => candidates(rows, known);
const preps = (...rows: HeadPrepositionRow[]) => found(rows).map((c) => c.preposition);
const caseOf = (overrides: Partial<HeadPrepositionRow>) => {
  const [candidate] = found([row(overrides)]);
  assert.ok(candidate, 'expected a candidate');
  return candidate.case;
};

test('a candidate carries class, head, preposition, case and count', () => {
  assert.deepEqual(found([row()]), [
    { wordClass: 'noun', head: 'Wort', preposition: 'für', case: 'Akkusativ', count: 100 },
  ]);
});

test('a one-case preposition has its fixed case whatever was counted', () => {
  assert.equal(caseOf({ preposition: 'für', dat: 100 }), 'Akkusativ');
  assert.equal(caseOf({ preposition: 'zu', acc: 100 }), 'Dativ');
});

test('a two-way preposition needs 80 % of at least 3 counted cases', () => {
  assert.equal(caseOf({ preposition: 'auf', acc: 80, dat: 20 }), 'Akkusativ');
  assert.equal(caseOf({ preposition: 'auf', acc: 20, dat: 80 }), 'Dativ');
  assert.equal(caseOf({ preposition: 'auf', acc: 79, dat: 21 }), null);
  assert.equal(caseOf({ preposition: 'auf', acc: 2, dat: 0 }), null);
  assert.equal(caseOf({ preposition: 'auf', acc: 3, dat: 0 }), 'Akkusativ');
});

test('first line: count, use, share and lift each pass at their edge and fail just under it', () => {
  const edges: [Partial<HeadPrepositionRow>, Partial<HeadPrepositionRow>][] = [
    [{ count: 20, headUses: 100, headPps: 40 }, { count: 19, headUses: 100, headPps: 40 }],
    [{ headUses: 2000 }, { headUses: 2001 }], // 5 %
    [{ count: 150, headPps: 1000 }, { count: 149, headPps: 1000 }], // 15 %
    [{ count: 30, headUses: 100, headPps: 100, prepPps: 10_000 }, { count: 30, headUses: 100, headPps: 100, prepPps: 10_001 }], // lift 3
  ];
  for (const [pass, fail] of edges) {
    assert.deepEqual(preps(row(pass)), ['für'], JSON.stringify(pass));
    assert.deepEqual(preps(row(fail)), [], JSON.stringify(fail));
  }
});

// count 100 of 3,333 uses is 3 %, of 1,000 phrases 10 %; prepPps 2,000 of 100,000 makes lift 5.
const first = row({ count: 400, headUses: 3333, headPps: 1000 });
const second = row({ preposition: 'gegen', headUses: 3333, headPps: 1000, prepPps: 2000 });

test('second line: passes at 3 % use, 10 % share and lift 5 next to one first line', () => {
  assert.deepEqual(preps(first, second), ['für', 'gegen']);
});

test('second line: fails just under each edge', () => {
  assert.deepEqual(preps(first, { ...second, headUses: 3334 }), ['für']);
  assert.deepEqual(preps(first, { ...second, count: 99, headUses: 3300, prepPps: 1000 }), ['für']);
  assert.deepEqual(preps(first, { ...second, prepPps: 2001 }), ['für']);
});

test('second line: none without a first line, and no third after two first lines', () => {
  assert.deepEqual(preps(second), []);
  assert.deepEqual(preps(first, row({ ...first, preposition: 'um', count: 300 }), second), ['für', 'um']);
});

test('lines are sorted by count, then preposition, and are at most two', () => {
  const many = ['um', 'gegen', 'für'].map((preposition) => row({ preposition, headPps: 300 }));
  assert.deepEqual(preps(...many), ['für', 'gegen']);
  assert.deepEqual(preps(row({ count: 90 }), row({ preposition: 'um', count: 110 })), ['um', 'für']);
});

test('genitive, adjunct and unknown prepositions never count', () => {
  for (const preposition of ['wegen', 'bei', 'seit', 'ohne', 'durch', 'neben', 'außer', 'per']) {
    assert.deepEqual(preps(row({ preposition })), [], preposition);
  }
});

test('"in" counts only with the accusative', () => {
  assert.deepEqual(preps(row({ preposition: 'in', acc: 90, dat: 10 })), ['in']);
  assert.deepEqual(preps(row({ preposition: 'in', acc: 10, dat: 90 })), []);
  assert.deepEqual(preps(row({ preposition: 'in', acc: 50, dat: 50 })), []);
});

test('a noun never takes "von" or "aus", nor "für" after an institution suffix', () => {
  assert.deepEqual(preps(row({ preposition: 'von' })), []);
  assert.deepEqual(preps(row({ preposition: 'aus' })), []);
  assert.deepEqual(preps(row({ head: 'Landesamt' })), []);
  assert.deepEqual(preps(row({ head: 'Grund' })), ['für']);
});

test('an adjective takes "von", and is known by ADJ or ADV', () => {
  for (const pos of ['ADJ', 'ADV']) {
    const known = new Map([['abhängig', { pos, frequency: 20 }]]);
    const rows = [row({ wordClass: 'adjective', head: 'abhängig', preposition: 'von' })];
    assert.equal(found(rows, known).length, 1, pos);
  }
});

test('a head must be a corpus lemma of its class with frequency 20', () => {
  const one = (head: string, wordClass: 'noun' | 'adjective', info?: LemmaInfo) =>
    found([row({ head, wordClass })], new Map(info ? [[head, info]] : [])).length;
  assert.equal(one('Wort', 'noun'), 0);
  assert.equal(one('Wort', 'noun', { pos: 'NOUN', frequency: 19 }), 0);
  assert.equal(one('Wort', 'noun', { pos: 'NOUN', frequency: 20 }), 1);
  assert.equal(one('Wort', 'noun', { pos: 'VERB', frequency: 100 }), 0);
  assert.equal(one('stolz', 'adjective', { pos: 'VERB', frequency: 100 }), 0);
  assert.equal(one('10-jährig', 'adjective', { pos: 'ADJ', frequency: 100 }), 0);
});

test('parses a counts line', () => {
  assert.deepEqual(parseHeadPrepositionLine('noun\tAngst\tvor\t830\t1\t414\t3275\t1027\t15198\t1660563'), {
    wordClass: 'noun', head: 'Angst', preposition: 'vor', count: 830, acc: 1, dat: 414,
    headUses: 3275, headPps: 1027, prepPps: 15198, classPps: 1660563,
  });
});

test('rejects a malformed counts line', () => {
  for (const line of [
    'noun\tAngst\tvor\t1\t1\t1\t1\t1\t1',
    'verb\tAngst\tvor\t1\t1\t1\t1\t1\t1\t1',
    'noun\t\tvor\t1\t1\t1\t1\t1\t1\t1',
    'noun\tAngst\tvor\t-1\t1\t1\t1\t1\t1\t1',
    'noun\tAngst\tvor\t1.5\t1\t1\t1\t1\t1\t1',
  ]) assert.equal(parseHeadPrepositionLine(line), null, line);
});
