import { useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { panelNeedsScroll } from '@/lib/panelScroll.ts';

// Decisions #60, #83: a row of partner chips, one of them open. Used by the
// verb pairs and by every other partner group, so all partners share one shape.

export interface Chip {
    key: string;
    label: ReactNode;
    /** 0..1 share of the group's strongest chip (lib/chipWeight.ts); omitted: no bar; a lone chip has nothing to be compared with, so none is drawn. */
    weight?: number;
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

    // Decision #90: the panel sits after the whole row, so on a phone it can
    // open a screen below the tap. Bring it in, with no animation when the
    // learner asked for none. Runs after the click's state has rendered.
    function open(chipIndex: number) {
        onOpen(chipIndex);
        requestAnimationFrame(() => {
            const el = panel.current;
            if (!el || !panelNeedsScroll(el.getBoundingClientRect().top, window.innerHeight)) return;
            const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
        });
    }

    return (
        <>
            <div className="flex flex-wrap gap-2 md:gap-1.5 mb-1.5">
                {chips.map((chip, chipIndex) => (
                    <button
                        key={chip.key}
                        type="button"
                        aria-pressed={openIndex === chipIndex}
                        onClick={() => open(chipIndex)}
                        className={cn(
                            'group/chip relative overflow-hidden inline-flex bg-background min-h-11 md:min-h-8 items-center rounded-full border px-4 md:px-3 py-1 text-sm transition-colors hover:bg-accent/50',
                            // --pos-c is set by a word-class card (index.css); outside one the open chip stays foreground ink.
                            openIndex === chipIndex && 'border-[color:var(--pos-c,var(--foreground))] bg-[var(--pos-c,var(--foreground))] text-background hover:bg-[var(--pos-c,var(--foreground))]',
                        )}
                    >
                        {/* One inline wrapper: as direct flex items the parts would lose their spaces ("dieEntscheidung"). */}
                        <span>{chip.label}</span>
                        {chip.weight !== undefined && chips.length > 1 && (
                            <span aria-hidden="true" className="chip-weight" style={{ width: `${Math.round(chip.weight * 100)}%` }} />
                        )}
                    </button>
                ))}
            </div>
            {openIndex !== null && (
                <div ref={panel} className="scroll-mt-20">
                    {children}
                </div>
            )}
        </>
    );
}
