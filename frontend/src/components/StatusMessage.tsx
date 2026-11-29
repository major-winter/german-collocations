import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// B4 of docs/ui-review-2026-11-27-search-and-cohesion.md: one look for the
// word page's loading, error, empty and thin-page states, left-aligned like
// the content they stand in for. Decision #103 (Plakat) sets them in
// Instrument Serif; the semantics (role, h1) are unchanged.

type Variant = 'loading' | 'error' | 'empty' | 'thin';

interface StatusMessageProps {
    variant: Variant;
    title?: ReactNode;
    titleId?: string;
    children?: ReactNode;
    action?: ReactNode;
    role?: 'status' | 'alert';
    className?: string;
}

const BOX: Record<Variant, string> = {
    // "Wird geladen …" at the headword's place.
    loading: 'pad mx-auto mt-8 max-w-[1100px] font-serif text-[26px] italic leading-tight text-muted-foreground',
    error: 'pad mx-auto mt-8 max-w-[1100px] space-y-4',
    // No results at all: a statement under the headword's rule.
    empty: 'pad mx-auto mt-6 max-w-[1100px] font-serif text-[26px] leading-tight text-foreground [&>div]:max-w-[22em]',
    // A short page (#79): the same sentence style, smaller and muted, above a hairline.
    thin: 'pad mx-auto mt-[18px] max-w-[1100px] border-t border-rule pt-[18px] font-serif text-[20px] leading-snug text-muted-foreground [&>div]:max-w-[30em]',
};

export function StatusMessage({ variant, title, titleId, children, action, role, className }: StatusMessageProps) {
    return (
        <div role={role} className={cn(BOX[variant], className)}>
            {/* The page's h1 when a lookup has nothing else to show; Word moves focus here (Ankunft). */}
            {title && (
                <h1
                    id={titleId}
                    tabIndex={titleId ? -1 : undefined}
                    className="max-w-[18em] font-serif text-[30px] font-normal leading-[1.1] text-foreground break-words outline-none"
                >
                    {title}
                </h1>
            )}
            {children && <div>{children}</div>}
            {action}
        </div>
    );
}
