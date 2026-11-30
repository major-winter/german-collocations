// The "Meinten Sie:" list of an unknown word. The server returns up to ten
// near words, often several forms of one lemma (Entscheidung, Entscheidungen,
// entscheiden, entscheidet ...); the learner who mistyped wants one of the
// first few, so the page shows six. Deduplicating by lemma is a server change.
export const MAX_NOT_FOUND_SUGGESTIONS = 6;

export function capSuggestions<T>(suggestions: T[]): T[] {
    return suggestions.slice(0, MAX_NOT_FOUND_SUGGESTIONS);
}

export function notFoundState<T>(suggestions: T[]): { status: 'notFound'; suggestions: T[] } {
    return { status: 'notFound', suggestions: capSuggestions(suggestions) };
}
