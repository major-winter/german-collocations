-- Decision #113: which corpus package a database was built from, and the
-- sha256 of every file that went in. A corpus load (src/load/corpusLoad.ts)
-- writes its one row last. Empty in a database that was built before it.
CREATE TABLE corpus_loads (
  package   text        NOT NULL,
  files     jsonb       NOT NULL,
  loaded_at timestamptz NOT NULL DEFAULT now()
);
