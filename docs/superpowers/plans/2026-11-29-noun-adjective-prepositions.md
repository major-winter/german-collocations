# Noun and Adjective Prepositions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show "Mit Präposition: vor + Dat." on noun and adjective pages.

**Architecture:** `collocation-lab` counts attached prepositional phrases from its CoNLL-U files. On the laptop a rule here turns the counts into candidates, a committed review file says keep or drop, and only kept lines load into `word_prepositions`. The backend reads that table by key into the existing `rektion` field, which the frontend already renders.

**Tech Stack:** Python 3.12 + pytest (lab); Node 24 type stripping, `node:test`, Postgres 18 (app).

**Spec:** `docs/superpowers/specs/2026-11-29-noun-adjective-prepositions-design.md` (approved)

## Global Constraints

- The lab database is read and written by nothing here.
- Case is counted only on phrases with a visible article (`det`, `det:poss`, or a fused preposition).
- No unreviewed line reaches a page; at most two prepositions per head.
- Bar: >= 85 % right prepositions and >= 95 % right cases, or it does not ship.
- Verb Rektion (`governedPrepositions`, `verb_prepositions`) does not change.
- Every service goes in `compose.yml` AND `compose.prod.yml`. Always `--build`.
- `import type` for types. Commit messages imperative, ending with the session's `Co-Authored-By` line.
- No merge, push or deploy unless the user asks.

## Review Focus

1. *Einfluß* and *Einfluss* both occur: their counts add up in one row, not two rows with the same key (Task 1).
2. One spelling is a noun and an adjective: each page shows only its own class's lines (Tasks 5, 6).
3. The review file is saved with CRLF or a trailing blank line: it parses the same (Task 3).
4. A verdict typo (`kep`): the load fails naming the line, rather than skipping it (Task 3).
5. The export is run with missing or empty counts: it fails and leaves the review file untouched (Task 3).

## Files

| File | Responsibility |
|---|---|
| lab `src/colloc/government.py`, `tests/test_government.py` | counts and their TSV |
| lab `src/colloc/cli.py`, `README.md` | `export-government` |
| `database/src/wordPrepositions.ts` + test | the candidate rule |
| `database/src/wordPrepositionsReview.ts` + test | parse, merge and check the review file |
| `database/scripts/export-word-prepositions.ts`, `load-word-prepositions.ts` | thin I/O |
| `database/reviews/word_prepositions.tsv` | the verdicts |
| `database/migrations/024_add_word_prepositions.sql` | table |
| backend port, adapter, service, `types/src/index.ts`, `Word.tsx` | wiring and comments |

---

### Task 1: Lab counts

Repo `~/Projekte/collocation-lab`, branch `backend-feature-export-government` from `main`.

**Files:** Create `src/colloc/government.py`, `tests/test_government.py`. Modify `src/colloc/cli.py`, `README.md`.

**Interfaces:**
- Consumes: `read_conllu(path)`, `is_boilerplate(text)`, `BOILERPLATE_GENRES`, `GENRES`.
- Produces: `export_government(sources: list[tuple[str, Path]], out_dir: Path, *, min_count: int = 20) -> int` (rows written; a source is `(genre, path)`), and `head_prepositions.tsv` with columns `word_class head prep count acc dat head_uses head_pps prep_pps class_pps`.

- [ ] **Step 1: Write failing tests.** A helper writes a CoNLL-U sentence to `tmp_path`; `rows(tmp_path)` reads the TSV to a dict keyed by `(class, head, prep)`. Run with `min_count=1`. Tests and assertions:
  - `test_counts_article_case`: "die Angst vor dem Hund" (Hund `Case=Dat`) gives `count 1, acc 0, dat 1, head_uses 1, head_pps 1, prep_pps 1, class_pps 1`.
  - `test_bare_noun_gives_no_case`: "Angst vor Hunden" (`Case=Dat`) gives `count 1, acc 0, dat 0`.
  - `test_fused_preposition_counts_as_article`: "Beitrag zum Erfolg" (MWT line) gives `dat 1`.
  - `test_possessive_counts_as_article`: "Angst vor seinem Hund" (`det:poss`) gives `dat 1`.
  - `test_phrase_before_noun_is_skipped`, with the phrase attached to the noun: no row. The same order on an ADJ head ("auf ihn stolz", PRON) gives `("adjective", "stolz", "auf")`.
  - `test_web_boilerplate_is_skipped`: a sentence with "Cookie" gives no row as `web` and one as `news`.
  - `test_old_spelling_merges`: three sentences, lemma *Einfluß* written *Einfluss* twice and lemma *Einfluss* once, all + auf: one row `Einfluss`, `count 3, head_uses 3`. Lemma *Straße* written *Straße* stays.
  - `test_cutoff_keeps_marginals`: with `min_count=2`, a dropped preposition's attachments still count in `head_pps` and `class_pps`.
