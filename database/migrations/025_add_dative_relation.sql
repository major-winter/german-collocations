-- Decision #107: 'dat', a verb's dative object ("der Frage nachgehen"), is a
-- fourth relation of lab_verb_pairs. It is the same kind of row from the same
-- export, ranked within its own relation, so it gets no table of its own.
-- prep is '' and phrase_noun is the written dative ("der Frage").
ALTER TABLE lab_verb_pairs
    DROP CONSTRAINT lab_verb_pairs_relation_check,
    ADD CONSTRAINT lab_verb_pairs_relation_check CHECK (relation IN ('obj', 'dat', 'obl', 'nsubj'));
