import { useState } from 'react';
import { highlightCollocates, HIGHLIGHT } from '@/lib/highlight.tsx';
import { phraseCaseLabel } from '@/lib/phraseCase.ts';
import { headingId, type GroupChip, type PartnerGroup as PartnerGroupData } from '@/lib/wordPage.ts';
import { PartnerChips } from './PartnerChips.tsx';
import { ReadingPanel } from './ReadingPanel.tsx';
import { SpokenLine } from './SpokenLine.tsx';
import type { AdverbVerbPair, CollocationEntry, CollocationExample, VerbNounPair } from '@collocations/types';

/** Decision #103 (Plakat): plain words do not look tappable the way pills did, so the first group says it once. */
const TAP_HINT = 'Tippen Sie ein Wort an, um Beispielsätze zu sehen.';

function Examples({ examples }: { examples: CollocationExample[] }) {
    return examples.map((example, i) => (
        <SpokenLine key={i} text={example.sentence} className="type-example">
            {highlightCollocates(example.sentence, example.searchWord, example.collocateWord, HIGHLIGHT)}
        </SpokenLine>
    ));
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
            <Examples examples={pair.examples} />
        </ReadingPanel>
    );
}

// Decision #126: the adverb's phrase, spoken, and its sentences.
function OpenAdverb({ pair }: { pair: AdverbVerbPair }) {
    return (
        <ReadingPanel>
            <SpokenLine text={pair.phrase} className="type-reading-phrase" row>
                {pair.phrase}
            </SpokenLine>
            <Examples examples={pair.examples} />
        </ReadingPanel>
    );
}

function OpenEntry({ word, entry }: { word: string; entry: CollocationEntry }) {
    if (entry.examples.length === 0) {
        // No example sentence: the bare pair, so the chip still opens to something.
        return (
            <ReadingPanel>
                <SpokenLine text={`${word} ${entry.word}`} className="type-reading-phrase" row>
                    {word} {entry.word}
                </SpokenLine>
                <p className="text-sm text-muted-foreground mb-3">Noch keine Beispielsätze.</p>
            </ReadingPanel>
        );
    }
    return (
        <ReadingPanel>
            <Examples examples={entry.examples} />
        </ReadingPanel>
    );
}

// Decision #103: the article is plain in a partner word (it was muted in a chip, #69).
const parts = (text: string | string[]) =>
    typeof text === 'string' ? text : text.map((part, i) => <span key={i}>{part}</span>);

function chipLabel({ label, mark }: GroupChip) {
    return (
        <>
            {parts(label)}
            {mark && <span className="chip-mark">{mark}</span>}
        </>
    );
}

/**
 * Decisions #60, #83: one group of partners as a cloud of words, best first;
 * tapping a word opens its sentences below the row, one open word per group,
 * and tapping the open word keeps it open. Which groups there are and what is
 * in them: lib/wordPage.ts.
 */
export function PartnerGroup({
    word,
    group,
    startsOpen,
    hint = false,
}: {
    word: string;
    group: PartnerGroupData;
    /** Its first word is open when the group appears. */
    startsOpen: boolean;
    hint?: boolean;
}) {
    const [openIndex, setOpenIndex] = useState<number | null>(startsOpen ? 0 : null);
    const open = openIndex === null ? undefined : group.chips[openIndex]?.opens;
    return (
        <section id={group.id} className="sect">
            <h2 id={headingId(group.id)} tabIndex={-1} className="sect-label">
                {parts(group.heading)}
                <span className="sect-count">{group.count}</span>
            </h2>
            {hint && <p className="sect-hint">{TAP_HINT}</p>}
            <PartnerChips
                chips={group.chips.map((chip) => ({ key: chip.key, weight: chip.weight, subgroup: chip.subgroup, label: chipLabel(chip) }))}
                openIndex={openIndex}
                onOpen={setOpenIndex}
            >
                {open?.kind === 'pair' && <OpenPair pair={open.pair} />}
                {open?.kind === 'entry' && <OpenEntry word={word} entry={open.entry} />}
                {open?.kind === 'adverb' && <OpenAdverb pair={open.pair} />}
            </PartnerChips>
        </section>
    );
}
