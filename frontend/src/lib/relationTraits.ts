import type { VerbNounPairs, VerbNounRelation } from '@collocations/types';
import { wordClassStyle } from './wordClass.ts';

// What the page does differently per verb-noun relation (decision #117): the
// one place to fill in for a new one. How a pair is worded is the server's
// (domain/relationTraits.ts in the backend).

type BySide<T> = Record<VerbNounPairs['side'], T>;

export interface RelationTraits {
    /** Its name in the jump strip, which says what the heading says (#90). */
    strip: BySide<string>;
    /** The heading in parts: lemma is the headword. */
    heading: BySide<(lemma: string) => string[]>;
    /** A learner can check such a pair, so a page with one offers the check (#77). */
    checkable: boolean;
}

// In page order (#60; dat after obj: #107).
export const RELATION_TRAITS: Record<VerbNounRelation, RelationTraits> = {
    obj: {
        // On a noun page the partners are "Verben", on a verb page the nouns are the object.
        strip: { noun: wordClassStyle('verb').label, verb: 'Objekt' },
        heading: { noun: (lemma) => [lemma, ' + Verb'], verb: (lemma) => ['Substantiv', ` + ${lemma}`] },
        checkable: true,
    },
    dat: {
        strip: { noun: 'im Dativ', verb: 'im Dativ' },
        heading: { noun: (lemma) => [lemma, ' im Dativ + Verb'], verb: (lemma) => ['Substantiv', ` im Dativ + ${lemma}`] },
        checkable: true,
    },
    obl: {
        strip: { noun: 'mit Präposition', verb: 'mit Präposition' },
        heading: {
            noun: (lemma) => ['Präposition + ', lemma, ' + Verb'],
            verb: (lemma) => ['Präposition + ', 'Substantiv', ` + ${lemma}`],
        },
        checkable: true,
    },
    nsubj: {
        strip: { noun: 'als Subjekt', verb: 'als Subjekt' },
        heading: { noun: (lemma) => [lemma, ' als Subjekt'], verb: () => ['Substantiv', ' als Subjekt'] },
        checkable: false,
    },
};

export const RELATION_ORDER = Object.keys(RELATION_TRAITS) as VerbNounRelation[];

/** The relations the check knows, best first for its example phrase. */
export const CHECKABLE_RELATIONS = RELATION_ORDER.filter((relation) => RELATION_TRAITS[relation].checkable);
