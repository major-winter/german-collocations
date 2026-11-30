# Dative Objects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show dative objects (*der Frage nachgehen*) as their own group, take them out of the accusative group, and let the check accept them.

**Architecture:** In `collocation-lab` a rule proposes dative verbs and a committed file decides. The extractor gives kept verbs the relation `dat`, and the parses are reloaded, rescored and exported. The app stores `dat` as a fourth relation and gains one group and one fallback step in the check.

**Tech Stack:** Python 3.12 + pytest + Postgres 18 (lab); Node 24 type stripping, `node:test`, Postgres 18, React (app).

**Spec:** `docs/superpowers/specs/2026-11-29-dative-objects-design.md` (approved)

## Global Constraints

- Never file a genitive as a dative; never show an accusative form in a dative phrase; never compare a `dat` score with an `obj` score.
- For a verb that is not kept, no pair's frequency changes.
- Bar: >= 95 % of 100 sampled pairs are a dative governed by that verb, or it does not ship.
- The lab database is not written before Task 3's dump is verified.
- Always `--build`. `import type` for types. Commit messages imperative, ending with the session's `Co-Authored-By` line.
- `docs/open-items.md` is the user's and is never committed.
- No merge, push or deploy unless the user asks. Two user gates: after Task 1 (verbs) and Task 4 (sample).

## Review Focus

1. A noun with a preposition under a kept verb (*bei der Arbeit helfen*): it stays `obl` (Task 2).
2. *sich widmen* is kept but *widmen* is not: each follows its own verdict (Task 2).
3. `dative_verbs.tsv` is missing, empty or has a `?`: the load fails before it deletes any row (Task 2).
4. A phrase is both an object and a dative pair: the object verdict wins, so no check that is usual today changes its answer (Task 6).
5. A noun has dative pairs only: *usual* when one matches, otherwise `noData` as today, never a crash (Task 6).

## Files

| File | Responsibility |
|---|---|
| lab `src/colloc/dative.py`, `tests/test_dative.py` | counts, candidate rule, review file |
| lab `reviews/dative_verbs.tsv` | the verdicts |
| lab `src/colloc/extract.py`, `load.py`, `schema.sql`, `scorers.py`, `cli.py` + tests | the relation |
| lab `src/colloc/export.py` + test | dative phrase, no pair without one |
| `database/migrations/025_add_dative_relation.sql`, `database/src/labVerbPairsTsv.ts` + test | storage |
| `types/src/index.ts`, backend `verbNounPhrases.ts`, `collocations.ts`, `PgCollocationStore.ts` + tests | page |
| backend `collocationCheck.ts`, `CheckCollocationService.ts`, check port and adapter + tests | check |
| frontend `verbNounGroups.ts`, `jumpGroups.ts`, `collocationCheck.ts`, `Word.tsx` + tests | group |

---

### Task 1: Dative verb list

Repo `~/Projekte/collocation-lab`, branch `backend-feature-dative-objects` from **33bc4b7** (`backend-feature-export-government`).

