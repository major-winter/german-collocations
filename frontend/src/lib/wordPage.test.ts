import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AdverbVerbPair, CollocationResponse, CollocationSection, VerbNounPair, VerbNounRelation } from '@collocations/types';
import { arrivalAnnouncement } from './arrival.ts';
import { wordPage, type WordPage } from './wordPage.ts';

// Real responses from the dev database (2026-12-01), trimmed to a few entries
// per group and without sentences.
const PAGES: Record<string, CollocationResponse> = JSON.parse(
    readFileSync(new URL('./wordPage.fixtures.json', import.meta.url), 'utf8'),
);

/** The page as a learner meets it: "strip label count: heading", then each row of chips; * is the open chip. */
function outline(page: WordPage): string[] {
    const text = (label: string | string[]) => (typeof label === 'string' ? label : label.join('')).replaceAll(' ', ' ');
    const lines: string[] = page.notice === 'empty' ? ['(empty)'] : [];
    for (const group of page.groups) {
        lines.push(`${group.label} ${group.count}: ${text(group.heading)}`);
        if (group.kind === 'compounds') {
            lines.push(`  -${group.headword}: ${group.compounds.map((c) => c.lemma).join(', ')}`);
            continue;
        }
        if (group.kind === 'particleVerbs') {
            lines.push(`  ${group.base}: ${group.verbs.map((v) => v.verb).join(', ')}`);
            continue;
        }
        let row: string | undefined;
        group.chips.forEach((chip, i) => {
            const shown = `${group.first && i === 0 ? '*' : ''}${text(chip.label)}${chip.mark ?? ''}`;
            if (i > 0 && chip.subgroup === row) lines.push(`${lines.pop()} | ${shown}`);
            else lines.push(`  ${chip.subgroup ? `[${chip.subgroup}] ` : ''}${shown}`);
            row = chip.subgroup;
        });
    }
    if (page.notice === 'thin') lines.push('(thin)');
    return lines;
}

const EXPECTED: Record<string, string[]> = {
    Entscheidung: [
        'Verben 2: Entscheidung + Verb', '  *treffen | fallen',
        'im Dativ 1: Entscheidung im Dativ + Verb', '  unterliegen',
        'mit Präposition 2: Präposition + Entscheidung + Verb', '  bei der … berücksichtigen | vor der … stehen',
        'als Subjekt 2: Entscheidung als Subjekt', '  fallen | ausstehen',
        'Adjektive 2: Adjektive', '  politisch | richtig',
        'Präpositionen 1: Präpositionen', '  über',
        `Zusammensetzungen 5: Zusammensetzungen`, `  -Entscheidung: ${PAGES.Entscheidung.compounds!.map((c) => c.lemma).join(', ')}`,
    ],
    // #93: "sich" rows; #105: a Wendung in a group they split only gets a mark.
    treffen: [
        'Objekt 2: Substantiv + treffen', '  *die Entscheidung | die Vereinbarung',
        'mit Präposition 3: Präposition + Substantiv + treffen', '  [treffen] ins Schwarze | am Kopf Wendung', '  [sich treffen] zu einem Gespräch',
        'als Subjekt 2: Substantiv als Subjekt', '  [treffen] die Kugel', '  [sich treffen] der Vertreter',
        'Adjektive 1: Adjektive', '  hart',
        'Sonstige 1: Sonstige', '  dort',
    ],
    // #105: without "sich" rows the Wendungen get their own.
    stehen: [
        'Objekt 2: Substantiv + stehen', '  *die Rede | die Schlange',
        'mit Präposition 3: Präposition + Substantiv + stehen', '  [Feste Wendungen] zur Verfügung | im Mittelpunkt', '  [Weitere] auf dem Programm',
        'als Subjekt 2: Substantiv als Subjekt', '  das Thema | Schlüsseldienstbetriebe',
        'Adjektive 2: Adjektive', '  fest | fest',
        'Präpositionen 2: Präpositionen', '  vor | unter',
        'Sonstige 2: Sonstige', '  nun | nun',
    ],
    bewegen: [
        'Objekt 2: Substantiv + bewegen', '  [bewegen] *der Arm', '  [sich bewegen] die Richtung',
        'mit Präposition 2: Präposition + Substantiv + bewegen', '  [bewegen] zum Einlenken', '  [sich bewegen] auf Niveau Wendung',
        'als Subjekt 2: Substantiv als Subjekt', '  das Thema | das Schicksal',
        'Adjektive 1: Adjektive', '  frei',
        'Sonstige 2: Sonstige', '  sichtlich | dazu',
    ],
    // #107: no object group, so the page opens on the dative one.
    helfen: [
        'im Dativ 2: Substantiv im Dativ + helfen', '  *den Menschen | den Kindern',
        'mit Präposition 3: Präposition + Substantiv + helfen', '  [Feste Wendungen] bei Fragen', '  [Weitere] bei der Suche | auf die Sprünge',
        'als Subjekt 2: Substantiv als Subjekt', '  der Tipp | die Spende',
        'Sonstige 2: Sonstige', '  dabei | dabei',
    ],
    // Reflexive verbs on a noun page keep their "sich" and make no rows.
    Nebel: [
        'als Subjekt 3: Nebel als Subjekt', '  *sich lichten | sich bilden | herrschen',
        'Adjektive 2: Adjektive', '  dicht | zäh',
    ],
    schnell: [
        'Substantive 2: Substantive', '  *Reaktion | handeln',
        'Verben 2: Verben', '  löschen | handeln',
        'Adjektive 2: Adjektive', '  relativ | wachsend',
        'Sonstige 2: Sonstige', '  so | möglichst',
    ],
    Vertrag: [
        'Verben 2: Vertrag + Verb', '  *verlängern | unterschreiben',
        'im Dativ 1: Vertrag im Dativ + Verb', '  zustimmen',
        'mit Präposition 3: Präposition + Vertrag + Verb', '  unter … nehmen | unter … stehen | sich auf einen … einigen',
        'als Subjekt 3: Vertrag als Subjekt', '  auslaufen | laufen | sich verlängern',
        'Adjektive 2: Adjektive', '  neu | auslaufend',
        'Präpositionen 1: Präpositionen', '  unter',
        'Sonstige 1: Sonstige', '  bis',
        'Zusammensetzungen 11: Zusammensetzungen', `  -Vertrag: ${PAGES.Vertrag.compounds!.map((c) => c.lemma).join(', ')}`,
    ],
    Regenschirm: ['Verben 1: Regenschirm + Verb', '  *haben', '(thin)'],
    Macher: ['(empty)', 'Zusammensetzungen 4: Zusammensetzungen', `  -Macher: ${PAGES.Macher.compounds!.map((c) => c.lemma).join(', ')}`],
    '100er': ['(empty)'],
};

