import type { ReactNode } from 'react';
import type { PrepositionGap, VerbGap, VerbGapPractice } from '@collocations/types';
import { gradePreposition, gradeVerb, infinitiveStart, type Grade, type PracticeGap } from './practice.ts';

// What differs between the gap exercises; PracticeRound does the rest.
export interface Exercise<Gap extends PracticeGap> {
    question: string;
    inputLabel: string;
    placeholder: string;
    grade: (typed: string, gap: Gap) => Grade | null;
    /** What a round should not ask too often; without it every phrase is its own answer. */
    answerOf?: (gap: Gap) => string;
    /** The line under the sentence, before the answer; `hinted` after "Tipp". */
    clue: (gap: Gap, hinted: boolean) => { label: string; text: string }[];
    alsoUsualNote: (gap: Gap, word: string) => ReactNode;
    /** For a correct answer in another form than the sentence's. */
    otherFormNote: (gap: Gap) => ReactNode;
    /** A grammar note beside the phrase, with the answer. */
    phraseNote?: (gap: Gap) => string | null;
}

/** Decision #137; the clue is #138's. */
export function verbExercise({ noun, verbs }: VerbGapPractice): Exercise<VerbGap> {
    return {
        question: 'Welches Verb fehlt?',
        inputLabel: 'Das fehlende Verb',
        placeholder: 'Verb eingeben',
        grade: (typed, gap) => gradeVerb(typed, gap, verbs),
        clue: (gap, hinted) => [{ label: 'Grundform', text: hinted ? gap.verb : `${infinitiveStart(gap.verb, gap.particle)}…` }],
        alsoUsualNote: (_gap, word) => <><i>{word}</i> passt auch zu <i>{noun}</i>.</>,
        otherFormNote: (gap) => <>Das Verb stimmt. In diesem Satz hat es die Form <i>{gap.answer}</i>.</>,
    };
}

/**
 * Decision #139. The verb is the clue, since it mostly decides the preposition
 * and may stand far from the gap; "Tipp" adds the first letter.
 */
export const PREPOSITION_EXERCISE: Exercise<PrepositionGap> = {
    question: 'Welche Präposition fehlt?',
    inputLabel: 'Die fehlende Präposition',
    placeholder: 'Präposition eingeben',
    grade: gradePreposition,
    answerOf: (gap) => gap.preposition,
    clue: (gap, hinted) => [
        { label: 'Verb', text: gap.verb },
        ...(hinted ? [{ label: 'Präposition', text: `${gap.preposition[0]}…` }] : []),
    ],
    alsoUsualNote: (gap, word) => <><i>{word}</i> ist mit <i>{gap.nounWord}</i> und <i>{gap.verb}</i> auch üblich.</>,
    otherFormNote: (gap) => <>Die Präposition stimmt. In diesem Satz steht <i>{gap.answer}</i>.</>,
    phraseNote: (gap) => (gap.case ? `${gap.preposition} + ${gap.case}` : null),
};
