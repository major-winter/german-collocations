import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { GapVerb, PrepositionGap, VerbGap } from '@collocations/types';
import { ROUND_SIZE, drawRound, gradePreposition, gradeVerb, infinitiveStart, knownCount } from './practice.ts';

function gap(verb: string, answer: string, before = 'Der Rat hat eine Entscheidung '): VerbGap {
    return { verb, before, answer, after: '.', nounWord: 'Entscheidung', phrase: `eine Entscheidung ${verb}`, particle: null };
}

const TREFFEN = gap('treffen', 'getroffen');
const VERBS: GapVerb[] = [
    { verb: 'treffen', forms: ['treffen', 'trifft', 'traf', 'getroffen'] },
    { verb: 'fällen', forms: ['fällen', 'fällt', 'fällte', 'gefällt'] },
    { verb: 'begrüßen', forms: ['begrüßen', 'begrüßt', 'begrüßte'] },
];

test('the written form is correct, whatever its capitals and spaces', () => {
    assert.deepEqual(gradeVerb(' Getroffen ', TREFFEN, VERBS), { kind: 'correct', exact: true });
    assert.deepEqual(gradeVerb('treffen', gap('treffen', 'Treffen', ''), VERBS), { kind: 'correct', exact: true });
});

test('another form of the right verb is correct, but not exact', () => {
    assert.deepEqual(gradeVerb('treffen', TREFFEN, VERBS), { kind: 'correct', exact: false });
});

test("another usual verb of the noun is named, not called wrong", () => {
    assert.deepEqual(gradeVerb('gefällt', TREFFEN, VERBS), { kind: 'alsoUsual', word: 'fällen' });
});

test('any other verb is just not the one asked for', () => {
    assert.deepEqual(gradeVerb('gemacht', TREFFEN, VERBS), { kind: 'other' });
});

test('umlauts and ß may be typed as ae, oe, ue and ss, or as combining marks', () => {
    assert.equal(gradeVerb('gefaellt', gap('fällen', 'gefällt'), VERBS).kind, 'correct');
    assert.equal(gradeVerb('begruesst', gap('begrüßen', 'begrüßt'), VERBS).kind, 'correct');
    assert.equal(gradeVerb('gefa\u0308llt', gap('fällen', 'gefällt'), VERBS).kind, 'correct');
});

test('a missing umlaut is a different word', () => {
    assert.equal(gradeVerb('gefallt', gap('fällen', 'gefällt'), VERBS).kind, 'other');
});

test('a typed final full stop does not count', () => {
    assert.equal(gradeVerb('getroffen.', TREFFEN, VERBS).kind, 'correct');
});

test('the asked verb wins when its form also belongs to another usual verb', () => {
    const verbs = [{ verb: 'fahren', forms: ['führen'] }, { verb: 'führen', forms: ['führen'] }];
    assert.equal(gradeVerb('führen', gap('führen', 'führen'), verbs).kind, 'correct');
});

