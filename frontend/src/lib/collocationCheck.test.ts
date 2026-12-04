import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CollocationCheck, CollocationEntry, VerbNounPair } from '@collocations/types';
import {
    checkMatchesPage,
    checkHintExample,
    offersCheck,
    checkTarget,
    isPhraseQuery,
    partnerKind,
    partnerTyped,
    phraseParts,
    preloadedCheck,
    historyStateWithoutCheck,
    searchFieldValue,
    searchRoute,
    showsSearchHint,
    unusualReason,
    betterWith,
    moreSuggestionsLabel,
    verdictLabel,
    checkSearch,
    checkLabel,
    correctionParts,
    caseRule,
    articleDifference,
    checkExamples,
} from './collocationCheck.ts';

const entscheidung: CollocationCheck = {
    parsed: true,
    phrase: 'eine Entscheidung machen',
    noun: 'Entscheidung',
    verbTyped: 'machen',
    verb: 'machen',
    relation: 'obj',
    verdict: 'unusual',
    matched: null,
    suggestions: [],
};

const regen: CollocationCheck = {
    parsed: true,
    phrase: 'schwerer Regen',
    noun: 'Regen',
    adjectiveTyped: 'schwerer',
    adjective: 'schwer',
    relation: 'amod',
    verdict: 'unusual',
    matched: null,
    suggestions: [],
};

test('isPhraseQuery is two or more words', () => {
    assert.equal(isPhraseQuery('Entscheidung'), false);
    assert.equal(isPhraseQuery(' eine Entscheidung machen '), true);
});

test('searchRoute: a parsed phrase opens its noun page with the check (#70)', () => {
    assert.deepEqual(searchRoute('eine Entscheidung machen', entscheidung), {
        kind: 'check',
        to: '/wort/Entscheidung?pruefen=eine%20Entscheidung%20machen',
    });
});

test('searchRoute: an unparsed phrase of three or more words gets the hint, not a search (#78)', () => {
    assert.deepEqual(searchRoute('Er hat eine Entscheidung getroffen', { parsed: false }), { kind: 'hint' });
    assert.deepEqual(searchRoute(' es gibt  Probleme ', { parsed: false }), { kind: 'hint' });
});

test('searchRoute: a word, a two-word fallback or a failed check is a plain search', () => {
    assert.deepEqual(searchRoute('Entscheidung', null), { kind: 'search', to: '/wort/Entscheidung' });
    // Two words still search, as in #70: "seit langem", multiword lookups.
    assert.deepEqual(searchRoute('seit langem', { parsed: false }), { kind: 'search', to: '/wort/seit%20langem' });
    // The request failed: never a hint we cannot back up.
    assert.deepEqual(searchRoute('Er hat eine Entscheidung getroffen', null), {
        kind: 'search',
        to: '/wort/Er%20hat%20eine%20Entscheidung%20getroffen',
    });
});

test('showsSearchHint: while the field holds the unparsed phrase, unless the card already shows it', () => {
    assert.equal(showsSearchHint('es gibt Probleme', ' es gibt Probleme ', null), true);
    assert.equal(showsSearchHint('es gibt Probleme', 'es gibt keine Probleme', null), false);
    assert.equal(showsSearchHint(null, 'es gibt Probleme', null), false);
    // The card shows the hint for an unparsed ?pruefen= (#75): not twice.
    assert.equal(showsSearchHint('es gibt Probleme', 'es gibt Probleme', 'es gibt  Probleme'), false);
});

test('searchFieldValue shows the check in the URL, else the page word (#77)', () => {
    assert.equal(searchFieldValue('Sitzung', 'bei einer  Sitzung teilnehmen '), 'bei einer Sitzung teilnehmen');
    assert.equal(searchFieldValue('Sitzung', null), 'Sitzung');
    assert.equal(searchFieldValue('Sitzung', '  '), 'Sitzung');
    assert.equal(searchFieldValue('', null), '');
});

test('searchFieldValue decodes the page word, and keeps a malformed one as is', () => {
    assert.equal(searchFieldValue('Gr%C3%B6%C3%9Fe', null), 'Größe');
    assert.equal(searchFieldValue('100%', null), '100%');
});

