import type { GovernedPreposition } from '@collocations/types';

// Decision #99: the Rektion line under a verb headword, "Mit Präposition:
// auf + Akk." The case is an abbreviation with the full word as its title.

export const REKTION_LABEL = 'Mit Präposition:';

export interface RektionItem {
    preposition: string;
    /** "Akk." or "Dat."; null when the corpus does not settle the case. */
    caseAbbr: string | null;
    /** The full case name, for the abbreviation's title. */
    caseTitle: string | null;
}

export function rektionItems(rektion: GovernedPreposition[]): RektionItem[] {
    return rektion.map(({ preposition, case: kase }) => ({
        preposition,
        caseAbbr: kase === 'Akkusativ' ? 'Akk.' : kase === 'Dativ' ? 'Dat.' : null,
        caseTitle: kase,
    }));
}
