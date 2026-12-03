import { useState } from 'react';
import type { DeclensionCell, DeclensionTable, Segment } from '../lib/declension.ts';

function Segments({ segments }: { segments: Segment[] }) {
    return (
        <>
            {segments.map((s, i) =>
                s.marked ? (
                    <b key={i} className="ending">
                        {s.text}
                    </b>
                ) : (
                    <span key={i}>{s.text}</span>
                ),
            )}
        </>
    );
}

function Cell({ cell }: { cell: DeclensionCell }) {
    return (
        <td lang="de">
            <span>
                <Segments segments={cell.definite} />
            </span>{' '}
            <span>
                <Segments segments={cell.possessive} />
            </span>
        </td>
    );
}

// The Deklination section of a noun page: Decision #121, variant B (spec
// docs/superpowers/specs/2026-12-03-noun-declension-design.md).
export function DeclensionSection({ table }: { table: DeclensionTable }) {
    // Open by default only for the n-Deklination; the learner's own toggling is not overridden after that.
    const [initiallyOpen] = useState(table.nDeklination);
    const hasPlural = table.rows.some((r) => r.plural !== null);
    return (
        <details className="declension" open={initiallyOpen || undefined}>
            <summary>
                Deklination
                {table.nDeklination && <span className="d-label">n-Deklination</span>}
            </summary>
            <table className="mt-3">
                <thead>
                    <tr>
                        <td />
                        <th scope="col">Singular</th>
                        {hasPlural && <th scope="col">Plural</th>}
                    </tr>
                </thead>
                <tbody>
                    {table.rows.map((r) => (
                        <tr key={r.caseName}>
                            <th scope="row">{r.caseName}</th>
                            <Cell cell={r.singular} />
                            {hasPlural && (r.plural ? <Cell cell={r.plural} /> : <td />)}
                        </tr>
                    ))}
                </tbody>
                {hasPlural && table.alsoPlural && (
                    <tfoot>
                        <tr>
                            <td />
                            <td />
                            <td>
                                auch: <i lang="de">{table.alsoPlural}</i>
                            </td>
                        </tr>
                    </tfoot>
                )}
            </table>
            <p className="d-note">
                Wie <i>mein</i>: kein, dein, sein, ihr, unser, euer (<i>eure, eurem</i>); <i>ein</i> nur im Singular.
            </p>
        </details>
    );
}
