import { Link } from 'react-router';
import { headingId, type ParticleVerbsGroup } from '@/lib/wordPage.ts';
import { compoundsSplit, moreCompoundsLabel } from '@/lib/compounds.ts';
import { linksBase } from '@/lib/particleVerbs.ts';
import { EndingLinks } from './CompoundsSection.tsx';

/**
 * Decision #130: the separable verbs built on the page's base verb, as links
 * to their own pages, laid out like the compounds (#104): not partners, the
 * frequency only orders them. On a particle verb's page the hint links the base.
 */
export function ParticleVerbsSection({ group }: { group: ParticleVerbsGroup }) {
    const { id, heading, count, base, verbs } = group;
    const items = verbs.map((verb) => ({ lemma: verb.verb }));
    const { shown, rest } = compoundsSplit(items);
    return (
        <section id={id} className="sect">
            <h2 id={headingId(id)} tabIndex={-1} className="sect-label">
                {heading}
                <span className="sect-count">{count}</span>
            </h2>
            <p className="sect-hint">
                Partikel +{' '}
                {linksBase(group) ? (
                    <Link to={`/wort/${encodeURIComponent(base)}`} lang="de" className="underline underline-offset-4">
                        <i>{base}</i>
                    </Link>
                ) : (
                    <i lang="de">{base}</i>
                )}
                . Im Hauptsatz steht die Partikel am Ende.
            </p>
            <EndingLinks items={shown} headword={base} />
            {rest.length > 0 && (
                <details>
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-muted-foreground underline underline-offset-4 marker:content-none [&::-webkit-details-marker]:hidden">
                        {moreCompoundsLabel(rest.length)}
                    </summary>
                    <EndingLinks items={rest} headword={base} />
                </details>
            )}
        </section>
    );
}
