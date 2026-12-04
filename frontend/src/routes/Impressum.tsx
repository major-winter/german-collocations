import { LegalPage, OperatorAddress } from '@/components/LegalPage.tsx';
import { OPERATOR } from '@/lib/impressum.ts';

// Impressum (§5 DDG), decision #72. The details are build-time variables.

export function Impressum() {
    return (
        <LegalPage title="Impressum">
            <section>
                <h3>Angaben gemäß § 5 DDG</h3>
                <OperatorAddress />
            </section>
            <section>
                <h3>Verantwortlich für den Inhalt</h3>
                <p>{OPERATOR.name}, Anschrift wie oben.</p>
            </section>
            <section>
                <h3>Daten</h3>
                <p>
                    Die Beispielsätze und Häufigkeiten stammen aus der Leipzig Corpora Collection (Universität
                    Leipzig). Die Verbindungen werden automatisch ermittelt und können Fehler enthalten.
                </p>
                <p>
                    Die Verbformen, Pluralformen, Genitivformen, Deklinationsformen und Steigerungsformen (Präsens, Präteritum, Partizip II,
                    Hilfsverb, Plural, Genitiv, Kasusformen, Komparativ, Superlativ) stammen aus dem{' '}
                    <a href="https://de.wiktionary.org/">Wiktionary</a> (deutschsprachige Ausgabe, über die
                    Extraktion von <a href="https://kaikki.org/">kaikki.org</a>) und stehen unter der Lizenz{' '}
                    <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.de">
                        Creative Commons Namensnennung – Weitergabe unter gleichen Bedingungen 4.0
                    </a>
                    . Die Verbformen, Pluralformen, Genitivformen, Deklinationsformen und Steigerungsformen wurden ausgewählt und neu angeordnet, nicht inhaltlich verändert.
                </p>
            </section>
        </LegalPage>
    );
}
