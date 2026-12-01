import { useEffect, useRef, useState } from 'react';
import { headingId, type WordPage } from '@/lib/wordPage.ts';

type JumpGroup = Pick<WordPage['groups'][number], 'id' | 'label' | 'count'>;

/**
 * Sprungleiste: one row of text items, one per group on the page, each with
 * its partner count. Decision #103 (Plakat): no pills, dots or tints; the
 * strip's job is navigation. Buttons, not hash links: the router owns the URL.
 * Hidden when the page has only one group.
 */
export function JumpStrip({ groups }: { groups: JumpGroup[] }) {
    const scroller = useRef<HTMLUListElement>(null);
    // The fade at the right edge only shows while more items wait off screen.
    const [moreRight, setMoreRight] = useState(false);

    useEffect(() => {
        const el = scroller.current;
        if (!el) return;
        const update = () => setMoreRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
        update();
        el.addEventListener('scroll', update, { passive: true });
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => {
            el.removeEventListener('scroll', update);
            observer.disconnect();
        };
    }, [groups]);

    if (groups.length < 2) return null;

    function jump(group: JumpGroup) {
        const card = document.getElementById(group.id);
        if (!card) return;
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        card.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
        // The heading takes focus, so a screen reader reads where it landed
        // and the next Tab enters the group's chips.
        document.getElementById(headingId(group.id))?.focus({ preventScroll: true });
    }

    return (
        <nav aria-label="Springen zu" className="mx-auto max-w-[1100px] border-b border-rule">
            <ul
                ref={scroller}
                className="jump-strip m-0 flex list-none overflow-x-auto py-0 pl-1.5 pr-[18px]"
                data-more-right={moreRight || undefined}
            >
                {groups.map((group) => (
                    <li key={group.id} className="shrink-0">
                        <button
                            type="button"
                            onClick={() => jump(group)}
                            className="jump-item"
                        >
                            {group.label}
                            <span className="jump-item-count">{group.count}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
