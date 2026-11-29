import { Link } from 'react-router';
import type { NounCompound } from '@collocations/types';
import { COMPOUNDS_GROUP_ID, headingId } from '@/lib/jumpGroups.ts';
import { COMPOUNDS_LABEL, compoundParts, compoundsSplit, moreCompoundsLabel } from '@/lib/compounds.ts';
import { HIGHLIGHT } from '@/lib/highlight.tsx';

function CompoundLinks({ items, headword }: { items: NounCompound[]; headword: string }) {
    return (
        <ul lang="de" className="cloud-links cloud-links-compounds m-0 flex list-none flex-wrap p-0 font-serif">
            {items.map((item) => {
                const { prefix, head } = compoundParts(item.lemma, headword);
                return (
                    <li key={item.lemma} className="max-w-full">
                        <Link to={`/wort/${encodeURIComponent(item.lemma)}`}>
                            <span>
                                {prefix}
                                {head && <i className={HIGHLIGHT}>{head}</i>}
                            </span>
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}

/**
 * Decision #104: the nouns that end in the headword, as links to their own
 * pages. Not partners: no weights, no chips that open examples. The frequency
 * only orders the list and is not shown. The first twelve show; the rest sit
 * in a real <details>, which a screen reader finds too.
 */
export function CompoundsSection({ headword, compounds }: { headword: string; compounds: NounCompound[] }) {
    const { shown, rest } = compoundsSplit(compounds);
    return (
        <section id={COMPOUNDS_GROUP_ID} className="sect">
            <h2 id={headingId(COMPOUNDS_GROUP_ID)} tabIndex={-1} className="sect-label">
                {COMPOUNDS_LABEL}
                <span className="sect-count">{compounds.length}</span>
            </h2>
            <p className="sect-hint">
                Wörter, die auf <i>-{headword.toLowerCase()}</i> enden.
            </p>
            <CompoundLinks items={shown} headword={headword} />
            {rest.length > 0 && (
                <details>
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-muted-foreground underline underline-offset-4 marker:content-none [&::-webkit-details-marker]:hidden">
                        {moreCompoundsLabel(rest.length)}
                    </summary>
                    <CompoundLinks items={rest} headword={headword} />
                </details>
            )}
        </section>
    );
}
