import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertLoadable,
  assertMatchesManifest,
  parseExampleLine,
  parseGenderLine,
  parseManifest,
  parsePairLine,
} from './labVerbPairsTsv.ts';

test('parses a pair line', () => {
  assert.deepEqual(parsePairLine('obl\tstehen\tin\tKritik\tin der Kritik\t812.400\t153'), {
    relation: 'obl',
    verb: 'stehen',
    prep: 'in',
    noun: 'Kritik',
    phraseNoun: 'in der Kritik',
    score: 812.4,
    pairFreq: 153,
    pmi: null,
    nounShare: null,
    phraseCase: null,
  });
});

test('an old 7-column pair line has no pmi and noun share (#102)', () => {
  const row = parsePairLine('obj\tüben\t\tKritik\tKritik\t2786.419\t251');
  assert.equal(row?.pmi, null);
  assert.equal(row?.nounShare, null);
});

test('a 9-column pair line carries pmi and noun share (#102)', () => {
  const row = parsePairLine('obj\tangreifen\t\tFrau\teine Frau\t85.248\t32\t3.190\t0.00779');
  assert.equal(row?.pairFreq, 32);
  assert.equal(row?.pmi, 3.19);
  assert.equal(row?.nounShare, 0.00779);
});

test('a negative pmi is a number, not a malformed line (#102)', () => {
  assert.equal(parsePairLine('obj\tgeben\t\tDing\tDing\t12.0\t9\t-0.500\t0.01000')?.pmi, -0.5);
});

test('a malformed pmi or noun share makes a malformed line (#102)', () => {
  assert.equal(parsePairLine('obj\tangreifen\t\tFrau\teine Frau\t85.248\t32\tviel\t0.00779'), null);
  assert.equal(parsePairLine('obj\tangreifen\t\tFrau\teine Frau\t85.248\t32\t3.190\t'), null);
  assert.equal(parsePairLine('obj\tangreifen\t\tFrau\teine Frau\t85.248\t32\t3.190'), null);
  assert.equal(parsePairLine('obj\tangreifen\t\tFrau\teine Frau\t85.248\t32\t3.190\t0.1\t7'), null);
});

test('keeps an empty preposition', () => {
  assert.equal(parsePairLine('obj\tüben\t\tKritik\tKritik\t2786.419\t251')?.prep, '');
});

test('rejects malformed pair lines', () => {
  assert.equal(parsePairLine('obj\tüben\t\tKritik\tKritik\t2786.419'), null);
  assert.equal(parsePairLine('iobj\tgeben\t\tKind\tKind\t12.000\t9'), null);
  assert.equal(parsePairLine('obj\tüben\t\tKritik\tKritik\tabc\t251'), null);
  assert.equal(parsePairLine('obj\tüben\t\tKritik\tKritik\t2786.419\tviele'), null);
});

test('parses an example line', () => {
  assert.deepEqual(
    parseExampleLine('obj\tüben\t\tKritik\t2\tKritik übte er in seiner Rede auch.\tübte\tKritik'),
    {
      relation: 'obj',
      verb: 'üben',
      prep: '',
      noun: 'Kritik',
      rank: 2,
      sentence: 'Kritik übte er in seiner Rede auch.',
      verbSurface: 'übte',
      nounSurface: 'Kritik',
    },
  );
  assert.equal(parseExampleLine('obj\tüben\t\tKritik\terste\tSatz.\tübte\tKritik'), null);
  assert.equal(parseExampleLine('obj\tüben\t\tKritik\t2\tSatz.\tübte'), null);
});

test('refuses an export with no pairs', () => {
  assert.throws(() => assertLoadable(0, 0), /no pairs/);
  assert.throws(() => assertLoadable(1000, 11), /malformed/);
  assert.doesNotThrow(() => assertLoadable(1000, 10));
});

test('parses the manifest', () => {
  assert.deepEqual(parseManifest('pairs\t122454\nexamples\t364370\ngenders\t7194\n'), {
    pairs: 122454,
    examples: 364370,
    genders: 7194,
  });
  assert.equal(parseManifest(''), null);
  assert.equal(parseManifest('pairs\t122454\n'), null);
  assert.equal(parseManifest('pairs\tmany\nexamples\t3\ngenders\t1\n'), null);
});

test('parseManifest refuses a manifest without genders', () => {
  assert.equal(parseManifest('pairs\t122454\nexamples\t364370\n'), null);
});

test('parses a gender line', () => {
  assert.deepEqual(parseGenderLine('Entscheidung\tdie'), { noun: 'Entscheidung', article: 'die' });
  assert.equal(parseGenderLine('Entscheidung\tden'), null);
  assert.equal(parseGenderLine('Entscheidung'), null);
  assert.equal(parseGenderLine('\tdie'), null);
});

test('refuses files whose line counts differ from the manifest', () => {
  const manifest = { pairs: 122454, examples: 364370, genders: 7194 };
  assert.doesNotThrow(() => assertMatchesManifest(manifest, 122454, 364370, 7194));
  assert.throws(() => assertMatchesManifest(manifest, 61000, 364370, 7194), /pairs.*61,000.*122,454/);
  assert.throws(() => assertMatchesManifest(manifest, 122454, 0, 7194), /examples.*0.*364,370/);
  assert.throws(() => assertMatchesManifest(manifest, 122454, 364370, 0), /genders.*0.*7,194/);
});

test('a dative pair and its example parse, an unknown relation does not (#107)', () => {
  const row = parsePairLine('dat\tnachgehen\t\tFrage\tder Frage\t812.400\t153\t7.100\t0.01000');
  assert.equal(row?.relation, 'dat');
  assert.equal(row?.phraseNoun, 'der Frage');
  assert.equal(parseExampleLine('dat\tnachgehen\t\tFrage\t1\tEr ging der Frage nach.\tging\tFrage')?.relation, 'dat');
  assert.equal(parsePairLine('gen\tgedenken\t\tOpfer\tder Opfer\t812.400\t153\t7.100\t0.01000'), null);
});

test('a 10-column pair line carries the phrase case, empty meaning none (#108)', () => {
  const line = (kase: string) => `obl\tantworten\tauf\tFrage\tauf die Frage\t3323.474\t267\t9.901\t0.28896\t${kase}`;
  assert.equal(parsePairLine(line('Akkusativ'))?.phraseCase, 'Akkusativ');
  assert.equal(parsePairLine(line('Dativ'))?.phraseCase, 'Dativ');
  assert.equal(parsePairLine(line(''))?.phraseCase, null);
  assert.equal(parsePairLine(line(''))?.nounShare, 0.28896);
});

test('7- and 9-column pair lines have no phrase case (#108)', () => {
  assert.equal(parsePairLine('obj\tüben\t\tKritik\tKritik\t2786.419\t251')?.phraseCase, null);
  assert.equal(parsePairLine('obj\tangreifen\t\tFrau\teine Frau\t85.248\t32\t3.190\t0.00779')?.phraseCase, null);
});

test('a phrase case that is neither case, or a wrong column count, is malformed (#108)', () => {
  const nine = 'obj\tangreifen\t\tFrau\teine Frau\t85.248\t32\t3.190\t0.00779';
  assert.equal(parsePairLine(`${nine}\tGenitiv`), null);
  assert.equal(parsePairLine(`${nine}\takkusativ`), null);
  assert.equal(parsePairLine(`${nine}\tDativ\tDativ`), null);
});
