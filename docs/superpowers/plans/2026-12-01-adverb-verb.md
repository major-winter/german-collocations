# Adverb + Verb Implementation Plan

**Goal:** an "Adverbien" group on verb pages, from a reviewed list (*strikt ablehnen*).
**Spec:** `docs/superpowers/specs/2026-12-01-adverb-verb-design.md`; "Decisions of the user" overrides its text.
**Branches:** `backend-feature-adverb-verb` here (from `docs-feature-adverb-verb`) and in collocation-lab (from main).
**Decision number:** #111, written in phase 2 (#110 is taken by `backend-bug-crash-recovery`).

Phase 1 ends at the user's review gate. Phase 2 starts only after the user has
marked the gate file, and only if >= 190 of 200 are right.

## Constraints

- A verdict is a reader's judgement on one line with its sentence. No rule fills one. Unsure means drop.
- No adverb-side code, no suppression of "Adjektive" / "Sonstige": not approved. Duplicates only.
- The lab's CoNLL-U files are only read. No app table is written in phase 1; measuring uses temp tables.

## Phase 1

### Task 1: candidates (lab)

**Files:** create `src/colloc/adverbs.py`, `tests/test_adverbs.py`; modify `src/colloc/cli.py`, `tests/test_cli.py`.

```python
MIN_COUNT, MIN_LL, MIN_PMI, PER_VERB = 5, 15, 2.5, 10
def written_adverb(adverb, forms, total) -> str   # näher (>= 70 % of uses), am besten, else the lemma
def phrase_of(verb, adverb, participles, total) -> str   # fest überzeugt at >= 90 % bare participle
def is_wanted(adverb, classes) -> bool            # closed adverb list, connector drop list
def count_pairs(sources) -> Counts                # pass 1: pairs, forms, participles, classes, word forms
def candidates_of(counts) -> list[Candidate]      # rule R, both marginals from the same scan
def collect_examples(sources, candidates, common) # pass 2, colloc.examples.score_sentence
def reading_queue(candidates, verdicts) -> list[Candidate]   # top ten undropped per verb, "sich" merged
def merge_review(old, queue) -> list[Line]        # earlier verdicts kept unless the phrase changed
def export_adverb_verbs(sources, out_dir, review) -> Result
```

`colloc export-adverb-verbs --out DIR --review FILE genre:path ...` writes
`adverb_verb_candidates.tsv` (verb, adverb, phrase, ll, pair_freq),
`adverb_verb_candidate_examples.tsv` (verb, adverb, rank, sentence, adverb_surface,
verb_surface) and merges the review file (verdict `keep`/`drop`/`?`, then the candidate columns, in LL order).
A pair without a clean sentence is not a candidate.

- [ ] Failing tests, each seen red: split particle, reflexive, participle adverb (*dringend*), comparative under and over 70 %, superlative, PROAV dropped, closed adverb list, connector dropped, auxiliaries out, participle phrase at 90 % and not below, perfect is no bare participle, marginals from the same scan (before the cut-offs), web boilerplate, LL and PMI cut, best sentences with surfaces, no-sentence pair gone, queue merges "sich", a drop frees a slot, earlier verdict kept, changed phrase is `?`, malformed review line raises, CLI.
- [ ] Implement, all lab tests green, run over the 3M sentences, compare the counts with the spec (6,790 / 8,717).

### Task 2: review (this repo)

- [ ] `database/reviews/adverb_verbs.tsv`: read in LL order, batch by batch, one explicit verdict per line; a batch with a missing or doubled id is refused.
- [ ] Rerun the export so drops free slots; read the new lines; repeat until no line is `?`.
- [ ] Commit along the way; unread lines stay `?`.

### Task 3: the adverb-side query

- [ ] Temp tables on the dev database, `EXPLAIN (ANALYZE, BUFFERS)` for *stark*. Report only.

### Task 4: gate file

- [x] Only when no line is `?`: 200 kept lines, seed 110, `docs/superpowers/specs/2026-12-01-adverb-verb-gate.tsv` with an empty mark column for the user.

## Phase 2 (after the gate; planned in detail then)

Migration 027, loader, port and API, page group and pill, acceptance 2 to 4, decision #111.

## Phase 2 (planned 2026-12-04)

The user chose (2026-12-04): build phase 2 on this branch now; nothing is merged
or deployed until the gate sheet is marked and >= 190 of 200 are right.
Decision number: **#126** (#111 was taken meanwhile). Migration: **029** (027 and
028 were taken). Scope follows "Decisions of the user": verb side only, "Adjektive"
and "Sonstige" stay and lose only the duplicates.

**Data.** `data/adverb_verb_examples.tsv` = the lab's
`adverb_verb_candidate_examples.tsv` (verb, adverb, rank, sentence, adverb_surface,
verb_surface), copied from the 2026-12-03 export that leaves out the rejected
sentences. The pairs come from the kept lines of `database/reviews/adverb_verbs.tsv`
(in the image). A kept pair with no sentence in the file is left out and counted
(one today: *schnell reifen*); examples of a pair that is not kept are filtered.

### Task 5: tables and loader
- `database/migrations/029_add_adverb_verbs.sql`: `adverb_verbs(verb, adverb, phrase, score real, pair_freq int)`, PK (verb, adverb), index on adverb; `adverb_verb_examples(verb, adverb, rank smallint, sentence, adverb_surface, verb_surface)`, PK (verb, adverb, rank).
- `database/src/adverbVerbsReview.ts`: `parseAdverbReview(text)` (6 columns, verdict keep/drop/?, numeric score and count; throws on a malformed or repeated verb+adverb line), `keptPairs(lines)` (throws on any `?` or no kept line).
- `sourceTables.ts`: `adverbVerbs` source; `scripts/load-adverb-verbs.ts`; a `CORPUS_STEPS` entry; `load-adverb-verbs` service (profile manual) in **both** compose files.
- Tests: parser (malformed, repeat, `?`, none kept); dbtest: load fills both tables, a kept pair without a sentence is left out, a dropped pair's sentences are filtered.

### Task 6: API
- Types: `AdverbVerbPair { adverb; phrase; reflexive; score; frequency; examples: CollocationExample[] }`; `CollocationResponse.adverbVerbs?: { lemma: string; pairs: AdverbVerbPair[] } | null` (null off verb pages and when none).
- Port `findAdverbVerbs(verb)`: rows for `verb` and `sich verb`, best 10 by score, examples by rank. `searchWord` = verb surface, `collocateWord` = adverb surface.
- Domain `withoutAdverbDuplicates(collocations, adverbs)`: drops "adjective"/"other" entries whose word is a shown adverb (case-insensitive). Nothing else on the page changes.
- Tests: unit for the dedupe; dbtest for *treffen* (merges *sich treffen*, top 10, examples ranked), a noun page has null.

### Task 7: page group
- `wordPage.ts`: group `group-adverb`, label "Adverbien", heading "Adverb + {lemma}", after the verb-noun groups and before the word-class groups; chip = adverb, "sich" rows as #93 when both kinds exist; weight from score inside the group. Opens a panel with the phrase (spoken) and the sentences.
- Tests in `wordPage.test.ts`: order, label, heading, sich rows, weights.

### Task 8: acceptance
- 20-verb before/after through the local API (spec list), verb-noun groups / Rektion / forms / check answers identical before and after.
- Screenshots 360 and 1280 px, light and dark: *ablehnen, vermissen, treffen*.
- Decision #126 with index; roadmap status `built`.