**Interfaces, produced in `dative.py`:**
- `@dataclass(frozen=True) DativeVerb(verdict: str, verb: str, visible: int, dative: int, accusative: int, blank: int, other_object: int)`; TSV columns in that order.
- `is_candidate(verb: DativeVerb) -> bool`
- `count_verbs(sources: list[tuple[str, Path]]) -> list[DativeVerb]` (verdict `?`)
- `parse_review(text: str) -> list[DativeVerb]`, `format_review(verbs) -> str`
- `merge_review(old, found) -> tuple[list[DativeVerb], list[str]]` (merged by verb, vanished verbs' names)
- `kept_verbs(path: Path = DATIVE_VERBS_FILE) -> frozenset[str]`; `DATIVE_VERBS_FILE = reviews/dative_verbs.tsv` at the repo root.

- [ ] **Step 1: Failing tests.**
  - `is_candidate`: `visible` 20 yes, 19 no; dative/(dative+accusative) 90/100 yes, 89/100 no; `other_object` 10 of 100 yes, 11 of 100 no.
  - `count_verbs` on a small CoNLL-U: "dem Plan zustimmen" counts visible 1, dative 1; a bare dative counts dative 1, visible 0; `obl:arg` Dat counts; `obl` Dat does not; a noun with a `case` ADP does not; "sich widmen" is counted apart from "widmen"; a split particle is joined ("geht ... nach" is *nachgehen*); a web boilerplate sentence is skipped; a second object in the clause sets `other_object`.
  - `parse_review`: CRLF and a trailing blank line parse the same; `kep`, five fields, a non-number and a repeated verb raise `ValueError` naming the line.
  - `merge_review`: a new candidate gets `?`; a verdict survives and the counts are refreshed; a vanished verb stays and is returned.
  - `kept_verbs`: only `keep`; a missing file, an empty file, no kept verb, or any `?` raises.
- [ ] **Step 2:** `.venv/bin/pytest tests/test_dative.py -q`. Expected: FAIL, no module `colloc.dative`.
- [ ] **Step 3: Implement.** Verb normalisation must not be restated: move extract's particle + reflexive lemma code into `verb_lemma(verb: Word, verb_deps: list[Word]) -> tuple[str, bool]` (lemma with "sich ", particle flag) in `extract.py` and use it in both places.
- [ ] **Step 4:** whole suite green. `test_extract.py` is unchanged, which shows the move kept behaviour.
- [ ] **Step 5: CLI** `export-dative-verbs --out FILE genre:path...`: no database; merges into FILE, prints new and vanished verbs, writes via `.tmp` and rename; refuses, leaving the file alone, when no candidate is found. Test in `test_cli.py`. README line.
- [ ] **Step 6:** run it on the three corpora (under 2 minutes). Expected: about 129 candidates. Commit "Propose dative verbs for review".
- [ ] **Step 7: Review.** Give every line a verdict by the spec's standard. In doubt, drop. Commit "Review the dative verbs".
- [ ] **Step 8: USER GATE.** Show the kept verbs. Anything the user rejects becomes `drop`. Stop until they answer.

### Task 2: The relation in extractor, schema and scorer

**Interfaces:** `extract(words: list[Word], dative_verbs: frozenset[str] = frozenset()) -> Iterator[Occurrence]`. `load_parse(conn, conllu_paths, genre, *, dative_verbs: frozenset[str])`. `RELATIONS = ("obj", "obl", "nsubj", "dat")`.

- [ ] **Step 1: Failing tests**, each once with the verb kept and once with it not kept (today's result):

| Noun under the verb | Kept | Not kept |
|---|---|---|
| `obj` Dat | `dat` | none |
| `obl:arg` Dat, no preposition | `dat` | none |
| `nsubj:pass` Dat | `dat` | `obj` |
| `obj` blank | `dat` | `obj` |
| `obj` Acc | none | `obj` |
| `nsubj:pass` Nom, patient subject | none | `obj` |
| `obl` Dat, no preposition | none | none |
| `obl`/`obl:arg` with preposition | `obl` | `obl` |
| `nsubj` | `nsubj` | `nsubj` |

  Plus: `sich widmen` kept, `widmen` not. `hints.py` calls `extract(words)` and is unchanged.
- [ ] **Step 2:** run, expect FAIL: unexpected argument.
- [ ] **Step 3:** implement as one branch before the existing ones, entered only for a kept lemma (with its "sich "); the existing branches are not edited.
- [ ] **Step 4: Schema.** Test: `apply_schema` on a schema whose `occurrences` CHECK lacks `dat` accepts a `dat` row afterwards, twice in a row. Implement in `schema.sql` as `ALTER TABLE occurrences DROP CONSTRAINT IF EXISTS occurrences_relation_check, ADD CONSTRAINT ... CHECK (...)`.
- [ ] **Step 5: CLI.** `load` reads `kept_verbs()` before it opens a transaction. Test: a review file with a `?` makes `load` fail and leaves the parse's occurrences.
- [ ] **Step 6:** whole suite green. Commit "Extract dative objects of reviewed verbs".

### Task 3: Export, dump, rebuild

- [ ] **Step 1: Failing tests in `test_export.py`.** A `dat` pair's `phrase_noun` is its most frequent form among occurrences with `noun_case = 'Dat'` and `det <> 'none'`, even when a bare form is more frequent. A `dat` pair without such a form is not exported, nor its examples, and the manifest counts agree. Other relations' phrases are unchanged.
- [ ] **Step 2:** FAIL, implement in `PHRASE_NOUNS_SQL` and `export_pairs`, green, commit "Export dative pairs with a dative phrase".
- [ ] **Step 3: Dump.** `docker exec collocation-lab-db-1 pg_dump -U colloc -Fc colloc > ~/Projekte/collocation-lab-backups/colloc-2026-11-29.dump`, then `pg_restore --list` on it. Expected: exit 0, with `occurrences`, `pairs`, `gold_pairs` and `labels` listed, and row counts recorded. Stop if not.
- [ ] **Step 4: Baseline.** `\copy` relation, verb, prep, noun, pair_freq of dataset 7's `pairs` to a TSV beside the dump. Keep `data/export-pmi-share` (105,625 pairs, what production has) untouched.
- [ ] **Step 5: Rebuild** with a script in `data/` modelled on `rebuild_clean.sh`: load the three parses, rebuild `news-wiki-web-3M` with `--replace`, score `ll` for the four relations and `logdice` for `obj`, examples, export to `data/export-dative`. Run in the background; about an hour. `news-1M` is rebuilt too, so its runs do not describe deleted occurrences.
- [ ] **Step 6: Guard.** Compare the new `pairs` with the baseline. Expected: zero differences in relation, key or pair_freq for verbs not kept. Any difference: **stop and report**, do not explain it away. One known candidate cause is `modernize_spelling`, which counts the added rows.
- [ ] **Step 7:** list gold pairs and labels whose verb is kept, for the decision.

### Task 4: Sample gate

- [ ] **Step 1:** 100 random `dat` pairs (seed 107) from `data/export-dative`, each with its rank-1 example. Mark each: is this noun a dative governed by this verb in this sentence?
- [ ] **Step 2: USER GATE.** Show the 100 and the count. Below 95: stop; the app has no change yet.

### Task 5: App storage and page

Repo `german-collocations`, branch `backend-feature-dative-objects`.

**Interfaces:** `VerbNounRelation = 'obj' | 'dat' | 'obl' | 'nsubj'`. `RELATIONS` in `labVerbPairsTsv.ts` gains `'dat'`. `testDatabase.ts` seeders accept it.

- [ ] **Step 1: Failing tests.** Parser: a `dat` line parses, `gen` does not. `chipOf("verb", "dat", "nachgehen", "der Frage", "Frage", "die")` is `"der Frage"`; with `sich widmen` it is `"sich der Frage"`; on a noun page it is the verb. `phraseOf("dat", "nachgehen", "der Frage", "Frage")` is `"der Frage nachgehen"`. `toVerbNounPairs`: a verb-page `dat` pair has `chipArticle: null`. dbtest: a `dat` row is accepted by the constraint and an unknown relation refused; a `dat` pair with PMI 1 and noun_share 0.01 is returned, the same `obj` pair is not.
- [ ] **Step 2:** run, FAIL for those reasons.
- [ ] **Step 3: Implement.** Migration `025_add_dative_relation.sql` (`DROP CONSTRAINT lab_verb_pairs_relation_check`, `ADD CONSTRAINT` the same name with `dat`). In the page query the exemption is `r.relation IN ('obl', 'dat')`.
- [ ] **Step 4:** green, typecheck. Back up the current `data/lab_*` files beside themselves, copy `data/export-dative/*` to `data/`, then `docker-compose up -d --build` and the `load-lab-verb-pairs` service. Expected: the manifest's counts. Commit "Store and serve dative pairs".

### Task 6: The check

**Interfaces:** `findDativePairs(noun: string): Promise<CheckPair[]>` on `CollocationCheckStore` (`subjectScore` and `verbObjectShare` are null). `checkPhraseOf(pair, relation: 'obj' | 'dat' = 'obj')`. The verb member of `CollocationCheck` has `relation: 'obj' | 'dat'`.

- [ ] **Step 1: Failing service tests** (fake store): object usual (dative store never asked); dative usual gives `relation: 'dat'`, `matched.phrase` "der Versuchung widerstehen" and no suggestions; neither usual returns exactly today's object result; both usual returns the object one; a noun with dative pairs only, matching (usual) and not (`noData`); "sich der Frage widmen" matches *sich widmen*; the adjective branch still runs only when the verb check is not usual. dbtest: `findDativePairs` is best-first and returns only `dat`.
- [ ] **Step 2:** FAIL. **Step 3:** implement: a second `judge` only when the first is not `usual`, kept only when it is, with `suggestions: []`. Both lookups use the same `#pairsOf` candidates. `noun` in the answer is the one whose pairs matched. **Step 4:** green. `CountingUseCases.test.ts` gains: a `dat` check counts as `check`. Commit "Accept dative objects in the check".

### Task 7: The group on the page

- [ ] **Step 1: Failing tests.** `RELATION_ORDER` is `obj, dat, obl, nsubj`; headings "Frage im Dativ + Verb" and "Substantiv im Dativ + helfen"; jump label "im Dativ"; `initialOpen` on a page with `dat` and `obl` only opens `dat` 0; `checkHintExample` prefers `obj`, then `dat`, then `obl`.
- [ ] **Step 2:** FAIL, implement; the hint condition in `Word.tsx` accepts `dat`. `npm test`, typecheck, lint, build green. Commit "Show the dative group on word pages".

### Task 8: Acceptance and decision #107

- [ ] **Step 1:** before/after top 10 for the 20 headwords of acceptance 4, from `data/export-pmi-share` and the running API. Every change in a headword without dative pairs is explained. *geben* and *stellen* have no dative group.
- [ ] **Step 2:** the four checks of acceptance 5 are usual; the #70 check tables give the same verdicts; list the `obj` pairs that cross the #102 cut.
- [ ] **Step 3:** `EXPLAIN (ANALYZE, BUFFERS)` of the page and check queries for *Mensch* and *helfen*: the same plans as on main.
- [ ] **Step 4:** look at `/wort/Frage` and `/wort/helfen` at 360 and 1280 px, light and dark, after the pages have loaded.
- [ ] **Step 5:** all checks: `npm test`, `npm run test:db -w backend`, typecheck, lint, build; the lab suite.
- [ ] **Step 6:** decision #107 at the end of `docs/decisions.md` (amends #60, #70 and #102; the table exception; gates and their numbers; the 20 that left; labels moved; before/after; limits; deploy order: migrate, rebuild backend and frontend, then load), index, counter #108, roadmap `built`. Commit "Log decision #107: dative objects".
