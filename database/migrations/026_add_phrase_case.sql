-- Decision #108: the case a lab pair's phrase shows, "auf die Frage antworten:
-- Akkusativ", decided offline from the phrase's written forms and written by
-- `colloc export` as the tenth column of lab_verb_pairs.tsv. A column and not
-- a table: it describes the stored phrase and means nothing without it. Shown
-- beside the open phrase; nothing ranks, filters or checks by it. Nullable, no
-- default: an older export loads NULL and its pairs show no mark. No table rewrite.
ALTER TABLE lab_verb_pairs
    ADD COLUMN phrase_case text CHECK (phrase_case IN ('Akkusativ', 'Dativ'));