test('preloadedCheck reuses the search box\'s check for the same phrase and page (#77)', () => {
    const state = { check: entscheidung };
    assert.equal(preloadedCheck(state, 'eine Entscheidung machen', 'Entscheidung', 'Entscheidung'), entscheidung);
    assert.equal(preloadedCheck(state, 'eine Entscheidung treffen', 'Entscheidung', 'Entscheidung'), null);
    assert.equal(preloadedCheck(state, 'eine Entscheidung machen', 'Frage', 'Frage'), null);
    assert.equal(preloadedCheck({ check: { parsed: false } }, 'x y', 'Entscheidung', 'Entscheidung'), null);
    assert.equal(preloadedCheck(null, 'eine Entscheidung machen', 'Entscheidung', 'Entscheidung'), null);
    assert.equal(preloadedCheck('junk', 'eine Entscheidung machen', 'Entscheidung', 'Entscheidung'), null);
});

test('checkHintExample is the noun\'s best object pair, else its best prepositional pair', () => {
    const pair = (relation: 'obj' | 'obl' | 'nsubj', phrase: string) => ({ relation, phrase });
    assert.equal(
        checkHintExample([pair('nsubj', 'die Sitzung beginnt'), pair('obj', 'die Sitzung leiten'), pair('obl', 'an der Sitzung teilnehmen')]),
        'die Sitzung leiten',
    );
    assert.equal(checkHintExample([pair('nsubj', 'die Sitzung beginnt'), pair('obl', 'an der Sitzung teilnehmen')]), 'an der Sitzung teilnehmen');
    assert.equal(checkHintExample([pair('nsubj', 'die Sitzung beginnt')]), null);
});

test('checkTarget opens the noun page with the check in the URL', () => {
    assert.equal(checkTarget({ parsed: false }), null);
    assert.equal(checkTarget(entscheidung), '/wort/Entscheidung?pruefen=eine%20Entscheidung%20machen');
});

test('checkMatchesPage only for the page\'s own noun', () => {
    assert.equal(checkMatchesPage(entscheidung, 'Entscheidungen', 'Entscheidung'), true);
    assert.equal(checkMatchesPage({ ...entscheidung, noun: 'Frage' }, 'Entscheidung', 'Entscheidung'), false);
    assert.equal(checkMatchesPage({ parsed: false }, 'Entscheidung', 'Entscheidung'), false);
});

test('verdictLabel uses the spec\'s German labels', () => {
    assert.equal(verdictLabel('usual'), '✓ Üblich');
    assert.equal(verdictLabel('unusual'), '✗ Nicht typisch');
    assert.equal(verdictLabel('noData'), 'Keine Daten');
    assert.equal(verdictLabel('notConfirmed'), 'Nicht bestätigt'); // #123
});

test('phraseParts marks the noun and the verb as whole words', () => {
    assert.deepEqual(phraseParts({ phrase: 'sich Mühe geben', nounWord: 'Mühe', partnerWord: 'geben' }, 'verb'), [
        { text: 'sich ', kind: 'plain' },
        { text: 'Mühe', kind: 'noun' },
        { text: ' ', kind: 'plain' },
        { text: 'geben', kind: 'verb' },
    ]);
    assert.deepEqual(phraseParts({ phrase: 'Entscheidungen treffen', nounWord: 'Entscheidung', partnerWord: 'treffen' }, 'verb'), [
        { text: 'Entscheidungen ', kind: 'plain' },
        { text: 'treffen', kind: 'verb' },
    ]);
});

test('phraseParts colours an adjective partner as an adjective (#74)', () => {
    assert.deepEqual(phraseParts({ phrase: 'starker Regen', nounWord: 'Regen', partnerWord: 'starker' }, 'adjective'), [
        { text: 'starker', kind: 'adjective' },
        { text: ' ', kind: 'plain' },
        { text: 'Regen', kind: 'noun' },
    ]);
});

test('partnerKind and partnerTyped follow the relation', () => {
    assert.equal(partnerKind(entscheidung), 'verb');
    assert.equal(partnerKind(regen), 'adjective');
    assert.equal(partnerTyped(entscheidung), 'machen');
    assert.equal(partnerTyped(regen), 'schwerer');
    assert.equal(checkTarget(regen), '/wort/Regen?pruefen=schwerer%20Regen');
});

