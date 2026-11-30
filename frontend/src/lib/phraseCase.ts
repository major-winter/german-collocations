import type { PhraseCase } from '@collocations/types';

// Decision #108: the case of an open phrase, written like the Rektion line
// (#99): "auf + Akk.", with the full case name as the abbreviation's title.

export interface PhraseCaseLabel {
    /** "auf + " before the abbreviation, or "". */
    prefix: string;
    abbr: 'Akk.' | 'Dat.';
    title: 'Akkusativ' | 'Dativ';
}

export function phraseCaseLabel(phraseCase: PhraseCase | null | undefined): PhraseCaseLabel | null {
    if (!phraseCase) return null;
    return {
        prefix: phraseCase.preposition ? `${phraseCase.preposition} + ` : '',
        abbr: phraseCase.case === 'Akkusativ' ? 'Akk.' : 'Dat.',
        title: phraseCase.case,
    };
}
