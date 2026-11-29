import type { VerbNounPair } from '@collocations/types';

// Decision #105: on a verb page the backend flags a prepositional chip that is a
// feste Wendung (zur Verfügung stehen). Where a group holds both kinds the
// chips split in two labelled rows, the Wendungen first, like the "sich" rows
// of #93. Where the group is also split by "sich", the rows would collide, and
// the chip carries a small mark instead.

export const FEST_ROW = 'Feste Wendungen';
export const OTHER_ROW = 'Weitere';

export interface FestSplit {
    /** The group's pairs: the flagged ones first, then the rest, each in rank order. */
    pairs: VerbNounPair[];
    /** Index in `pairs` of the first unflagged chip; null when the group is not split. */
    firstOther: number | null;
}

export function festSplit(pairs: VerbNounPair[]): FestSplit {
    const fest = pairs.filter((pair) => pair.fest);
    const other = pairs.filter((pair) => !pair.fest);
    if (fest.length === 0 || other.length === 0) return { pairs, firstOther: null };
    return { pairs: [...fest, ...other], firstOther: fest.length };
}
