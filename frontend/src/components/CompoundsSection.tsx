import { Link } from 'react-router';
import { headingId, type CompoundsGroup } from '@/lib/wordPage.ts';
import { compoundParts, compoundsSplit, moreCompoundsLabel } from '@/lib/compounds.ts';
import { HIGHLIGHT } from '@/lib/highlight.tsx';

/** Words that end in the headword, as links; the headword part in the highlight. Also the particle verbs (#130). */
export function EndingLinks({ items, headword }: { items: { lemma: string }[]; headword: string }) {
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
export function CompoundsSection({ group }: { group: CompoundsGroup }) {
    const { id, heading, count, headword, compounds } = group;
    const { shown, rest } = compoundsSplit(compounds);
    return (
        <section id={id} className="sect">
            <h2 id={headingId(id)} tabIndex={-1} className="sect-label">
                {heading}
                <span className="sect-count">{count}</span>
            </h2>
            <p className="sect-hint">
                Wörter, die auf <i>-{headword.toLowerCase()}</i> enden.
            </p>
            <EndingLinks items={shown} headword={headword} />
            {rest.length > 0 && (
                <details>
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-muted-foreground underline underline-offset-4 marker:content-none [&::-webkit-details-marker]:hidden">
                        {moreCompoundsLabel(rest.length)}
                    </summary>
                    <EndingLinks items={rest} headword={headword} />
                </details>
            )}
        </section>
    );
}
