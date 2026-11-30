import { useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { nextChipAnnouncement } from '@/lib/chipAnnouncement.ts';
import { gewichtSteps } from '@/lib/chipWeight.ts';
import { panelNeedsScroll } from '@/lib/panelScroll.ts';

// Decisions #60, #83, #103: a cloud of partner words (sized by Gewicht), one of them open. Used by the
// verb pairs and by every other partner group, so all partners share one shape.

export interface Chip {
    key: string;
    label: ReactNode;
    /** 0..1 share of the group's strongest chip (lib/chipWeight.ts); omitted: smallest size. Each row turns its chips' weights into sizes with gewichtSteps. */
    weight?: number;
    /** Decision #93: the sublabel of the labelled row this chip sits in; chips of one row must be adjacent. */
    subgroup?: string;
}

interface PartnerChipsProps {
    chips: Chip[];
    openIndex: number | null;
    onOpen: (chipIndex: number) => void;
    /** What the open chip shows below the row. */
    children?: ReactNode;
}

export function PartnerChips({ chips, openIndex, onOpen, children }: PartnerChipsProps) {
    const panel = useRef<HTMLDivElement>(null);
    const panelId = useId();
    // Said by a screen reader when a tap opens a chip: the chip only reads "pressed",
    // while its sentences appear below the row. Empty until the learner taps.
    const [announcement, setAnnouncement] = useState('');

    // Decision #90: the panel sits after the whole row, so on a phone it can
    // open a screen below the tap. Bring it in, with no animation when the
    // learner asked for none. Runs after the click's state has rendered.
    function open(chipIndex: number, chipText: string | null) {
        onOpen(chipIndex);
        setAnnouncement((previous) => nextChipAnnouncement(previous, chipText));
        requestAnimationFrame(() => {
            const el = panel.current;
            if (!el || !panelNeedsScroll(el.getBoundingClientRect().top, window.innerHeight)) return;
            const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
        });
    }

    // Decision #93: chips with a `subgroup` label are shown as labelled rows, a
    // new row wherever the label changes. The open panel follows the row that
    // holds the open chip. Without labels: one plain row.
    const rows: { label?: string; items: { chip: Chip; index: number }[] }[] = [];
    chips.forEach((chip, index) => {
        const last = rows.at(-1);
        if (last && last.label === chip.subgroup) last.items.push({ chip, index });
        else rows.push({ label: chip.subgroup, items: [{ chip, index }] });
    });

    const panelNode = openIndex !== null && (
        <div ref={panel} id={panelId} className="scroll-mt-20">
            {children}
        </div>
    );

    return (
        <>
            <p role="status" className="sr-only">{announcement}</p>
            {rows.map((row) => {
                // Decision #103: Gewicht is size, stretched per row (a row is one cloud); sizes do not compare across rows.
                const steps = gewichtSteps(row.items.map(({ chip }) => chip.weight ?? 0));
                return (
                    <div key={row.label ?? 'chips'} role={row.label ? 'group' : undefined} aria-label={row.label} className={row.label ? 'chip-subgroup' : undefined}>
                        {row.label && (
                            <p aria-hidden="true" className="chip-sublabel">
                                {row.label}
                            </p>
                        )}
                        <div className="cloud" lang="de">
                            {row.items.map(({ chip, index: chipIndex }, i) => (
                                <button
                                    key={chip.key}
                                    type="button"
                                    aria-pressed={openIndex === chipIndex}
                                    aria-controls={openIndex === chipIndex ? panelId : undefined}
                                    onClick={(e) => open(chipIndex, e.currentTarget.textContent)}
                                    style={{ '--g': steps[i] } as CSSProperties}
                                >
                                    {/* One inline wrapper: as direct flex items the parts would lose their spaces ("dieEntscheidung"). */}
                                    <span>{chip.label}</span>
                                </button>
                            ))}
                        </div>
                        {openIndex !== null && row.items.some((item) => item.index === openIndex) && panelNode}
                    </div>
                );
            })}
        </>
    );
}