- [ ] **Step 2:** Run `.venv/bin/pytest tests/test_government.py`. Expected: import error.
- [ ] **Step 3: Implement.** Stream once, with `Counter`s keyed on raw lemmas; count written forms for lemmas with ß. Apply `ss` to a lemma when forms with *ss* and no *ß* outnumber forms with *ß* (the `MODERNIZE_SPELLING_SQL` rule, over all sources together), re-key, sum the marginals, then cut off. Write via `.tmp` and rename, sorted.
- [ ] **Step 4: CLI.** `export-government --out DIR genre:path...`, dispatched before `connect()` like `parse`, so it needs no database. An unknown genre is an argparse error. Add both tests to `test_government.py` via `main([...])`.
- [ ] **Step 5:** Run `.venv/bin/pytest`. Expected: all pass.
- [ ] **Step 6:** Document the command in `README.md` and commit: `Export preposition counts of nouns and adjectives`.
- [ ] **Step 7: Real run.**
  `.venv/bin/colloc export-government --out ../german-collocations/data news:data/news_2025_1M.conllu wiki:data/wiki_2021_1M.conllu web:data/web_2021_1M.conllu`
  Expected: about 10,100 noun and 1,630 adjective rows, *Angst vor* about 830. If it is off by more than 5 %, stop and explain it.

### Task 2: Candidate rule

This repo, branch `backend-feature-word-prepositions` from `main`. The spec and this plan are the first commit.

**Files:** Create `database/src/wordPrepositions.ts`, `database/src/wordPrepositions.test.ts`.

**Interfaces:**
- Produces:

```ts
export type WordClass = 'noun' | 'adjective';
export interface HeadPrepositionRow {
  wordClass: WordClass; head: string; preposition: string; count: number;
  acc: number; dat: number; headUses: number; headPps: number; prepPps: number; classPps: number;
}
export interface LemmaInfo { pos: string; frequency: number }
export interface Candidate {
  wordClass: WordClass; head: string; preposition: string;
  case: 'Akkusativ' | 'Dativ' | null; count: number;
}
export function parseHeadPrepositionLine(line: string): HeadPrepositionRow | null;
export function candidates(rows: HeadPrepositionRow[], lemmas: Map<string, LemmaInfo>): Candidate[];
```

- [ ] **Step 1: Write failing tests.** A `row(overrides)` helper defaults to a noun with `count 100, headUses 1000, headPps 200, prepPps 1000, classPps 100000` (use 10 %, share 50 %, lift 50). Assertions:
  - fixed case: `für` is Akkusativ, `zu` Dativ, whatever `acc`/`dat` say.
  - two-way `auf`: `acc 80, dat 20` gives Akkusativ; `79/21` null; `2/0` null; `3/0` Akkusativ.
  - each first-line edge passes at, and fails just under, count 20, use 5 %, share 15 %, lift 3 (exactly 3.0 passes).
  - second line: use 3 %, share 10 %, lift 5 pass next to one first line; without a first line none; with two first lines no third.
  - two lines are sorted by count, at most two, ties by preposition.
  - never: `wegen`, `bei`, `seit`, `ohne`, `durch`, `neben`, `außer`, unknown `per`; `in` with Dativ or null; `in` with Akkusativ is kept.
  - nouns: `von` and `aus` never; `Landesamt für` never, `Grund für` kept. Adjectives: `von` kept.
  - heads: unknown lemma, frequency 19, or a noun with pos VERB give none; an adjective with ADJ or ADV is kept; adjective `10-jährig` gives none.
  - `parseHeadPrepositionLine`: a valid line; nulls for 9 fields, a bad class, an empty head, a negative or non-integer count.
- [ ] **Step 2:** Run `node --test database/src/wordPrepositions.test.ts`. Expected: module not found.
- [ ] **Step 3: Implement.** Copy the genitive, fixed-case and two-way sets from `backend/src/domain/governedPrepositions.ts` with a comment naming the source (the packages share no code). Sort the output by class, head (`localeCompare('de')`), then count descending.
- [ ] **Step 4:** Run again. Expected: pass. Commit: `Add the candidate rule for noun and adjective prepositions`.