const sitzung: Extract<CollocationCheck, { relation: 'obl' }> = {
    parsed: true,
    phrase: 'an einer Sitzung teilnehmen',
    noun: 'Sitzung',
    verbTyped: 'teilnehmen',
    verb: 'teilnehmen',
    prepositionTyped: 'an',
    preposition: 'an',
    relation: 'obl',
    verdict: 'unusual',
    otherPreposition: true,
    matched: null,
    suggestions: [],
};

test('a prepositional check has a verb partner, typed as the verb (#76)', () => {
    assert.equal(partnerKind(sitzung), 'verb');
    assert.equal(partnerTyped(sitzung), 'teilnehmen');
    assert.equal(checkTarget(sitzung), '/wort/Sitzung?pruefen=an%20einer%20Sitzung%20teilnehmen');
});

test('unusualReason tells another preposition from another verb or adjective (#76)', () => {
    assert.equal(unusualReason(sitzung), 'preposition');
    assert.equal(unusualReason({ ...sitzung, otherPreposition: false }), 'verb');
    assert.equal(unusualReason(entscheidung), 'verb');
    assert.equal(unusualReason(regen), 'adjective');
});

test('historyStateWithoutCheck drops the passed check so a reload fetches again (#77)', () => {
    assert.deepEqual(historyStateWithoutCheck({ usr: { check: entscheidung }, key: 'k1', idx: 3 }), { usr: null, key: 'k1', idx: 3 });
    assert.deepEqual(historyStateWithoutCheck(null), { usr: null });
});

test('checkSearch is the URL search that runs a check on the current page (#81)', () => {
    assert.equal(checkSearch('an den Sitzungen teilnehmen'), '?pruefen=an%20den%20Sitzungen%20teilnehmen');
});

const treffen = { phrase: 'Entscheidungen treffen', nounWord: 'Entscheidungen', partnerWord: 'treffen' };

test('betterWith names the partner of the best suggestion (#98)', () => {
    assert.equal(betterWith({ ...entscheidung, suggestions: [treffen] }), 'treffen');
    assert.equal(
        betterWith({ ...regen, suggestions: [{ phrase: 'heftiger Regen', nounWord: 'Regen', partnerWord: 'heftiger' }] }),
        'heftiger',
    );
});

test('betterWith is null without a suggestion, and for another preposition, where the partner stays (#98)', () => {
    assert.equal(betterWith(entscheidung), null);
    assert.equal(
        betterWith({ ...sitzung, suggestions: [{ phrase: 'an einer Sitzung teilnehmen', nounWord: 'Sitzung', partnerWord: 'teilnehmen' }] }),
        null,
    );
});

test('moreSuggestionsLabel counts the suggestions behind the best one (#98)', () => {
    assert.equal(moreSuggestionsLabel(1), '1 weiteren Vorschlag anzeigen');
    assert.equal(moreSuggestionsLabel(2), '2 weitere Vorschläge anzeigen');
});

test('checkHintExample takes a dative pair after the objects, before the prepositional ones (#107)', () => {
    const obj = { relation: 'obj' as const, phrase: 'eine Frage stellen' };
    const dat = { relation: 'dat' as const, phrase: 'der Frage nachgehen' };
    const obl = { relation: 'obl' as const, phrase: 'auf die Frage antworten' };
    assert.equal(checkHintExample([obl, dat, obj]), 'eine Frage stellen');
    assert.equal(checkHintExample([obl, dat]), 'der Frage nachgehen');
    assert.equal(checkHintExample([dat]), 'der Frage nachgehen');
});

test('a page offers the check for object, dative and prepositional pairs and for adjectives (#77)', () => {
    const offers = (relations: VerbNounPair['relation'][], sections: CollocationEntry['section'][] = []) =>
        offersCheck(relations.map((relation) => ({ relation })), sections.map((section) => ({ section })));
    assert.deepEqual([offers(['obj']), offers(['dat']), offers(['nsubj', 'obl'])], [true, true, true]);
    assert.equal(offers([], ['other', 'adjective']), true);
    assert.equal(offers(['nsubj'], ['other', 'noun']), false);
    assert.equal(offers([]), false);
});

