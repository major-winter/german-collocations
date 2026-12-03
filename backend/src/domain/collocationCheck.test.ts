import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CheckPhrase } from '@collocations/types';
import { judge, normalisePhrase, pickVerbLemma, splitPhrase, type CheckPair } from './collocationCheck.ts';

test('splitPhrase drops determiners and keeps noun and verb in order', () => {
  assert.deepEqual(splitPhrase('eine Entscheidung machen'), { words: ['Entscheidung', 'machen'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('  macht   keine Entscheidung '), { words: ['macht', 'Entscheidung'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Eine Entscheidung machen'), { words: ['Entscheidung', 'machen'], sich: false, particle: null });
});

test('splitPhrase remembers sich and a trailing separable particle', () => {
  assert.deepEqual(splitPhrase('sich Mühe geben'), { words: ['Mühe', 'geben'], sich: true, particle: null });
  assert.deepEqual(splitPhrase('legt eine Pause ein'), { words: ['legt', 'Pause'], sich: false, particle: 'ein' });
});

test('splitPhrase rejects anything that is not exactly noun + verb', () => {
  assert.equal(splitPhrase('Entscheidung'), null);
  // #78 reads "eine wichtige Entscheidung treffen"; an adjective before a
  // lowercase noun is still not dropped.
  assert.equal(splitPhrase('eine wichtige entscheidung treffen'), null);
  assert.equal(splitPhrase('a b c d e f'), null);
  assert.equal(splitPhrase('die das'), null);
});

test('pickVerbLemma never lets a particle verb stand for the bare verb', () => {
  const nimmt = [
    { verb: 'nehmen', uses: 231 },
    { verb: 'aufnehmen', uses: 59 },
    { verb: 'abnehmen', uses: 14 },
    { verb: 'sich nehmen', uses: 8 },
  ];
  assert.equal(pickVerbLemma('nimmt', null, nimmt), 'nehmen');
  assert.equal(pickVerbLemma('nimmt', null, [{ verb: 'aufnehmen', uses: 300 }, { verb: 'nehmen', uses: 10 }]), 'nehmen');
});

test('pickVerbLemma uses a typed particle, attached or trailing', () => {
  const legt = [{ verb: 'legen', uses: 71 }, { verb: 'festlegen', uses: 39 }, { verb: 'einlegen', uses: 5 }];
  assert.equal(pickVerbLemma('legt', 'ein', legt), 'einlegen');
  assert.equal(pickVerbLemma('legt', 'ein', [{ verb: 'legen', uses: 71 }]), null);
  assert.equal(pickVerbLemma('aufnimmt', null, [{ verb: 'nehmen', uses: 10 }, { verb: 'aufnehmen', uses: 3 }]), 'aufnehmen');
  assert.equal(pickVerbLemma('aufgenommen', null, [{ verb: 'aufnehmen', uses: 427 }]), 'aufnehmen');
});

test('pickVerbLemma strips sich, prefers a typed lemma, and gives up on nothing', () => {
  assert.equal(pickVerbLemma('macht', null, [{ verb: 'machen', uses: 742 }, { verb: 'sich machen', uses: 41 }]), 'machen');
  assert.equal(pickVerbLemma('fällen', null, [{ verb: 'fällen', uses: 0 }]), 'fällen');
  assert.equal(pickVerbLemma('trefen', null, []), null);
});

function pair(verb: string, score: number, extra: Partial<CheckPair> = {}): CheckPair {
  const noun = extra.noun ?? 'Entscheidung';
  // #123: a well-bound pair by default (PMI 5); the noun total is 1,000.
  return {
    verb, noun, phraseNoun: noun, score, pairFreq: 100, nounShare: 0.1, pmi: 5, phraseCase: null,
    subjectScore: null, verbObjectShare: null, ...extra,
  };
}
const phrases = (ps: CheckPhrase[]) => ps.map((p) => p.phrase);

test('judge: a verb the noun does not take is unusual, with the top three instead', () => {
  const result = judge('machen', false, [pair('treffen', 900), pair('fällen', 500), pair('begründen', 300), pair('revidieren', 100)]);
  assert.equal(result.verdict, 'unusual');
  assert.equal(result.matched, null);
  assert.deepEqual(phrases(result.suggestions), ['Entscheidung treffen', 'Entscheidung fällen', 'Entscheidung begründen']);
});

test('judge: a usual pair names up to two stronger verbs, none at rank 1', () => {
  const sport = (verb: string, score: number) => pair(verb, score, { noun: 'Sport' });
  const result = judge('machen', false, [sport('treiben', 900), sport('machen', 500), sport('betreiben', 100)]);
  assert.equal(result.verdict, 'usual');
  assert.deepEqual(result.matched, { phrase: 'Sport machen', nounWord: 'Sport', partnerWord: 'machen' });
  assert.deepEqual(phrases(result.suggestions), ['Sport treiben']);
  assert.deepEqual(judge('treiben', false, [sport('treiben', 900), sport('machen', 500)]).suggestions, []);
});

test('judge: a plain verb matches its sich pair only within the top 10', () => {
  const mühe = judge('geben', false, [pair('sich geben', 897, { noun: 'Mühe' }), pair('haben', 177, { noun: 'Mühe' })]);
  assert.equal(mühe.verdict, 'usual');
  assert.deepEqual(mühe.matched, { phrase: 'sich Mühe geben', nounWord: 'Mühe', partnerWord: 'geben' });

  const others = Array.from({ length: 11 }, (_, i) => pair(`verb${i}`, 1000 - i));
  assert.equal(judge('machen', false, [...others, pair('sich machen', 7)]).verdict, 'unusual');
});

test('judge: a typed sich matches only the sich pair', () => {
  const sorge = (verb: string, score: number) => pair(verb, score, { noun: 'Sorge' });
  assert.equal(judge('machen', true, [sorge('machen', 50), sorge('sich machen', 40)]).matched?.phrase, 'sich Sorge machen');
  assert.equal(judge('geben', true, [pair('geben', 50)]).verdict, 'unusual');
});

test('judge: a subject misread as object is ignored only for a mostly intransitive verb', () => {
  const fallen = pair('fallen', 627, { subjectScore: 1987, verbObjectShare: 0.15 });
  // #123: chance predicts 10 uses (noun total 1,000 x share 0.01), so missing is wrong.
  const result = judge('fallen', false, [pair('treffen', 900), fallen], false, 'obj', 0.01);
  assert.equal(result.verdict, 'unusual');
  // #123: "treffen" does not mean "fallen": no correction, the page lists the verbs.
  assert.deepEqual(phrases(result.suggestions), []);

  const bus = pair('fahren', 117, { noun: 'Bus', subjectScore: 987, verbObjectShare: 0.41 });
  assert.equal(judge('fahren', false, [bus]).verdict, 'usual');
});

test('judge: no object pairs, or none left after the filter, is noData; an unknown verb is not confirmed', () => {
  assert.equal(judge('treffen', false, []).verdict, 'noData');
  assert.equal(judge('fallen', false, [pair('fallen', 627, { subjectScore: 1987, verbObjectShare: 0.15 })]).verdict, 'noData');
  // #123: a verb form the lab has no lemma for says nothing about the pair.
  assert.equal(judge(null, false, [pair('treffen', 900)]).verdict, 'notConfirmed');
});

// Decision #123, with the local numbers of 2026-12-03.
test('judge: a listed pair at chance level is not confirmed, with the common partners', () => {
  const sport = [
    pair('treiben', 1233, { noun: 'Sport', pmi: 8.77 }),
    pair('machen', 284, { noun: 'Sport', pmi: 3.5 }),
    pair('spielen', 1.4, { noun: 'Sport', pmi: 0.82 }),
  ];
  const result = judge('spielen', false, sport, false, 'obj', 0.0055);
  assert.equal(result.verdict, 'notConfirmed');
  assert.equal(result.matched, null);
  assert.deepEqual(phrases(result.suggestions), ['Sport treiben', 'Sport machen']);
  assert.equal(judge('machen', false, sport).verdict, 'usual');
});

test('judge: a missing pair is wrong only when chance predicts it or the verb is a support verb', () => {
  const titel = [pair('beantragen', 300, { noun: 'Aufenthaltstitel', pairFreq: 20, nounShare: 0.317 })]; // noun total 63
  const notConfirmed = judge('verlängern', false, titel, false, 'obj', 0.0019); // 0.1 uses expected
  assert.equal(notConfirmed.verdict, 'notConfirmed');
  assert.deepEqual(phrases(notConfirmed.suggestions), ['Aufenthaltstitel beantragen']);

  const kritik = [pair('üben', 900, { noun: 'Kritik' }), pair('äußern', 500, { noun: 'Kritik' })];
  assert.equal(judge('machen', false, kritik, false, 'obj', null).verdict, 'unusual');
  const frage = [pair('stellen', 900, { noun: 'Frage' }), pair('beantworten', 500, { noun: 'Frage' })];
  const fragen = judge('fragen', false, frage, false, 'obj', 0.001); // 1 use expected, but the noun's own verb
  assert.equal(fragen.verdict, 'notConfirmed');
  assert.equal(judge('fragen', false, frage, false, 'obj', 0.006).verdict, 'unusual'); // 6 expected
});

test('judge: corrections keep the typed meaning', () => {
  const vertrag = [
    pair('verlängern', 4592, { noun: 'Vertrag' }),
    pair('abschließen', 848, { noun: 'Vertrag' }),
    pair('schließen', 757, { noun: 'Vertrag' }),
  ];
  const usual = judge('schließen', false, vertrag);
  assert.equal(usual.verdict, 'usual');
  assert.deepEqual(phrases(usual.suggestions), []);
  const machen = judge('machen', false, [pair('treiben', 900, { noun: 'Sport' }), pair('machen', 300, { noun: 'Sport' })]);
  assert.deepEqual(phrases(machen.suggestions), ['Sport treiben']); // a support verb takes any stronger partner

  const unusual = judge('unterschreiben', false, vertrag, false, 'obj', 0.01);
  assert.equal(unusual.verdict, 'unusual');
  assert.deepEqual(unusual.suggestions, []);
});

test('splitPhrase and normalisePhrase ignore punctuation around words (final review I2)', () => {
  assert.deepEqual(splitPhrase('eine Entscheidung treffen?'), { words: ['Entscheidung', 'treffen'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('„Entscheidung treffen.“'), { words: ['Entscheidung', 'treffen'], sich: false, particle: null });
  assert.equal(normalisePhrase('  eine Entscheidung   treffen? '), 'eine Entscheidung treffen');
});

// Decision #78: learner-style input - sentences with a subject pronoun, an
// adjective inside the noun phrase, a split particle not in #70's list.

test('splitPhrase drops a subject pronoun, also capitalised at the start', () => {
  assert.deepEqual(splitPhrase('wir treffen eine Entscheidung'), { words: ['treffen', 'Entscheidung'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Er macht ein Foto'), { words: ['macht', 'Foto'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Sie stellen die Frage'), { words: ['stellen', 'Frage'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Man spielt eine Rolle'), { words: ['spielt', 'Rolle'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Es macht Spaß'), { words: ['macht', 'Spaß'], sich: false, particle: null });
});

test('splitPhrase drops a reflexive that agrees with the subject, without requiring the sich pair', () => {
  // "mir"/"uns" are often free datives ("ich mache mir einen Kaffee"); the
  // #70 top-10 rule and #76's fallback still find "sich Sorgen machen".
  const dropped = { sich: false, particle: null, reflexiveDropped: true };
  assert.deepEqual(splitPhrase('Ich mache mir Sorgen'), { words: ['mache', 'Sorgen'], ...dropped });
  assert.deepEqual(splitPhrase('wir geben uns Mühe'), { words: ['geben', 'Mühe'], ...dropped });
  // A typed "sich" still means only the sich pair (#70).
  assert.deepEqual(splitPhrase('er gibt sich Mühe'), { words: ['gibt', 'Mühe'], sich: true, particle: null });
  // "mir" without "ich" is an object, not a reflexive: not parsed.
  assert.equal(splitPhrase('er macht mir Sorgen'), null);
});

test('splitPhrase leaves existential "es gibt" unparsed (#64: the lab has no objects for it)', () => {
  assert.equal(splitPhrase('es gibt keine Lösung'), null);
  assert.equal(splitPhrase('Es gab ein Problem'), null);
});

test('splitPhrase drops an attributive adjective after a determiner', () => {
  assert.deepEqual(splitPhrase('eine schwere Entscheidung treffen'), { words: ['Entscheidung', 'treffen'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Wir treffen eine sehr wichtige Entscheidung'), { words: ['treffen', 'Entscheidung'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Ich stelle eine dumme Frage'), { words: ['stelle', 'Frage'], sich: false, particle: null });
});

test('splitPhrase drops demonstratives and quantifiers in a learner reading', () => {
  assert.deepEqual(splitPhrase('Ich verbringe viel Zeit'), { words: ['verbringe', 'Zeit'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('diese Entscheidung treffen'), { words: ['Entscheidung', 'treffen'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('wir stellen viele dumme Fragen'), { words: ['stellen', 'Fragen'], sich: false, particle: null });
  // In the #74 reading first: "viele Fragen" stays an adjective check.
  assert.deepEqual(splitPhrase('viele Fragen'), { words: ['viele', 'Fragen'], sich: false, particle: null });
});

test('splitPhrase keeps the #70 and #74 readings first', () => {
  // The adjective check still gets its adjective.
  assert.deepEqual(splitPhrase('ein starker Regen'), { words: ['starker', 'Regen'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('schwerer Regen'), { words: ['schwerer', 'Regen'], sich: false, particle: null });
  // "das" is a pronoun here, and "macht" no adjective.
  assert.deepEqual(splitPhrase('das macht Sinn'), { words: ['macht', 'Sinn'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('nimmt ein Foto auf'), { words: ['nimmt', 'Foto'], sich: false, particle: 'auf' });
});

test('splitPhrase takes the particles the lab data splits, and a split particle with a pronoun', () => {
  assert.deepEqual(splitPhrase('Er stellt das Produkt vor'), { words: ['stellt', 'Produkt'], sich: false, particle: 'vor' });
  assert.deepEqual(splitPhrase('nimmt die Chance wahr'), { words: ['nimmt', 'Chance'], sich: false, particle: 'wahr' });
  assert.deepEqual(splitPhrase('führt eine Studie durch'), { words: ['führt', 'Studie'], sich: false, particle: 'durch' });
});

test('splitPhrase reads a capitalised particle word as the noun when the particle reading fails', () => {
  assert.deepEqual(splitPhrase('bekommt einen Teil'), { words: ['bekommt', 'Teil'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('feiert ein Fest'), { words: ['feiert', 'Fest'], sich: false, particle: null });
});

// Review findings on #78.

test('splitPhrase never drops a preposition as an adjective, so the obl branch gets it', () => {
  assert.equal(splitPhrase('das in Kauf nehmen'), null);
  assert.equal(splitPhrase('Ich stelle das in Frage'), null);
  assert.equal(splitPhrase('das zur Verfügung stellen'), null);
});

test('splitPhrase drops only attributive-looking words, never a verb after "das"', () => {
  assert.equal(splitPhrase('Ich denke das macht Sinn'), null);
  assert.equal(splitPhrase('Ich weiß das kostet Geld'), null);
  assert.deepEqual(splitPhrase('eine wichtige Entscheidung treffen'), { words: ['Entscheidung', 'treffen'], sich: false, particle: null });
});

test('splitPhrase pops only a particle typed in lowercase', () => {
  assert.deepEqual(splitPhrase('Ich lese den ersten Teil'), { words: ['lese', 'Teil'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('Wir feiern ein schönes Fest'), { words: ['feiern', 'Fest'], sich: false, particle: null });
  assert.deepEqual(splitPhrase('ebnet den Weg'), { words: ['ebnet', 'Weg'], sich: false, particle: null });
});

test('splitPhrase reads a capitalised "All" as a noun, not a quantifier', () => {
  assert.equal(splitPhrase('ins All fliegen'), null);
  assert.deepEqual(splitPhrase('Alle Fragen beantworten'), { words: ['Fragen', 'beantworten'], sich: false, particle: null });
});

test('splitPhrase marks a dropped agreeing reflexive', () => {
  assert.deepEqual(splitPhrase('Ich hole mir Unterstützung'), {
    words: ['hole', 'Unterstützung'], sich: false, particle: null, reflexiveDropped: true,
  });
});

test('judge: a dropped reflexive matches its sich pair at any rank', () => {
  const others = Array.from({ length: 11 }, (_, i) => pair(`verb${i}`, 1000 - i, { noun: 'Unterstützung' }));
  const pairs = [...others, pair('sich holen', 7, { noun: 'Unterstützung' })];
  assert.equal(judge('holen', false, pairs, false, 'obj', 0.01).verdict, 'unusual');
  assert.equal(judge('holen', false, pairs, true).verdict, 'usual');
});

test('splitPhrase takes sentences up to eight words', () => {
  assert.deepEqual(splitPhrase('Ich gebe mir eine sehr große Mühe'), { words: ['gebe', 'Mühe'], sich: false, particle: null, reflexiveDropped: true });
  assert.equal(splitPhrase('a b c d e f g h i'), null);
});
