-- Decision #106: the prepositions a noun or adjective takes ("Angst vor" +
-- Dativ, "stolz auf" + Akkusativ), the kept lines of the hand-reviewed
-- database/reviews/word_prepositions.tsv, loaded by
-- scripts/load-word-prepositions.ts. Verbs stay in verb_prepositions (#99).
-- Keyed by lemma text like noun_compounds, no foreign keys. Under 1,000 rows.
-- grammatical_case is NULL when the corpus does not settle it.
CREATE TABLE word_prepositions (
    word_class text NOT NULL CHECK (word_class IN ('noun', 'adjective')),
    head text NOT NULL,
    rank smallint NOT NULL,
    preposition text NOT NULL,
    grammatical_case text CHECK (grammatical_case IN ('Akkusativ', 'Dativ')),
    PRIMARY KEY (word_class, head, rank)
);
