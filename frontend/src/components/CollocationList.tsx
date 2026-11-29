import { useState } from 'react';
import { PartnerChips } from './PartnerChips.tsx';
import { ReadingPanel } from './ReadingPanel.tsx';
import { SpokenLine } from './SpokenLine.tsx';
import { chipWeights } from '@/lib/chipWeight.ts';
import { initialOpenGroups, openGroupChip, TAP_HINT } from '@/lib/partnerChips.ts';
import { StatusMessage } from './StatusMessage.tsx';
import { highlightCollocates, HIGHLIGHT } from '@/lib/highlight.tsx';
import { headingId, sectionGroupId } from '@/lib/jumpGroups.ts';
import { WORD_CLASS_ORDER, wordClassStyle } from '@/lib/wordClass.ts';
import type { CollocationEntry, CollocationSection } from '@collocations/types';

interface CollocationListProps {
    word: string;
    entries: CollocationEntry[];
    // False when another part of the page (VerbNounPairs) has results.
    showEmptyMessage: boolean;
    // #83: open the first group's first chip, when no verb pair is open above.
    openFirst: boolean;
    /** Decision #103: the tap hint goes under the first group of the page; false when the verb pairs above carry it. */
    showHint?: boolean;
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
            {entry.examples.map((example, i) => (
                <SpokenLine key={i} text={example.sentence} className="type-example">
                    {highlightCollocates(example.sentence, example.searchWord, example.collocateWord, HIGHLIGHT)}
                </SpokenLine>
            ))}
        </ReadingPanel>
    );
}

function groupBySection(entries: CollocationEntry[]): Map<CollocationSection, CollocationEntry[]> {
    const groups = new Map<CollocationSection, CollocationEntry[]>();
    for (const entry of entries) {
        const group = groups.get(entry.section);
        if (group) {
            group.push(entry);
        } else {
            groups.set(entry.section, [entry]);
        }
    }
    return groups;
}

export function CollocationList({ word, entries, showEmptyMessage, openFirst, showHint = false }: CollocationListProps) {
    const groups = groupBySection(entries);
    const sections = WORD_CLASS_ORDER.filter((section) => groups.has(section));
    const [openChip, setOpenChip] = useState(() => initialOpenGroups(sections, openFirst));

    return (
        <div>
            {entries.length === 0 ? (
                showEmptyMessage && (
                    <StatusMessage variant="empty">
                        Zu <i>{word}</i> haben wir in unseren Texten noch keine Verbindungen gefunden.
                    </StatusMessage>
                )
            ) : (
                <>
                    {sections.map((section, sectionIndex) => {
                        const group = groups.get(section)!;
                        const openIndex = openChip[section] ?? null;
                        // Decision #91: compared inside this section only. Decision #103: an adjective's
                        // significance is 0..0.1 (one full bar, nine empty), so adjectives use cooccurrence.
                        const weights = chipWeights(group.map((entry) => (section === 'adjective' ? entry.cooccurrence : entry.significance)));
                        return (
                            <section key={section} id={sectionGroupId(section)} className="sect">
                                <h2 id={headingId(sectionGroupId(section))} tabIndex={-1} className="sect-label">
                                    {wordClassStyle(section).label}
                                    <span className="sect-count">{group.length}</span>
                                </h2>
                                {showHint && sectionIndex === 0 && <p className="sect-hint">{TAP_HINT}</p>}
                                <PartnerChips
                                    chips={group.map((entry, i) => ({ key: `${entry.word}-${i}`, label: entry.word, weight: weights[i] }))}
                                    openIndex={openIndex}
                                    onOpen={(chipIndex) => setOpenChip((current) => openGroupChip(current, section, chipIndex))}
                                >
                                    {openIndex !== null && group[openIndex] && (
                                        <OpenEntry word={word} entry={group[openIndex]} />
                                    )}
                                </PartnerChips>
                            </section>
                        );
                    })}
                </>
            )}
        </div>
    );
}
