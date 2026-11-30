import { useState } from 'react';
import { chipParts, noBreakBeforeEllipsis } from '@/lib/chipParts.ts';
import { chipWeights } from '@/lib/chipWeight.ts';
import { FEST_ROW, OTHER_ROW, festSplit } from '@/lib/festeWendung.ts';
import { chipWithoutSich, sichSplit, sichSublabels } from '@/lib/sichSplit.ts';
import { highlightCollocates, HIGHLIGHT } from '@/lib/highlight.tsx';
import { headingId, verbNounGroupId } from '@/lib/jumpGroups.ts';
import { groupPairs, headingParts, initialOpen, openAfterClick } from '@/lib/verbNounGroups.ts';
import { TAP_HINT } from '@/lib/partnerChips.ts';
import { phraseCaseLabel } from '@/lib/phraseCase.ts';
import { PartnerChips } from './PartnerChips.tsx';
import { ReadingPanel } from './ReadingPanel.tsx';
import { SpokenLine } from './SpokenLine.tsx';
import type { VerbNounPair, VerbNounPairs as VerbNounPairsData, VerbNounRelation } from '@collocations/types';

interface VerbNounPairsProps {
    data: VerbNounPairsData;
    /** Decision #103: one muted line under the first group's label saying that a word can be tapped. Word page only. */
    hint?: boolean;
}


// Decision #103: the open phrase is plain ink (the whole phrase is the collocation);
// only the words inside the example sentences are signal italic.
function OpenPair({ pair }: { pair: VerbNounPair }) {
    // Decision #108: the case of the phrase, after it; the spoken line stays the phrase.
    const kase = phraseCaseLabel(pair.phraseCase);
    return (
        <ReadingPanel>
            {pair.fest && <p className="chip-sublabel">feste Wendung</p>}
            <SpokenLine text={pair.phrase} className="type-reading-phrase" row>
                {pair.phrase}
                {kase && (
                    <>
                        {/* A real space, so copying or reading the line gives "treffen auf + Akk.", not "treffenauf". The margin only widens it. */}
                        {' '}
                        <span className="ml-2 whitespace-nowrap font-sans text-sm font-normal not-italic text-muted-foreground">
                            {kase.prefix}
                            {/* Screen readers get the full case name (a title is often not read); it is left out of a copy. */}
                            <abbr title={kase.title} aria-hidden="true">{kase.abbr}</abbr>
                            <span className="sr-only select-none">{kase.title}</span>
                        </span>
                    </>
                )}
            </SpokenLine>
            {pair.examples.map((example, exampleIndex) => (
                <SpokenLine key={exampleIndex} text={example.sentence} className="type-example">
                    {highlightCollocates(example.sentence, example.searchWord, example.collocateWord, HIGHLIGHT)}
                </SpokenLine>
            ))}
        </ReadingPanel>
    );
}

/**
 * Decision #60: the lab's verb-noun pairs as layout "C" - per group a
 * row of chips ranked by LL score; tapping a chip opens its phrase and
 * example sentences below the row, one open chip per group; tapping
 * the open chip again keeps it open.
 */
export function VerbNounPairs({ data, hint = false }: VerbNounPairsProps) {
    // Decision #93: on a verb page a group with reflexive and other chips is split in two rows.
    const sublabels = sichSublabels(data.lemma);
    const groups = groupPairs(data.pairs).map((group) => {
        if (data.side !== 'verb') return { ...group, firstReflexive: null, firstOther: null, marked: false };
        const { pairs, firstReflexive } = sichSplit(group.pairs);
        // Decision #105: Wendungen get their own row, unless the "sich" rows already split the group (then a mark on the chip).
        if (firstReflexive !== null) return { ...group, pairs, firstReflexive, firstOther: null, marked: pairs.some((pair) => pair.fest) };
        const split = festSplit(pairs);
        return { ...group, pairs: split.pairs, firstReflexive, firstOther: split.firstOther, marked: false };
    });
    const [openChip, setOpenChip] = useState(() => initialOpen(groups));

    if (groups.length === 0) return null;

    const headings = headingParts(data.side, data.lemma);

    function open(relation: VerbNounRelation, chipIndex: number) {
        setOpenChip((current) => openAfterClick(current, relation, chipIndex));
    }

    return (
        <div>
            {groups.map(({ relation, pairs, firstReflexive, firstOther, marked }, groupIndex) => {
                const openIndex = openChip[relation];
                // Decision #91: weights compare LL scores inside this group only.
                const weights = chipWeights(pairs.map((pair) => pair.score));
                return (
                    <section key={relation} id={verbNounGroupId(relation)} className="sect">
                        <h2 id={headingId(verbNounGroupId(relation))} tabIndex={-1} className="sect-label">
                            {headings[relation].map((part) => (
                                <span key={part.text}>{part.text}</span>
                            ))}
                            <span className="sect-count">{pairs.length}</span>
                        </h2>
                        {hint && groupIndex === 0 && <p className="sect-hint">{TAP_HINT}</p>}
                        <PartnerChips
                            chips={pairs.map((pair, chipIndex) => ({
                                key: pair.phrase,
                                weight: weights[chipIndex],
                                subgroup:
                                    firstOther !== null
                                        ? chipIndex < firstOther ? FEST_ROW : OTHER_ROW
                                        : firstReflexive === null ? undefined : chipIndex < firstReflexive ? sublabels.plain : sublabels.reflexive,
                                // Decision #103: the article is plain in a partner word (it was muted in a chip, #69).
                                label: chipParts(firstReflexive === null ? pair.chip : chipWithoutSich(pair.chip), pair.chipArticle).map((part, partIndex) => (
                                    <span key={partIndex}>{noBreakBeforeEllipsis(part.text)}</span>
                                )).concat(marked && pair.fest ? [<span key="fest" className="chip-mark"> Wendung</span>] : []),
                            }))}
                            openIndex={openIndex}
                            onOpen={(chipIndex) => open(relation, chipIndex)}
                        >
                            {openIndex !== null && pairs[openIndex] && (
                                <OpenPair pair={pairs[openIndex]} />
                            )}
                        </PartnerChips>
                    </section>
                );
            })}
        </div>
    );
}
