-- Decision #101: noun and adjective forms from the German Wiktionary
-- (CC BY-SA 4.0), chosen by corpus count, loaded from noun_forms.tsv and
-- adjective_forms.tsv by scripts/load-noun-forms.ts and
-- scripts/load-adjective-forms.ts. Keyed by lemma text. About 6.1k and 0.7k rows.
CREATE TABLE noun_forms (
    noun        text PRIMARY KEY,   -- lemma, like lab_noun_genders.noun
    genitiv     text,               -- "Raumes"; NULL for feminine
    plural      text,               -- "Worte / Wörter"; NULL = none or unproven
    kein_plural boolean NOT NULL DEFAULT false  -- Wiktionary lists none
);

CREATE TABLE adjective_forms (
    adjective  text PRIMARY KEY,
    komparativ text NOT NULL,       -- "besser"
    superlativ text NOT NULL        -- "am besten"
);
