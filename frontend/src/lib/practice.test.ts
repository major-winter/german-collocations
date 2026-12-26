import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { GapVerb, VerbGap } from '@collocations/types';
import { ROUND_SIZE, drawRound, gradeAnswer, infinitiveStart, knownCount } from './practice.ts';

function gap(verb: string, answer: string, before = 'Der Rat hat eine Entscheidung '): VerbGap {
    return { verb, before, answer, after: '.', nounWord: 'Entscheidung', phrase: `eine Entscheidung ${verb}` };
}

const TREFFEN = gap('treffen', 'getroffen');
const VERBS: GapVerb[] = [
    { verb: 'treffen', forms: ['treffen', 'trifft', 'traf', 'getroffen'] },
    { verb: 'fällen', forms: ['fällen', 'fällt', 'fällte', 'gefällt'] },
    { verb: 'begrüßen', forms: ['begrüßen', 'begrüßt', 'begrüßte'] },
];

test('the written form is correct, whatever its capitals and spaces', () => {
    assert.deepEqual(gradeAnswer(' Getroffen ', TREFFEN, VERBS), { kind: 'correct', exact: true });
    assert.deepEqual(gradeAnswer('treffen', gap('treffen', 'Treffen', ''), VERBS), { kind: 'correct', exact: true });
});

test('another form of the right verb is correct, but not exact', () => {
    assert.deepEqual(gradeAnswer('treffen', TREFFEN, VERBS), { kind: 'correct', exact: false });
});

test("another usual verb of the noun is named, not called wrong", () => {
    assert.deepEqual(gradeAnswer('gefällt', TREFFEN, VERBS), { kind: 'alsoUsual', verb: 'fällen' });
});

test('any other verb is just not the one asked for', () => {
    assert.deepEqual(gradeAnswer('gemacht', TREFFEN, VERBS), { kind: 'other' });
});

test('umlauts and ß may be typed as ae, oe, ue and ss, or as combining marks', () => {
    assert.equal(gradeAnswer('gefaellt', gap('fällen', 'gefällt'), VERBS).kind, 'correct');
    assert.equal(gradeAnswer('begruesst', gap('begrüßen', 'begrüßt'), VERBS).kind, 'correct');
    assert.equal(gradeAnswer('gefa\u0308llt', gap('fällen', 'gefällt'), VERBS).kind, 'correct');
});

test('a missing umlaut is a different word', () => {
    assert.equal(gradeAnswer('gefallt', gap('fällen', 'gefällt'), VERBS).kind, 'other');
});

test('a typed final full stop does not count', () => {
    assert.equal(gradeAnswer('getroffen.', TREFFEN, VERBS).kind, 'correct');
});

test('the asked verb wins when its form also belongs to another usual verb', () => {
    const verbs = [{ verb: 'fahren', forms: ['führen'] }, { verb: 'führen', forms: ['führen'] }];
    assert.equal(gradeAnswer('führen', gap('führen', 'führen'), verbs).kind, 'correct');
});

test('nothing typed is no answer', () => {
    assert.equal(gradeAnswer('  ', TREFFEN, VERBS), null);
    assert.equal(gradeAnswer('.', TREFFEN, VERBS), null);
});

const POOL = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].flatMap((verb) => [gap(verb, `${verb}1`), gap(verb, `${verb}2`)]);

test('a round has at most ROUND_SIZE sentences, each with another verb', () => {
    for (const random of [() => 0, () => 0.5, () => 0.999, Math.random]) {
        const round = drawRound(POOL, new Set(), random);
        assert.equal(round.length, ROUND_SIZE);
        assert.equal(new Set(round.map((entry) => entry.verb)).size, ROUND_SIZE);
    }
    assert.equal(drawRound(POOL.slice(0, 6), new Set(), Math.random).length, 3);
});

test('the next round starts with the verbs not asked yet and never repeats a sentence it can avoid', () => {
    const first = drawRound(POOL, new Set(), Math.random);
    const second = drawRound(POOL, new Set(first), Math.random);
    assert.equal(second.filter((entry) => first.includes(entry)).length, 0);
    const askedFirst = new Set(first.map((entry) => entry.verb));
    assert.equal(second.filter((entry) => !askedFirst.has(entry.verb)).length, 2);
});

test('when every sentence was shown, a round still comes', () => {
    assert.equal(drawRound(POOL, new Set(POOL), Math.random).length, ROUND_SIZE);
});

test('a sentence shows the first letter of the infinitive, not of the written form', () => {
    assert.equal(infinitiveStart('treffen'), 't');
    assert.equal(infinitiveStart('äußern'), 'ä');
});

test('after an inseparable prefix it shows one letter more, since "b" or "v" says little', () => {
    assert.equal(infinitiveStart('begründen'), 'beg');
    assert.equal(infinitiveStart('vertagen'), 'vert');
    assert.equal(infinitiveStart('unterschreiben'), 'unters');
    assert.equal(infinitiveStart('überprüfen'), 'überp');
});

test('a verb that only looks prefixed shows one letter', () => {
    for (const verb of ['geben', 'ernten', 'beten', 'erben']) assert.equal(infinitiveStart(verb), verb[0], verb);
});

test('only a correct answer without a hint counts as known', () => {
    assert.equal(knownCount([
        { gap: TREFFEN, grade: { kind: 'correct', exact: false }, hints: 0, typed: 'x' },
        { gap: TREFFEN, grade: { kind: 'correct', exact: true }, hints: 1, typed: 'x' },
        { gap: TREFFEN, grade: { kind: 'alsoUsual', verb: 'fällen' }, hints: 0, typed: 'x' },
        { gap: TREFFEN, grade: { kind: 'skipped' }, hints: 0, typed: '' },
        { gap: TREFFEN, grade: { kind: 'shown' }, hints: 0, typed: 'x' },
    ]), 1);
});
