-- The case forms of a noun (nominative, accusative, dative, genitive; singular
-- and plural) from the German Wiktionary (CC BY-SA 4.0), checked against
-- noun_forms. Decision #121 (spec: docs/superpowers/specs/2026-12-03-noun-declension-design.md).
-- Loaded from noun_declensions.tsv (tools/noun-forms) by
-- scripts/load-noun-declensions.ts. About 6.3k rows; the plural cells are NULL
-- together for a singular-only noun.
CREATE TABLE noun_declensions (
    noun   text PRIMARY KEY,   -- lemma, like noun_forms.noun
    nom_sg text NOT NULL, akk_sg text NOT NULL,
    dat_sg text NOT NULL, gen_sg text NOT NULL,
    nom_pl text, akk_pl text, dat_pl text, gen_pl text,
    CHECK ((nom_pl IS NULL) = (akk_pl IS NULL)
       AND (nom_pl IS NULL) = (dat_pl IS NULL)
       AND (nom_pl IS NULL) = (gen_pl IS NULL))
);
