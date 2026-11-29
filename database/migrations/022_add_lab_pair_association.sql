-- Decision #102: how bound a lab pair is, beside LL (which only says that
-- it is associated). pmi = log2(pair_freq / expected), noun_share =
-- pair_freq / the noun's uses; both from the lab's marginals, written by
-- `colloc export` and read by scripts/load-lab-verb-pairs.ts. The lookup
-- hides obj and nsubj pairs below its thresholds. Nullable, no default: an
-- older export loads NULL and its pairs stay visible. No table rewrite.
ALTER TABLE lab_verb_pairs
    ADD COLUMN pmi        real,
    ADD COLUMN noun_share real;
