-- Decision #126 (spec docs/superpowers/specs/2026-12-01-adverb-verb-design.md):
-- adverb + verb pairs ("strikt ablehnen"), the kept lines of the hand-reviewed
-- database/reviews/adverb_verbs.tsv, with up to three sentences each from
-- collocation-lab's export. Loaded by scripts/load-adverb-verbs.ts. Keyed by
-- lemma text like lab_verb_pairs, no foreign keys. About 6,200 pairs and
-- 18,000 sentences (5.5 MB measured in temp tables).
CREATE TABLE adverb_verbs (
    verb text NOT NULL,       -- the lab verb lemma, "sich treffen" for a reflexive one
    adverb text NOT NULL,     -- as written ("näher")
    phrase text NOT NULL,     -- "sich regelmäßig treffen", "fest überzeugt"
    score real NOT NULL,      -- LL
    pair_freq integer NOT NULL,
    PRIMARY KEY (verb, adverb)
);
CREATE INDEX idx_adverb_verbs_adverb ON adverb_verbs (adverb);

CREATE TABLE adverb_verb_examples (
    verb text NOT NULL,
    adverb text NOT NULL,
    rank smallint NOT NULL,
    sentence text NOT NULL,
    adverb_surface text NOT NULL,
    verb_surface text NOT NULL,
    PRIMARY KEY (verb, adverb, rank)
);
