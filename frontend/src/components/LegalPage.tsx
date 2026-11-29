import { useEffect, type ReactNode } from 'react';
import { OPERATOR } from '@/lib/impressum.ts';

// Shared frame for /impressum and /datenschutz (#72).

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
    useEffect(() => {
        document.title = `${title} · Wortnetz`;
    }, [title]);

    return (
        <article className="pad mx-auto max-w-[1100px] py-8 space-y-5 text-sm leading-relaxed [&>*]:max-w-[40rem] [&_h3]:font-serif [&_h3]:text-[22px] [&_h3]:font-normal [&_h3]:mt-6 [&_h3]:mb-1.5 [&_a]:underline">
            <h1 className="font-serif text-[44px] font-normal leading-none">{title}</h1>
            {OPERATOR.placeholder && (
                <p className="rounded-md border border-dashed px-3 py-2 text-muted-foreground">
                    Entwicklungsansicht: Die Angaben in eckigen Klammern werden beim Produktions-Build aus
                    der Server-Konfiguration eingesetzt.
                </p>
            )}
            {children}
        </article>
    );
}

export function OperatorAddress() {
    return (
        <address className="not-italic">
            {OPERATOR.name}
            {OPERATOR.addressLines.map((line) => (
                <span key={line}>
                    <br />
                    {line}
                </span>
            ))}
            <br />
            E-Mail: <a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>
        </address>
    );
}