// Decision #124.
const warten = {
    parsed: true,
    phrase: 'Ich warte auf der Antwort',
    noun: 'Antwort',
    verbTyped: 'warte',
    verb: 'warten',
    prepositionTyped: 'auf',
    preposition: 'auf',
    relation: 'obl',
    verdict: 'usual',
    otherPreposition: false,
    matched: { phrase: 'auf eine Antwort warten', nounWord: 'Antwort', partnerWord: 'warten' },
    formCorrection: { typed: 'auf der Antwort', corrected: 'auf die Antwort', case: 'Akkusativ' },
    suggestions: [],
} satisfies CollocationCheck;

test('checkLabel says "Fast richtig" for a usual pair in another form', () => {
    assert.equal(checkLabel(warten), 'Fast richtig');
    assert.equal(checkLabel({ ...warten, formCorrection: null }), '✓ Üblich');
    assert.equal(checkLabel({ ...warten, verdict: 'notConfirmed', formCorrection: null }), 'Nicht bestätigt');
});

test('correctionParts strikes the typed word and puts the right one after it', () => {
    assert.deepEqual(correctionParts(warten.phrase, warten.formCorrection), [
        { text: 'Ich warte auf ', kind: 'same' },
        { text: 'der', kind: 'wrong' },
        { text: ' ', kind: 'same' },
        { text: 'die', kind: 'right' },
        { text: ' Antwort', kind: 'same' },
    ]);
    // Two changed words: article and noun ending.
    assert.deepEqual(
        correctionParts('den Student unterstützen', { typed: 'den Student', corrected: 'den Studenten', case: 'Akkusativ' }),
        [
            { text: 'den ', kind: 'same' },
            { text: 'Student', kind: 'wrong' },
            { text: ' ', kind: 'same' },
            { text: 'Studenten', kind: 'right' },
            { text: ' unterstützen', kind: 'same' },
        ],
    );
});

test('caseRule names the verb, its preposition and the case', () => {
    assert.equal(caseRule(warten), 'warten auf + Akkusativ');
    assert.equal(
        caseRule({ ...entscheidung, verb: 'helfen', verdict: 'usual', formCorrection: { typed: 'den Mann', corrected: 'dem Mann', case: 'Dativ' } } as CollocationCheck & { parsed: true }),
        'helfen + Dativ',
    );
});

// Decision #125: a ✓ card names how the typed phrase's article differs from the common form.
test('articleDifference: the typed phrase against the corpus form', () => {
    assert.equal(articleDifference('das Auto fahren', 'Auto fahren'), 'without');
    assert.equal(articleDifference('die Stellung nehmen', 'Stellung nehmen'), 'without');
    assert.equal(articleDifference('Tochter heiraten', 'die Tochter heiraten'), 'with');
    assert.equal(articleDifference('das Auto fahren', 'ein Auto fahren'), 'other');
    assert.equal(articleDifference('an der Sitzung teilnehmen', 'an einer Sitzung teilnehmen'), 'other');
    assert.equal(articleDifference('meine Tochter heiraten', 'die Tochter heiraten'), 'other');
    // Same apart from capitals and punctuation: nothing to say.
    assert.equal(articleDifference('Auto fahren', 'Auto fahren'), null);
    assert.equal(articleDifference('auto fahren?', 'Auto fahren'), null);
    // Differs in more than the article: the card says nothing about it, as before.
    assert.equal(articleDifference('legt eine Pause ein', 'eine Pause einlegen'), null);
    assert.equal(articleDifference('Mühe geben', 'sich Mühe geben'), null);
    assert.equal(articleDifference('das Auto fahren', 'Autos fahren'), null);
    // A final "sein" is the verb, not a possessive.
    assert.equal(articleDifference('Teil sein', 'ein Teil sein'), 'with');
});

