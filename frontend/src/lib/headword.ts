import type { CSSProperties } from 'react';

// Decision #103 (Plakat): the headword's font size follows its length, in
// index.css (.headword): about .38 em per letter, so a long compound shrinks
// to fit one line down to 36 px, then hyphenates. This is the one input.

/** Letters in the headword (code points, so ä, ö, ü, ß count once); at least 1. */
export function headwordLength(word: string): number {
    return Math.max(1, [...word].length);
}

/** Inline style for the h1: sets --len for `.headword`. */
export function headwordStyle(word: string): CSSProperties {
    return { '--len': headwordLength(word) } as CSSProperties;
}