test('nothing typed is no answer', () => {
    assert.equal(gradeVerb('  ', TREFFEN, VERBS), null);
    assert.equal(gradeVerb('.', TREFFEN, VERBS), null);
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

test('after a separable particle it shows one letter more, since "a" could be ab, an, auf or aus (#140)', () => {
    assert.equal(infinitiveStart('ausüben', 'aus'), 'ausü');
    assert.equal(infinitiveStart('zurückgeben', 'zurück'), 'zurückg');
});

test('a verb that only looks prefixed shows one letter', () => {
    for (const verb of ['geben', 'ernten', 'beten', 'erben']) assert.equal(infinitiveStart(verb), verb[0], verb);
});

function prepositionGap(preposition: string, answer = preposition, options: Partial<PrepositionGap> = {}): PrepositionGap {
    return {
        verb: 'stehen', before: 'Er steht ', answer, after: ' Kritik.', nounWord: 'Kritik',
        phrase: `${answer} Kritik stehen`, preposition, case: null, alsoUsual: [], ...options,
    };
}

test('a preposition is correct as written, whatever its capitals and umlauts', () => {
    assert.deepEqual(gradePreposition(' In ', prepositionGap('in')), { kind: 'correct', exact: true });
    assert.deepEqual(gradePreposition('ueber', prepositionGap('über')), { kind: 'correct', exact: true });
    assert.deepEqual(gradePreposition('fürs', prepositionGap('für', 'fürs')), { kind: 'correct', exact: true });
});

test('the preposition decides, with or without its article', () => {
    for (const typed of ['zu', 'zum', 'zu der']) {
        assert.deepEqual(gradePreposition(typed, prepositionGap('zu', 'zur')), { kind: 'correct', exact: false }, typed);
    }
    assert.deepEqual(gradePreposition('uebers', prepositionGap('über')), { kind: 'correct', exact: false });
});

test('an article the sentence already has makes the answer another one', () => {
    assert.deepEqual(gradePreposition('in der', prepositionGap('in')), { kind: 'other' });
    assert.deepEqual(gradePreposition('zu groß', prepositionGap('zu', 'zur')), { kind: 'other' });
});

test('another usual preposition is named, any other is just not the one asked for', () => {
    const gap = prepositionGap('auf', 'auf', { alsoUsual: ['mit', 'über'] });
    assert.deepEqual(gradePreposition('mit', gap), { kind: 'alsoUsual', word: 'mit' });
    assert.deepEqual(gradePreposition('ueber', gap), { kind: 'alsoUsual', word: 'über' });
    assert.deepEqual(gradePreposition('bei', gap), { kind: 'other' });
    assert.equal(gradePreposition(' ', gap), null);
});

test('a round takes the answers it has least first', () => {
    const gaps = ['a', 'b', 'c', 'd', 'e', 'f'].map((letter) => prepositionGap('aus', 'aus', { phrase: `aus ${letter} bestehen` }));
    const rare = [prepositionGap('auf', 'auf', { phrase: 'auf g bestehen' }), prepositionGap('in', 'in', { phrase: 'in h bestehen' })];
    for (const random of [() => 0, () => 0.5, () => 0.999, Math.random]) {
        const round = drawRound([...gaps, ...rare], new Set(), random, (gap) => gap.preposition);
        assert.equal(round.length, ROUND_SIZE);
        for (const gap of rare) assert.ok(round.includes(gap));
    }
});

test('only a correct answer without a hint counts as known', () => {
    assert.equal(knownCount([
        { gap: TREFFEN, grade: { kind: 'correct', exact: false }, hints: 0, typed: 'x' },
        { gap: TREFFEN, grade: { kind: 'correct', exact: true }, hints: 1, typed: 'x' },
        { gap: TREFFEN, grade: { kind: 'alsoUsual', word: 'fällen' }, hints: 0, typed: 'x' },
        { gap: TREFFEN, grade: { kind: 'skipped' }, hints: 0, typed: '' },
        { gap: TREFFEN, grade: { kind: 'shown' }, hints: 0, typed: 'x' },
    ]), 1);
});

test('no answer fills a round, even when only its phrases are left unseen (#140)', () => {
    const phrasesWith = (preposition: string, count: number) => Array.from({ length: count }, (_, index) =>
        prepositionGap(preposition, preposition, { phrase: `${preposition} ${index} stehen` }));
    const others = [...phrasesWith('auf', 2), ...phrasesWith('zu', 2)];
    const round = drawRound([...phrasesWith('in', 8), ...others], new Set(others), Math.random, (gap) => gap.preposition);
    assert.equal(round.length, ROUND_SIZE);
    assert.equal(round.filter((gap) => gap.preposition === 'in').length, 3);
    // With nothing else to ask, the round is still full.
    assert.equal(drawRound(phrasesWith('in', 8), new Set(), Math.random, (gap) => gap.preposition).length, ROUND_SIZE);
});