// A ✓ card shows the matched pair's sentences, from the page's own data.
const ex = (sentence: string) => [{ sentence, searchWord: 'x', collocateWord: 'y' }];
const pair = (p: Partial<VerbNounPair>) => ({ relation: 'obj', partner: '', phrase: '', phraseCase: null, examples: [], ...p }) as Pick<VerbNounPair, 'relation' | 'partner' | 'phrase' | 'phraseCase' | 'examples'>;
const usual = (c: Partial<CollocationCheck & { parsed: true }>) => ({ ...entscheidung, verdict: 'usual', formCorrection: null, ...c }) as CollocationCheck & { parsed: true };

test('checkExamples: the pair whose phrase the check matched', () => {
    const pairs = [
        pair({ relation: 'nsubj', partner: 'kommen', phrase: 'das Leben kommt', examples: ex('nsubj') }),
        pair({ relation: 'obl', partner: 'kommen', phrase: 'ums Leben kommen', phraseCase: { preposition: 'um', case: 'Akkusativ' }, examples: ex('ums Leben') }),
    ];
    const check = usual({
        relation: 'obl', verb: 'kommen', preposition: 'um', prepositionTyped: 'ums', otherPreposition: false,
        matched: { phrase: 'ums Leben kommen', nounWord: 'Leben', partnerWord: 'kommen' },
    } as never);
    assert.deepEqual(checkExamples(check, pairs, []), ex('ums Leben'));
});

test('checkExamples: a passive or reflexive pair is found by its verb and preposition', () => {
    const passive = pair({ relation: 'obl', partner: 'treffen', phrase: 'von einer Kugel getroffen werden', phraseCase: { preposition: 'von', case: 'Dativ' }, examples: ex('Kugel') });
    const check = usual({
        relation: 'obl', verb: 'treffen', preposition: 'von', prepositionTyped: 'von', otherPreposition: false,
        matched: { phrase: 'von einer Kugel treffen', nounWord: 'Kugel', partnerWord: 'treffen' },
    } as never);
    assert.deepEqual(checkExamples(check, [passive], []), ex('Kugel'));
    const reflexive = pair({ partner: 'sich geben', phrase: 'sich große Mühe geben', examples: ex('Mühe') });
    assert.deepEqual(checkExamples(usual({ verb: 'geben', matched: { phrase: 'sich Mühe geben', nounWord: 'Mühe', partnerWord: 'geben' } }), [reflexive], []), ex('Mühe'));
});

test('checkExamples: an adjective from the page\'s adjective group', () => {
    const entries = [
        { section: 'verb', word: 'stark', examples: ex('verb') },
        { section: 'adjective', word: 'stark', examples: ex('starker Regen') },
    ] as Pick<CollocationEntry, 'section' | 'word' | 'examples'>[];
    const check = { ...regen, adjective: 'stark', verdict: 'usual', matched: { phrase: 'starker Regen', nounWord: 'Regen', partnerWord: 'starker' } } as CollocationCheck & { parsed: true };
    assert.deepEqual(checkExamples(check, [], entries), ex('starker Regen'));
});

test('checkExamples: nothing unless usual, found, and only one pair', () => {
    const treffen = pair({ partner: 'treffen', phrase: 'Entscheidungen treffen', examples: ex('treffen') });
    const matched = { phrase: 'Entscheidungen treffen', nounWord: 'Entscheidungen', partnerWord: 'treffen' };
    assert.deepEqual(checkExamples(usual({ verdict: 'notConfirmed', verb: 'treffen', matched }), [treffen], []), []);
    assert.deepEqual(checkExamples(usual({ verb: 'fällen', matched: { ...matched, phrase: 'Entscheidungen fällen' } }), [treffen], []), []);
    // A dative pair with the same verb is another relation.
    assert.deepEqual(checkExamples(usual({ relation: 'dat', verb: 'treffen', matched: { ...matched, phrase: 'der Entscheidung treffen' } }), [treffen], []), []);
    // Two pairs fit the verb and no phrase decides: unsure, so nothing.
    const two = [treffen, pair({ partner: 'sich treffen', phrase: 'sich Entscheidungen treffen', examples: ex('sich') })];
    assert.deepEqual(checkExamples(usual({ verb: 'treffen', matched: { ...matched, phrase: 'eine Entscheidung treffen' } }), two, []), []);
});
