-- Decision #130: separable particle verbs by their base verb ("aufnehmen" under
-- "nehmen"), derived from verb_forms and the lab tables by
-- src/load/sourceTables.ts (particleVerbs), in a corpus load after both and by
-- scripts/load-particle-verbs.ts. Keyed by the lab verb without "sich ".
CREATE TABLE particle_verbs (
    verb      text PRIMARY KEY,   -- "aufnehmen"
    base      text NOT NULL,      -- "nehmen"
    particle  text NOT NULL,      -- "auf"
    frequency integer NOT NULL    -- lab pair frequency of verb and "sich " + verb; orders the list only
);
CREATE INDEX idx_particle_verbs_base ON particle_verbs (base);
