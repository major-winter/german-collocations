import type { CollocationResponse } from '@collocations/types';

// Decision #92: "Formenzeile". The forms of a verb headword that appear in the
// page's own example sentences (`examples[].searchWord`, the surface form of
// the looked-up word, #45). Attested forms, not a conjugation table.

/**
 * The verb's forms found in the sentences, without the headword and its
 * lemma, most frequent first (ties in order of appearance). Lower-cased, so a
 * sentence-initial "Traf" is "traf". Empty unless the page is a verb page.
 */
export function verbForms(response: CollocationResponse): string[] {
    const pairs = response.verbNounPairs;
    if (!pairs || pairs.side !== 'verb') return [];

    const own = new Set([response.word.toLowerCase(), pairs.lemma.toLowerCase()]);
    const counts = new Map<string, number>(); // insertion order = first appearance
    const examples = [...pairs.pairs, ...response.collocations].flatMap((entry) => entry.examples);
    for (const { searchWord } of examples) {
        const form = searchWord.toLowerCase();
        // Plain letters only: the corpus also has clipped spellings like "mach'".
        if (own.has(form) || !/^[a-zäöüß]+$/.test(form)) continue;
        counts.set(form, (counts.get(form) ?? 0) + 1);
    }
    // Array.prototype.sort is stable, so equal counts keep their order of appearance.
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([form]) => form);
}