for (const [word, lines] of Object.entries(EXPECTED)) {
    test(`the page of ${word}`, () => assert.deepEqual(outline(wordPage(PAGES[word])), lines));
}

test('every fixture has an expected page', () => assert.deepEqual(Object.keys(PAGES).sort(), Object.keys(EXPECTED).sort()));

const announced = (word: string) =>
    arrivalAnnouncement({ status: 'ok', word, groups: wordPage(PAGES[word]).announcedGroups });

test('the announcement counts every group, the compounds included', () => {
    assert.equal(announced('Vertrag'), 'Vertrag: 8 Gruppen');
    assert.equal(announced('Nebel'), 'Nebel: 2 Gruppen');
});

test('compounds alone are not announced as partners', () => {
    assert.equal(announced('Macher'), 'Macher: keine Partner gefunden');
});

function pair(relation: VerbNounRelation, score = 1): VerbNounPair {
    return { relation, partner: 'x', chip: 'x', chipArticle: null, phrase: `x${score}`, phraseNoun: 'x', score, frequency: 5, examples: [] };
}
const entry = (section: CollocationSection, cooccurrence = 1, significance = 1) => ({ word: 'x', section, cooccurrence, significance, examples: [] });
function page(side: 'noun' | 'verb', pairs: VerbNounPair[], collocations = [entry('other')].slice(1)): CollocationResponse {
    return { word: 'x', collocations, rektion: [], verbNounPairs: { side, lemma: 'x', article: null, pairs } };
}

test('fewer than five partners are thin, none are empty (#79); compounds do not count', () => {
    const notice = (pairs: number, entries: number, compounds = 0) =>
        wordPage({
            ...page('noun', Array.from({ length: pairs }, () => pair('obj')), Array.from({ length: entries }, () => entry('other'))),
            compounds: Array.from({ length: compounds }, (_, i) => ({ lemma: `X${i}`, frequency: 1 })),
        }).notice;
    assert.equal(notice(0, 0, 9), 'empty');
    assert.equal(notice(1, 0), 'thin');
    assert.equal(notice(2, 2, 9), 'thin');
    assert.equal(notice(2, 3), null);
});

