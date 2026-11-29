import type { ReactNode } from 'react';
import { Link, matchPath, useLocation, useSearchParams } from 'react-router';
import { searchFieldValue } from '@/lib/collocationCheck.ts';
import { SearchBox } from './SearchBox';

interface LayoutProps {
    children: ReactNode;
}

function Wordmark() {
    return (
        // A plain name, not a heading: the page's h1 is its own title (Ankunft).
        <Link to="/" className="flex min-h-11 shrink-0 items-center text-[13px] font-extrabold uppercase tracking-[0.14em] text-foreground">
            Wortnetz
        </Link>
    );
}

export function Layout({ children }: LayoutProps) {
    const location = useLocation();

    const match = matchPath("/wort/:word", location.pathname);
    const currentWord = match?.params.word ?? "";
    // #77: the one field shows the check on a word page, so the learner corrects it in place.
    const [searchParams] = useSearchParams();
    const fieldValue = searchFieldValue(currentWord, match ? searchParams.get("pruefen") : null);

    return (
        <div className="min-h-screen flex flex-col">
            <header className="sticky top-0 z-40 border-b border-rule bg-background">
                <div className="mx-auto flex w-full max-w-[1100px] items-start gap-4 px-[18px] py-2">
                    <Wordmark />
                    <div className="flex-1">
                        <SearchBox initialValue={fieldValue} />
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-[1100px] flex-1">
                {children}
            </main>

            <footer className="mx-auto w-full max-w-[1100px] space-y-1 px-[18px] py-6">
                <p className="text-xs text-muted-foreground">
                    Daten: Leipzig Corpora Collection · sortiert nach Kollokationsstärke
                </p>
                <p className="text-xs text-muted-foreground">
                    <Link to="/impressum" className="inline-block py-3.5 px-1.5 hover:underline">Impressum</Link>
                    {' · '}
                    <Link to="/datenschutz" className="inline-block py-3.5 px-1.5 hover:underline">Datenschutz</Link>
                </p>
            </footer>
        </div>
    );
}
