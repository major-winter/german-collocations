import type { NounCompound } from '@collocations/types';

// Decision #104: the Zusammensetzungen section of a noun page.

export const COMPOUNDS_LABEL = 'Zusammensetzungen';
/** How many compounds show before the fold; the rest sit in a <details>. */
export const COMPOUNDS_SHOWN = 12;

export interface CompoundParts {
    prefix: string; // in ink, with its Fugen element: "Koalitions"
    head: string;   // the headword part in the page's italic highlight: "vertrag"; '' when the compound does not end in it
}

/** Splits a compound at the headword, keeping the compound's own spelling. */
export function compoundParts(compound: string, headword: string): CompoundParts {
    const cut = compound.length - headword.length;
    if (cut <= 0 || compound.slice(cut).toLowerCase() !== headword.toLowerCase()) {
        return { prefix: compound, head: '' };
    }
    return { prefix: compound.slice(0, cut), head: compound.slice(cut) };
}

export function compoundsSplit(items: NounCompound[]): { shown: NounCompound[]; rest: NounCompound[] } {
    return { shown: items.slice(0, COMPOUNDS_SHOWN), rest: items.slice(COMPOUNDS_SHOWN) };
}

export const moreCompoundsLabel = (count: number): string => `${count} weitere anzeigen`;
