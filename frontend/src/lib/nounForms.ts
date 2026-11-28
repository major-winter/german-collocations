import type { AdjectiveForms, NounForms } from '@collocations/types';

// Decision #101: the forms line under a noun or adjective headword.
// "des Wortes · die Worte / Wörter", "besser · am besten".

export const ADJECTIVE_FORMS_LABEL = 'Steigerung:';

/**
 * The noun's genitive and plural in grammar-book order, or null when there is
 * nothing to say. The genitive article follows from the lab's article (der and
 * das give "des"); a feminine noun has no genitive row. A plural the corpus did
 * not vouch for is left out, "kein Plural" only where Wiktionary lists none.
 */
export function nounFormsLine(article: string | null | undefined, forms: NounForms | null | undefined): string | null {
    if (!forms) return null;
    const parts: string[] = [];
    if (forms.genitiv && (article === 'der' || article === 'das')) parts.push(`des ${forms.genitiv}`);
    if (forms.plural) parts.push(`die ${forms.plural}`);
    else if (forms.keinPlural) parts.push('kein Plural');
    return parts.length > 0 ? parts.join(' · ') : null;
}

export function adjectiveFormsLine(forms: AdjectiveForms | null | undefined): string | null {
    return forms ? `${forms.komparativ} · ${forms.superlativ}` : null;
}
