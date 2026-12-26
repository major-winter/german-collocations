import type { GapVerb, VerbGap } from '@collocations/types';

// Decision #137: verb-gap practice, graded in the browser. The grades follow
// #71: any form of the pair's verb is correct, another usual verb of the noun
// is named as such, and nothing is called wrong: a verb the corpus does not
// list may still be good German (#123).

export const ROUND_SIZE = 5;

export type Grade =
    | { kind: 'correct'; exact: boolean } // exact: the form the sentence uses
    | { kind: 'alsoUsual'; verb: string }
    | { kind: 'other' };

/** How one gap ended; "shown" is the solution without an answer, "skipped" neither. */
export interface GapResult {
    gap: VerbGap;
    grade: Grade | { kind: 'shown' } | { kind: 'skipped' };
    hints: number; // asked for: 1 when the whole infinitive was shown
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
export function gradeAnswer(typed: string, gap: VerbGap, verbs: GapVerb[]): Grade | null {
    const answer = normalise(typed);
    if (answer === '') return null;
    if (answer === normalise(gap.answer)) return { kind: 'correct', exact: true };
    const matching = verbs.filter((entry) => entry.forms.some((form) => normalise(form) === answer));
    if (matching.some((entry) => entry.verb === gap.verb)) return { kind: 'correct', exact: false };
    return matching.length > 0 ? { kind: 'alsoUsual', verb: matching[0].verb } : { kind: 'other' };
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
 * Up to ROUND_SIZE gaps with different verbs, in random order. Verbs not asked
 * yet come first, and a verb's sentences not shown yet before the others.
 */
export function drawRound(gaps: VerbGap[], shown: ReadonlySet<VerbGap>, random: () => number): VerbGap[] {
    const askedVerbs = new Set([...shown].map((gap) => gap.verb));
    const byVerb = new Map<string, VerbGap>();
    const unseenFirst = shuffled(gaps, random).sort((first, second) => Number(shown.has(first)) - Number(shown.has(second)));
    for (const gap of unseenFirst) if (!byVerb.has(gap.verb)) byVerb.set(gap.verb, gap);
    const rank = (gap: VerbGap) => (shown.has(gap) ? 2 : askedVerbs.has(gap.verb) ? 1 : 0);
    const chosen = shuffled([...byVerb.values()], random).sort((first, second) => rank(first) - rank(second)).slice(0, ROUND_SIZE);
    return shuffled(chosen, random);
}

// Followed by at least five letters, so "geben", "ernten" and "beten" have none.
const INSEPARABLE_PREFIX = /^(?:be|emp|ent|er|ge|miss|ver|zer|über|unter|wider|hinter)(?=.{5})/;

/**
 * Decision #138: the start of the infinitive every gap shows: its first letter,
 * and after an inseparable prefix the first one of the stem ("beg", "vert").
 */
export function infinitiveStart(verb: string): string {
    const prefix = verb.match(INSEPARABLE_PREFIX)?.[0] ?? '';
    return verb.slice(0, prefix.length + 1);
}

/** Correct without asking for the infinitive, in any form. */
export function knownCount(results: GapResult[]): number {
    return results.filter((result) => result.grade.kind === 'correct' && result.hints === 0).length;
}