test('group ids are distinct, so each can be a scroll target', () => {
    const ids = wordPage(PAGES.Vertrag).groups.map((group) => group.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(ids[0], 'group-obj');
    assert.equal(ids.at(-1), 'group-compounds');
});

const weights = (response: CollocationResponse) =>
    wordPage(response).groups.map((group) => (group.kind !== 'partners' ? [] : group.chips.map((chip) => chip.weight)));

test('weights compare inside one group only (#91)', () => {
    assert.deepEqual(weights(page('noun', [pair('obj', 100), pair('obj', 10), pair('nsubj', 10)])), [[1, 0.5], [1]]);
});

test('adjectives are weighted by co-occurrence, other classes by significance (#103)', () => {
    const entries = [entry('adjective', 100, 2), entry('adjective', 10, 9), entry('noun', 2, 100), entry('noun', 9, 10)];
    assert.deepEqual(weights(page('noun', [], entries)), [[1, 0.5], [1, 0.5]]);
});

test('a chip keeps its own weight and sentences when rows reorder the group', () => {
    const reflexive = { ...pair('obj', 100), reflexive: true, chip: 'sich die Frage' };
    const [group] = wordPage(page('verb', [reflexive, pair('obj', 10)])).groups;
    assert.ok(group.kind === 'partners');
    assert.deepEqual(
        group.chips.map((chip) => [chip.weight, chip.opens.kind === 'pair' && chip.opens.pair.score]),
        [[0.5, 10], [1, 100]],
    );
});

test('reflexive is the API field, not the chip text', () => {
    const named = { ...pair('obj', 2), chip: 'sich x', reflexive: false };
    const [group] = wordPage(page('verb', [named, pair('obj')])).groups;
    assert.ok(group.kind === 'partners');
    assert.deepEqual(group.chips.map((chip) => chip.subgroup), [undefined, undefined]);
});

test('a page found as "sich treffen" names its rows without doubling "sich" (#93)', () => {
    const response = page('verb', [pair('obj'), { ...pair('obj', 2), reflexive: true, chip: 'x (sich)' }]);
    response.verbNounPairs!.lemma = 'sich treffen';
    const [group] = wordPage(response).groups;
    assert.ok(group.kind === 'partners');
    assert.deepEqual(group.chips.map((chip) => chip.subgroup), ['treffen', 'sich treffen']);
});

test('a group of only reflexive chips keeps its "sich" and gets no rows (#93)', () => {
    const all = ['die Lage (sich)', 'sich die Frage'].map((chip, i) => ({ ...pair('nsubj', i + 1), reflexive: true, chip }));
    assert.deepEqual(outline(wordPage(page('verb', all))), ['als Subjekt 2: Substantiv als Subjekt', '  *die Lage (sich) | sich die Frage', '(thin)']);
});

test('a group of only Wendungen gets no rows and no marks (#105)', () => {
    const all = [1, 2].map((score) => ({ ...pair('obl', score), fest: true as const }));
    assert.deepEqual(outline(wordPage(page('verb', all))), ['mit Präposition 2: Präposition + Substantiv + x', '  *x | x', '(thin)']);
});

test('the "…" of a chip never starts a line (#103)', () => {
    const [group] = wordPage(page('noun', [{ ...pair('obl'), chip: 'vor der … stehen' }])).groups;
    assert.ok(group.kind === 'partners');
    assert.deepEqual(group.chips[0].label, ['vor der\u00a0… stehen']);
});

test('compounds need a noun page: without one nothing is listed or announced', () => {
    const response = { ...page('noun', []), verbNounPairs: null, compounds: [{ lemma: 'Xhaus', frequency: 1 }] };
    assert.deepEqual(wordPage(response), { groups: [], notice: 'empty', announcedGroups: 0 });
});

test('a noun page without pairs opens its first word class (#83)', () => {
    const groups = wordPage(page('noun', [], [entry('adjective'), entry('other')])).groups;
    assert.deepEqual(groups.map((group) => group.kind === 'partners' && group.first), [true, false]);
});

test('compounds end in the lemma, also when an inflected form was searched', () => {
    const group = wordPage({ ...PAGES.Vertrag, word: 'Vertrags' }).groups.at(-1)!;
    assert.ok(group.kind === 'compounds');
    assert.equal(group.headword, 'Vertrag');
});

test('each chip of a word class opens its own sentences', () => {
    const entries = [entry('noun', 1, 9), entry('noun', 1, 5)];
    const [group] = wordPage(page('noun', [], entries)).groups;
    assert.ok(group.kind === 'partners');
    assert.deepEqual(group.chips.map((chip) => chip.opens), entries.map((e) => ({ kind: 'entry', entry: e })));
});

test("the article is a part of its own in a verb page's chip (#69)", () => {
    const [group] = wordPage(PAGES.treffen).groups;
    assert.ok(group.kind === 'partners');
    assert.deepEqual(group.chips[0].label, ['die', ' Entscheidung']);
});

test('chip keys are distinct inside every group, also for a word shown twice (stehen: fest, fest)', () => {
    for (const response of Object.values(PAGES)) {
        for (const group of wordPage(response).groups) {
            const keys = group.kind === 'partners' ? group.chips.map((chip) => chip.key) : [];
            assert.equal(new Set(keys).size, keys.length, `${response.word} ${group.id}`);
        }
    }
});

// Decision #126: a verb page's adverbs.
const adverb = (word: string, score: number, reflexive = false): AdverbVerbPair => ({
    adverb: word,
    phrase: `${reflexive ? 'sich ' : ''}${word} treffen`,
    reflexive,
    score,
    frequency: 10,
    examples: [],
});
const withAdverbs = (response: CollocationResponse, pairs: AdverbVerbPair[]): CollocationResponse => ({
    ...response,
    word: 'treffen',
    adverbVerbs: { lemma: 'treffen', pairs },
});

test('the adverbs come after the verb-noun groups and before the word classes (#126)', () => {
    const response = withAdverbs(page('verb', [pair('obj', 3)], [entry('adjective')]), [adverb('hart', 1500), adverb('zufällig', 190)]);
    assert.deepEqual(outline(wordPage(response)), [
        'Objekt 1: Substantiv + x',
        '  *x',
        'Adverbien 2: Adverb + treffen',
        '  hart | zufällig',
        'Adjektive 1: Adjektive',
        '  x',
        '(thin)',
    ]);
});

test('reflexive adverbs get their own row when both kinds are there (#93, #126)', () => {
    const response = withAdverbs(page('verb', [pair('obj')]), [adverb('hart', 1500), adverb('regelmäßig', 480, true), adverb('tödlich', 250)]);
    const [, group] = wordPage(response).groups;
    assert.deepEqual(outline({ groups: [group], notice: null, announcedGroups: 1 }), [
        'Adverbien 3: Adverb + treffen',
        '  [treffen] hart | tödlich',
        '  [sich treffen] regelmäßig',
    ]);
});

test('a verb page with adverbs but no verb-noun pairs opens its first adverb, and adverbs count as partners (#126)', () => {
    const result = wordPage(withAdverbs(page('verb', []), [adverb('hart', 1500), adverb('zufällig', 190)]));
    assert.deepEqual(outline(result), ['Adverbien 2: Adverb + treffen', '  *hart | zufällig', '(thin)']);
    assert.equal(result.announcedGroups, 1);
});

test('adverb chips are weighted by their score and open their own pair (#126)', () => {
    const [group] = wordPage(withAdverbs(page('verb', []), [adverb('hart', 1500), adverb('zufällig', 190)])).groups;
    assert.equal(group.kind, 'partners');
    if (group.kind !== 'partners') return;
    assert.ok(group.chips[0].weight > group.chips[1].weight);
    const opens = group.chips[1].opens;
    assert.equal(opens.kind === 'adverb' && opens.pair.phrase, 'zufällig treffen');
});

// Decision #130: the particle-verb family of a verb page.
const family = (base: string, ...verbs: string[]) => ({ base, verbs: verbs.map((verb, i) => ({ verb, particle: verb.slice(0, 3), frequency: 100 - i })) });

test('a verb page lists its particle verbs after the partners, and they are no partners', () => {
    const response = { ...page('verb', [pair('obj')]), particleVerbs: family('nehmen', 'aufnehmen', 'teilnehmen') };
    response.verbNounPairs!.lemma = 'nehmen';
    const result = wordPage(response);
    assert.deepEqual(outline(result).slice(-3), ['Trennbare Verben 2: Trennbare Verben', '  nehmen: aufnehmen, teilnehmen', '(thin)']);
    const group = result.groups.at(-1)!;
    assert.ok(group.kind === 'particleVerbs');
    assert.equal(group.id, 'group-particle-verbs');
    assert.equal(group.headword, 'nehmen');
    assert.equal(result.notice, 'thin');
    assert.equal(result.announcedGroups, 2);
});

test("a particle verb's page keeps its own headword beside the base", () => {
    const response = { ...page('verb', [pair('obj')]), particleVerbs: family('nehmen', 'teilnehmen') };
    response.verbNounPairs!.lemma = 'sich aufnehmen';
    const group = wordPage(response).groups.at(-1)!;
    assert.ok(group.kind === 'particleVerbs');
    assert.deepEqual([group.base, group.headword], ['nehmen', 'aufnehmen']);
});

test('no family, an empty one, or a page that is no verb page: no group', () => {
    for (const particleVerbs of [null, undefined, family('nehmen')]) {
        assert.deepEqual(wordPage({ ...page('verb', [pair('obj')]), particleVerbs }).groups.map((g) => g.kind), ['partners']);
    }
    const noun = { ...page('noun', [pair('obj')]), particleVerbs: family('nehmen', 'aufnehmen') };
    assert.deepEqual(wordPage(noun).groups.map((g) => g.kind), ['partners']);
});

test('particle verbs alone are not announced as partners', () => {
    const response = { ...page('verb', []), particleVerbs: family('nehmen', 'aufnehmen') };
    assert.deepEqual([wordPage(response).notice, wordPage(response).announcedGroups], ['empty', 0]);
});
