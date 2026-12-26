import type { GapVerb, PrepositionGap, VerbGap } from '@collocations/types';

// Decisions #137 (verbs) and #139 (prepositions): gap practice, graded in the
// browser. The grades follow #71: any form of the pair's verb is correct, another
// usual word is named as such, and nothing is called wrong: what the corpus does
// not list may still be good German (#123).

export const ROUND_SIZE = 5;
// Decision #140: "stehen" has "in" in 8 of 18 phrases; they would end up as a round of their own.
const MAX_SAME_ANSWER = 3;

/** What the round needs of a gap, whatever word is missing. */
export interface PracticeGap {
    before: string;
    answer: string;
    after: string;
    nounWord: string;
    phrase: string;
}

export type Grade =
    | { kind: 'correct'; exact: boolean } // exact: the form the sentence uses
    | { kind: 'alsoUsual'; word: string }
    | { kind: 'other' };

/** How one gap ended; "shown" is the solution without an answer, "skipped" neither. */
export interface GapResult<Gap extends PracticeGap = PracticeGap> {
    gap: Gap;
    grade: Grade | { kind: 'shown' } | { kind: 'skipped' };
    hints: number; // asked for: 1 when "Tipp" was used
    typed: string; // as typed, without outer spaces; '' for "shown" and "skipped"
}

const UMLAUT_SPELLINGS: [RegExp, string][] = [[/ä/g, 'ae'], [/ö/g, 'oe'], [/ü/g, 'ue'], [/ß/g, 'ss']];

// "Gefällt." and "gefaellt" compare equal; "gefallt" stays another word.
// NFC first: some keyboards send "ä" as "a" plus a combining mark.
function normalise(text: string): string {
    let normalised = text.normalize('NFC').toLowerCase();
    for (const [umlaut, spelling] of UMLAUT_SPELLINGS) normalised = normalised.replace(umlaut, spelling);
    return normalised.replace(/[^\p{L}\s-]/gu, '').trim().replace(/\s+/g, ' ');
}

/** null when nothing was typed. */
export function gradeVerb(typed: string, gap: VerbGap, verbs: GapVerb[]): Grade | null {
    const answer = normalise(typed);
    if (answer === '') return null;
    if (answer === normalise(gap.answer)) return { kind: 'correct', exact: true };
    const matching = verbs.filter((entry) => entry.forms.some((form) => normalise(form) === answer));
    if (matching.some((entry) => entry.verb === gap.verb)) return { kind: 'correct', exact: false };
    return matching.length > 0 ? { kind: 'alsoUsual', word: matching[0].verb } : { kind: 'other' };
}

// Keyed as `normalise` writes them.
const CONTRACTIONS: Record<string, string> = {
    am: 'an', ans: 'an', im: 'in', ins: 'in', beim: 'bei', vom: 'von', zum: 'zu', zur: 'zu', aufs: 'auf',
    fuers: 'fuer', ums: 'um', uebers: 'ueber', durchs: 'durch', unters: 'unter', unterm: 'unter', vors: 'vor', vorm: 'vor',
};
const ARTICLES = new Set(['der', 'die', 'das', 'dem', 'den']);

/**
 * null when nothing was typed. The preposition decides: "zu" and "zu der" are
 * correct where the sentence writes "zur", and the feedback names the written form.
 */
export function gradePreposition(typed: string, gap: PrepositionGap): Grade | null {
    const answer = normalise(typed);
    if (answer === '') return null;
    const written = normalise(gap.answer);
    if (answer === written) return { kind: 'correct', exact: true };
    const words = answer.split(' ');
    if (words.length === 2 && written in CONTRACTIONS && ARTICLES.has(words[1])) words.pop();
    if (words.length > 1) return { kind: 'other' };
    const preposition = CONTRACTIONS[words[0]] ?? words[0];
    if (preposition === normalise(gap.preposition)) return { kind: 'correct', exact: false };
    const rival = gap.alsoUsual.find((other) => normalise(other) === preposition);
    return rival ? { kind: 'alsoUsual', word: rival } : { kind: 'other' };
}

function shuffled<Item>(items: Item[], random: () => number): Item[] {
    const result = [...items];
    for (let last = result.length - 1; last > 0; last--) {
        const other = Math.floor(random() * (last + 1));
        [result[last], result[other]] = [result[other], result[last]];
    }
    return result;
}

/**
 * Up to ROUND_SIZE gaps with different phrases, in random order. Phrases not
 * asked yet come first, and a phrase's sentences not shown yet before the
 * others. Among equals, the round takes the answer it has least (`answerOf`),
 * so a verb with mostly "aus" still asks for another preposition. An answer comes
 * more than MAX_SAME_ANSWER times only when nothing else is left.
 */
export function drawRound<Gap extends PracticeGap>(
    gaps: Gap[],
    shown: ReadonlySet<Gap>,
    random: () => number,
    answerOf: (gap: Gap) => string = (gap) => gap.phrase,
): Gap[] {
    const askedPhrases = new Set([...shown].map((gap) => gap.phrase));
    const byPhrase = new Map<string, Gap>();
    const unseenFirst = shuffled(gaps, random).sort((first, second) => Number(shown.has(first)) - Number(shown.has(second)));
    for (const gap of unseenFirst) if (!byPhrase.has(gap.phrase)) byPhrase.set(gap.phrase, gap);

    const rank = (gap: Gap) => (shown.has(gap) ? 2 : askedPhrases.has(gap.phrase) ? 1 : 0);
    const left = shuffled([...byPhrase.values()], random);
    const chosen: Gap[] = [];
    const timesAsked = (gap: Gap) => chosen.filter((other) => answerOf(other) === answerOf(gap)).length;
    const isWornOut = (gap: Gap) => Number(timesAsked(gap) >= MAX_SAME_ANSWER);
    while (chosen.length < ROUND_SIZE && left.length > 0) {
        const best = left.reduce((first, second) =>
            (isWornOut(second) - isWornOut(first) || rank(second) - rank(first) || timesAsked(second) - timesAsked(first)) < 0 ? second : first);
        chosen.push(best);
        left.splice(left.indexOf(best), 1);
    }
    return shuffled(chosen, random);
}

// Followed by at least five letters, so "geben", "ernten" and "beten" have none.
const INSEPARABLE_PREFIX = /^(?:be|emp|ent|er|ge|miss|ver|zer|über|unter|wider|hinter)(?=.{5})/;

/**
 * Decision #138: the start of the infinitive every gap shows: its first letter,
 * and after an inseparable prefix or a separable particle (#140) the first one
 * of the stem ("beg", "vert", "ausü").
 */
export function infinitiveStart(verb: string, particle: string | null = null): string {
    const prefix = particle ?? verb.match(INSEPARABLE_PREFIX)?.[0] ?? '';
    return verb.slice(0, prefix.length + 1);
}

/** Correct without "Tipp", in any form. */
export function knownCount(results: GapResult[]): number {
    return results.filter((result) => result.grade.kind === 'correct' && result.hints === 0).length;
}