### Task 3: Review file and export

**Files:** Create `database/src/wordPrepositionsReview.ts` + `.test.ts`, `database/scripts/export-word-prepositions.ts`, `database/reviews/word_prepositions.tsv` (generated). Modify both compose files.

**Interfaces:**
- Consumes: `Candidate`, `candidates`, `parseHeadPrepositionLine`.
- Produces:

```ts
export type Verdict = 'keep' | 'drop' | '?';
export interface ReviewLine extends Candidate { verdict: Verdict }
export function parseReview(text: string): ReviewLine[];      // throws, naming the line number
export function formatReview(lines: ReviewLine[]): string;    // trailing newline
export function mergeReview(old: ReviewLine[], found: Candidate[]):
  { lines: ReviewLine[]; added: ReviewLine[]; recased: ReviewLine[]; removed: ReviewLine[] };
export interface WordPrepositionRow {
  wordClass: WordClass; head: string; rank: number; preposition: string; case: Candidate['case'];
}
export function loadableRows(lines: ReviewLine[]): WordPrepositionRow[]; // throws on '?', or when none is kept
```

Columns: `verdict word_class head prep case count`, an empty case for null, no header.

- [ ] **Step 1: Write failing tests.**
  - `formatReview(parseReview(text)) === text`; CRLF and a trailing blank line parse to the same lines.
  - `kep`, a wrong column count, a bad class, case `Genitiv`, and a duplicate (class, head, prep) each throw with the line number.
  - merge: new is `?` and in `added`; `keep` and `drop` survive a changed count; a changed case goes to `?` and into `recased`; a vanished one is gone and in `removed`.
  - `loadableRows`: a `?` throws with the number of unreviewed lines; nothing kept throws; ranks 1, 2 follow count and skip dropped lines; the same spelling as noun and adjective ranks separately.
- [ ] **Step 2:** Run and see it fail. **Step 3:** Implement. **Step 4:** Run and see it pass.
- [ ] **Step 5: Export script**, after `export-noun-compounds.ts`: read `data/head_prepositions.tsv`, and lemma, dominant pos and frequency >= 20 from the database. Throw before writing when there are no rows or over 1 % are malformed. Write `REVIEWS_DIR ?? '/reviews'` + `/word_prepositions.tsv` via a temporary file and rename. Print counts of added, recased, removed, and rows whose head is no app lemma.
- [ ] **Step 6: Compose**, both files: `export-word-prepositions`, shaped like `export-noun-compounds`, volumes `./data:/data:ro` and `./database/reviews:/reviews`, profile `manual`.
- [ ] **Step 7: Failure check.** Run the export with `head_prepositions.tsv` emptied in a copy of `data/`. Expected: non-zero exit, review file unchanged.
- [ ] **Step 8: Real run.** `docker-compose --profile manual run --rm --build export-word-prepositions`. Expected: about 1,120 noun and 111 adjective lines, all `?`.
- [ ] **Step 9:** `npm test && npm run typecheck`. Commit: `Export preposition candidates to a review file`.

### Task 4: Review and gate

**Files:** Modify `database/reviews/word_prepositions.tsv`.

- [ ] **Step 1:** Read every line and set `keep` or `drop` by the standard in spec section 2. When in doubt, drop. Look at corpus sentences for any case that surprises.
- [ ] **Step 2:** Check no `?` is left: `grep -c '^?' database/reviews/word_prepositions.tsv` prints 0.
- [ ] **Step 3:** Check the spec's acceptance words are kept, with the right case: *Angst vor, Interesse an, Einfluss auf, Antwort auf, Kritik an, Entscheidung über, Anspruch auf, Bedarf an, Suche nach, Teilnahme an, Erinnerung an, Frage nach, stolz auf, abhängig von, zufrieden mit, zuständig für, dankbar für*. A missing one is reported, not added by hand.
- [ ] **Step 4:** Commit: `Review the preposition candidates`.
- [ ] **Step 5: GATE. Give the user** 80 noun and 20 adjective kept lines drawn at random, with the seed and the command. **Stop and wait.** Go on only at >= 85 % right prepositions and >= 95 % right cases by the user's reading. Otherwise report and end here: nothing is in the schema.

### Task 5: Table and loader

