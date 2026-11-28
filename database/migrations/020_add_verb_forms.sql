-- Decision #94: labelled verb forms (er trifft, er traf, hat getroffen) from
-- the German Wiktionary (CC BY-SA 4.0), loaded from verb_forms.tsv by
-- scripts/load-verb-forms.ts. Keyed by the lab's verb lemma without
-- "sich ". About 14k rows, under 2 MB.
CREATE TABLE verb_forms (
    verb        text PRIMARY KEY,
    praesens    text NOT NULL,   -- er/sie/es: "trifft", "fängt an"
    praeteritum text NOT NULL,   -- "traf", "fing an"
    partizip    text NOT NULL,   -- "getroffen", "angefangen"
    hilfsverb   text NOT NULL CHECK (hilfsverb IN ('haben', 'sein', 'beide'))
);
