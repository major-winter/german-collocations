-- Decision #104: the compounds that end in a noun ("Koalitionsvertrag" under
-- "Vertrag"), derived offline from the corpus lemmas by
-- scripts/export-noun-compounds.ts and loaded from noun_compounds.tsv by
-- scripts/load-noun-compounds.ts. Keyed by lemma text like noun_forms and
-- lab_noun_genders, no foreign keys into the 570k-row lemmas. About 6k rows.
CREATE TABLE noun_compounds (
    head      text    NOT NULL,   -- lemma: "Vertrag"
    compound  text    NOT NULL,   -- lemma: "Mietvertrag"
    frequency integer NOT NULL,   -- corpus count of the compound lemma
    PRIMARY KEY (head, compound)
);
CREATE INDEX noun_compounds_head_freq ON noun_compounds (head, frequency DESC);