**Files:** Create `database/migrations/024_add_word_prepositions.sql`, `database/scripts/load-word-prepositions.ts`. Modify both compose files.

**Interfaces:**
- Consumes: `parseReview`, `loadableRows`.
- Produces: the table as in spec section 3 (SQL copied verbatim), primary key `(word_class, head, rank)`.

- [ ] **Step 1:** Write the migration, with a header comment (what, who writes it, why lemma text is the key). Apply: `docker-compose up -d --build`. `\d word_prepositions` shows both checks.
- [ ] **Step 2:** Write the loader in the shape of `load-noun-compounds.ts`: parse and check before `BEGIN`, then DELETE, batched inserts, COMMIT, `VACUUM ANALYZE`. The file is the image's `/app/database/reviews/word_prepositions.tsv` (override `REVIEWS_DIR`).
- [ ] **Step 3:** Compose, both files: `load-word-prepositions`, profile `manual`, no data volume. Run `grep -c word-prepositions compose.yml compose.prod.yml`: the counts match.
- [ ] **Step 4:** Run `docker-compose --profile manual run --rm --build load-word-prepositions`. Row count equals `grep -c '^keep'`.
- [ ] **Step 5: Rollback check.** With `REVIEWS_DIR` on a copy holding one `?`, it exits non-zero and the row count is unchanged.
- [ ] **Step 6:** Commit: `Add the word_prepositions table and its loader`.

### Task 6: Backend and page

**Files:** Modify `CollocationStore.ts` (port), `PgCollocationStore.ts`, `testDatabase.ts`, `LookupCollocationsService.ts`, both test files, `types/src/index.ts`, `frontend/src/routes/Word.tsx`.

**Interfaces:**
- Produces: `findWordPrepositions(wordClass: 'noun' | 'adjective', lemma: string): Promise<GovernedPreposition[]>` on the port, in rank order; seeder `wordPreposition(wordClass, head, rank, preposition, grammaticalCase)`.

- [ ] **Step 1: Failing service tests** (`fakeStore` gains a default returning `[]`):
  - a noun page returns the store's lines, asked `('noun', verbNounPairs.lemma)`;
  - a noun with a null lemma still returns them;
  - a page with no side asks `('adjective', lemma.text)`; with a null lemma it returns `[]` and does not ask;
  - a verb page never calls it, and returns what `findGovernedPrepositions` gives as before.
- [ ] **Step 2: Failing database tests:** noun *Angst* `[{vor, Dativ}]`; *stolz* tagged ADV `[{auf, Akkusativ}]`; two lines in rank order; a NULL case is `null`; an unknown lemma is `[]`; the same spelling as noun and adjective returns only the page's class.
- [ ] **Step 3:** Run `npm test` and `npm run test:db -w backend`. Expected: the new ones fail.
- [ ] **Step 4:** Implement: one `SELECT ... WHERE word_class = $1 AND head = $2 ORDER BY rank`. In the service the noun and adjective lookup joins the first `Promise.all`; the verb lookup stays in the second. Widen the #99 comments in the service, the types and `Word.tsx`. No markup changes.
- [ ] **Step 5:** Run `npm test`, `npm run test:db -w backend`, `npm run typecheck`, `npm run lint -w frontend`, `npm run build -w frontend`. Expected: all pass.
- [ ] **Step 6:** Commit: `Show the preposition line on noun and adjective pages`.

### Task 7: Acceptance and log

- [ ] **Step 1:** `docker-compose up -d --build`. Through `/api/collocations/<word>`, record `rektion` for the 20 headwords of acceptance 2 (before, from `main`, it is `[]` for all). *Haus, Jahr, schnell* stay `[]`.
- [ ] **Step 2:** The five verb regression headwords named in the #99 spec give the same `rektion` as on `main`.
- [ ] **Step 3:** `EXPLAIN (ANALYZE, BUFFERS)` on the new query: an index scan on the primary key.
- [ ] **Step 4:** Look at *Angst, Frage, stolz, warten* at 360 and 1280 px, light and dark. A two-line word wraps cleanly at 360.
- [ ] **Step 5:** Append decision #106 (problem, decision, why a review file, the gate's numbers, before/after table, limits; amends #99 and #68), its index line, the counter to #107, and a roadmap line `built`. Commit: `Log decision #106: noun and adjective prepositions`.
- [ ] **Step 6:** Report. Deploying is a separate request: migrate, build with `--profile manual`, load, rebuild backend and frontend.
