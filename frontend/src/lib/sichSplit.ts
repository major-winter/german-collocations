import type { VerbNounPair } from '@collocations/types';

// Decision #93: "Mit sich / ohne sich". On a verb page the backend marks a
// reflexive reading in the chip text: "der Vertreter (sich)" or "sich zu
// einem Gespräch". Where a group holds both kinds, the chips are split in two
// rows and the sublabel carries the "sich".

export function isReflexiveChip(chip: string): boolean {
    return chip.includes('(sich)') || chip.startsWith('sich ');
}

/** The chip as shown under a "sich treffen" sublabel: no "(sich)", no leading "sich ". */
export function chipWithoutSich(chip: string): string {
    return chip
        .replace(/\s*\(sich\)/g, '')
        .replace(/^sich\s+/, '')
        .trim();
}

export interface SichSplit {
    /** The group's pairs: the non-reflexive ones first, then the reflexive ones, each in rank order. */
    pairs: VerbNounPair[];
    /** Index in `pairs` of the first reflexive chip; null when the group is not split. */
    firstReflexive: number | null;
}

export function sichSplit(pairs: VerbNounPair[]): SichSplit {
    const plain = pairs.filter((pair) => !isReflexiveChip(pair.chip));
    const reflexive = pairs.filter((pair) => isReflexiveChip(pair.chip));
    if (plain.length === 0 || reflexive.length === 0) return { pairs, firstReflexive: null };
    return { pairs: [...plain, ...reflexive], firstReflexive: plain.length };
}

export function sichSublabels(lemma: string): { plain: string; reflexive: string } {
    const bare = lemma.replace(/^sich\s+/, '');
    return { plain: bare, reflexive: `sich ${bare}` };
}
