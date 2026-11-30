# Case on Phrases Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An open partner shows the case of its phrase: *auf + Akk.*, *Dat.*, *Akk.*

**Architecture:** collocation-lab decides each exported pair's case from written forms and writes it as a tenth column. The app stores it in a nullable column and shows it beside the open phrase. Nothing that ranks, filters or checks reads it.

**Tech Stack:** Python 3.12 + psycopg + pytest (lab); Node type stripping, `node:test`, Postgres 18, React (app).

**Spec:** `docs/superpowers/specs/2026-11-30-phrase-case-design.md`

## Global Constraints

- At least 95 % of shown cases right, **per class**. A class below that ships without marks. No mark is always allowed.
- Never take a case from the parser alone; never mark a phrase whose own determiner contradicts the mark.
- Columns 1 to 9 of `lab_verb_pairs.tsv` and the examples, genders and manifest files are byte-identical to `data/export-dative3`.
- No re-parse, reload, rebuild or rescoring: the lab database is only read.
- Rankings, filter, chips, check and spoken text do not change.
- Mark only in the open partner. No new colour or component.
- Commits: imperative mood, ending `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never add `docs/open-items.md`.
- Lab commands use `.venv/bin/python`. Docker Compose always with `--build`.

## Review Focus

1. A determiner the pattern does not know (*solcherlei, 141,6, beider*): no evidence, never a wrong case (Task 1).
2. *den* with no parsed number: no evidence (Task 1).
3. A respelled noun (*Beamt* -> *Beamte*): counts come from the lemma the phrase came from, gender from the exported spelling (Task 2).
4. An older export of 7 or 9 columns loads, and its pairs show no mark (Task 4).
5. An old cached frontend ignores the new field; a new frontend with an API that lacks it shows no mark (Task 5).

## Files

| File | Responsibility |
|---|---|
| lab `src/colloc/phrase_case.py`, `tests/test_phrase_case.py` | the rules, pure |
| lab `src/colloc/export.py`, `tests/test_export.py` | counts, tenth column |
| `database/migrations/026_add_phrase_case.sql`, `database/src/labVerbPairsTsv.ts`, `database/scripts/load-lab-verb-pairs.ts` + tests | storage |
| `types/src/index.ts`, backend `collocations.ts`, `PgCollocationStore.ts`, `testDatabase.ts` + tests | API |
| frontend `lib/phraseCase.ts` + test, `components/VerbNounPairs.tsx` | mark |

---

### Task 1: The rules (lab, branch `backend-feature-phrase-case` from main 18013da)

**Files:** Create `src/colloc/phrase_case.py`, `tests/test_phrase_case.py`.

**Interfaces (produces):**

```python
Case = Literal["Akkusativ", "Dativ"]
FIXED_CASE: dict[str, Case]        # für um durch gegen ohne / aus bei mit nach seit von zu außer gegenüber
TWO_WAY: frozenset[str]            # in an auf über unter vor hinter neben zwischen
FUSIONS: dict[str, tuple[str, Case]]  # "im": ("in", "Dativ"), "ins", "am", "ans", "aufs", "zum", "zur", "vom", "beim", "fürs", "durchs", "ums", "vorm", "vors", "überm", "übers", "unterm", "unters", "hinterm", "hinters"
def determiner_case(word: str, number: str) -> Case | None
def phrase_form_case(np_surface: str, prep: str, number: str) -> Case | None
def fixed_case(prep: str, phrase_noun: str) -> Case | None
def two_way_case(prep: str, phrase_noun: str, pair: Counter[Case], phrase: Counter[Case]) -> Case | None
def masculine_form(np_surface: str) -> Literal["acc", "other"] | None
def verb_takes_accusative(forms: Counter[str]) -> bool
def object_case(phrase_noun: str, verb_is_accusative: bool) -> Case | None
```

- `determiner_case`: known stems only: the definite article; *dies jen jed welch manch solch all beid viel mehrer wenig*; *ein kein mein dein sein ihr unser euer/eur*. -em and *der* and -er -> Dativ; *die, das*, -e, -es, and the endingless *ein kein mein dein sein ihr unser euer* -> Akkusativ; *den* and -en -> Akkusativ for "Sing", Dativ for "Plur", else None. *unser* and *euer* are endingless, not -er. -es of *ein kein mein ...* is a genitive -> None (*dieses, jedes* stay Akkusativ).
- `phrase_form_case`: a leading fusion **of this prep**, else the second word after the prep when there are at least three words, else None.
- `two_way_case`: an article phrase (a fusion, or three or more words) needs `sum(pair) >= 3`, majority share >= 0.8, and the phrase's own majority equal to it; a bare phrase (exactly prep + one word) needs >= 3 and share >= 0.9. A phrase that starts with neither the prep nor its fusion -> None. Ties -> None.
- `masculine_form`: *den*, -en -> "acc"; *der*, -er, *ein kein mein dein sein ihr unser euer*, -em, -es -> "other"; unknown -> None.
- `verb_takes_accusative`: acc + other >= 5 and acc share >= 0.95.

- [ ] **Step 1: Failing tests**

```python
@pytest.mark.parametrize("word, number, case", [
    ("dem", "Sing", "Dativ"), ("der", "Sing", "Dativ"), ("einer", "Sing", "Dativ"), ("seinem", "Sing", "Dativ"),
    ("die", "Plur", "Akkusativ"), ("das", "Sing", "Akkusativ"), ("eine", "Sing", "Akkusativ"),
    ("ein", "Sing", "Akkusativ"), ("dieses", "Sing", "Akkusativ"), ("unser", "Sing", "Akkusativ"),
    ("unserer", "Sing", "Dativ"), ("euer", "Sing", "Akkusativ"), ("den", "Sing", "Akkusativ"),
    ("den", "Plur", "Dativ"), ("den", "", None), ("keinen", "Plur", "Dativ"), ("Dem", "Sing", "Dativ"),
    ("141,6", "Plur", None), ("solcherlei", "Sing", None), ("andere", "Plur", None), ("ihren", "", None), ("eines", "Sing", None), ("keines", "Sing", None),
])
def test_determiner_case(word, number, case): assert determiner_case(word, number) == case

@pytest.mark.parametrize("np, prep, number, case", [
    ("im Haus", "in", "Sing", "Dativ"), ("ins Haus", "in", "Sing", "Akkusativ"),
    ("am Haus", "in", "Sing", None),                       # another preposition's fusion
    ("auf die Frage", "auf", "Sing", "Akkusativ"), ("in Kraft", "in", "Sing", None),
    ("wie im Flug", "in", "Sing", None), ("auf großen Plätzen", "auf", "Plur", None),
])
def test_phrase_form_case(np, prep, number, case): assert phrase_form_case(np, prep, number) == case

@pytest.mark.parametrize("prep, phrase, case", [
    ("für", "für Geld", "Akkusativ"), ("zu", "zur Verfügung", "Dativ"), ("mit", "mit der Suche", "Dativ"),
    ("mit", "mit die Erhebung", None), ("von", "wie vom Erdboden", None), ("nach", "seiner Meinung", None),
    ("bis", "bis Montag", None), ("wegen", "wegen der Kosten", None), ("in", "in die Schule", None),
    ("gegen", "gegen den Plan", "Akkusativ"), ("mit", "mit den Kindern", "Dativ"),
])
def test_fixed_case(prep, phrase, case): assert fixed_case(prep, phrase) == case

A, D = "Akkusativ", "Dativ"
@pytest.mark.parametrize("prep, phrase, pair, own, case", [
    ("in", "in die Schule", {A: 100, D: 6}, {A: 40}, A), ("auf", "im Land", {D: 9}, {D: 9}, None),
    ("in", "ins Netz", {A: 4, D: 1}, {A: 4}, A), ("in", "ins Netz", {A: 79, D: 21}, {A: 79}, None),
    ("in", "im Haus", {A: 9, D: 1}, {D: 1}, None),         # against its own phrase
    ("in", "im Haus", {D: 2}, {D: 2}, None), ("in", "im Haus", {D: 3}, {D: 3}, D),
    ("unter", "unter Druck", {D: 9, A: 1}, {}, D), ("unter", "unter Druck", {D: 8, A: 1}, {}, None),
    ("in", "in Kraft", {A: 2}, {}, None), ("in", "in Kraft", {A: 2, D: 2}, {}, None),
    ("in", "in den Verein", {A: 9}, {A: 2, D: 2}, None),   # its own phrase is a tie
    ("in", "wie im Flug", {D: 9}, {D: 9}, None),
])
def test_two_way_case(prep, phrase, pair, own, case):
    assert two_way_case(prep, phrase, Counter(pair), Counter(own)) == case

@pytest.mark.parametrize("np, form", [
    ("den Plan", "acc"), ("einen Plan", "acc"), ("der Plan", "other"), ("dieser Plan", "other"),
    ("ein Plan", "other"), ("unser Plan", "other"), ("dem Plan", "other"), ("des Plans", "other"),
    ("eines Plans", "other"), ("Plan", None), ("großen Plan", None),
])
def test_masculine_form(np, form): assert masculine_form(np) == form

@pytest.mark.parametrize("acc, other, expected", [
    (19, 1, True), (18, 1, False), (5, 0, True), (4, 0, False), (95, 5, True), (94, 6, False), (0, 0, False),
])
def test_verb_takes_accusative(acc, other, expected):
    assert verb_takes_accusative(Counter(acc=acc, other=other)) is expected

@pytest.mark.parametrize("phrase, verb_ok, case", [
    ("eine Entscheidung", True, A), ("Fragen", True, A), ("den Plan", True, A), ("unser Team", True, A),
    ("euer Haus", True, A), ("dieser Film", True, None), ("der Award", True, None), ("diesem Umstand", True, None),
    ("des Plans", True, None), ("eines Plans", True, None), ("dieses Haus", True, A), ("eine Frage", False, None),
])
def test_object_case(phrase, verb_ok, case): assert object_case(phrase, verb_ok) == case
```

- [ ] **Step 2:** `.venv/bin/python -m pytest -q tests/test_phrase_case.py`. Expected: collection error, no module. Create the module with functions that return None, run again. Expected: every case expecting a value fails. (An import error does not prove assertions.)
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** the file, then the whole suite. Expected: all pass.
- [ ] **Step 5:** Commit "Decide a phrase's case from its written forms".

### Task 2: Export the tenth column (lab)

**Files:** Modify `src/colloc/export.py`; test `tests/test_export.py`.

**Interfaces:** consumes Task 1. Produces column 10, `phrase_case` ("Akkusativ", "Dativ" or empty), on every row of `lab_verb_pairs.tsv`; module docstring updated.

Counting, over the dataset's parses, `noun_upos = 'NOUN'`, grouped in SQL by (pair, np_surface, noun_number), read once:

- two-way `obl`: `phrase_form_case` per group into the pair's and (pair, phrase)'s counters;
- `obj`: rows with `voice = 'act'`, `noun_number = 'Sing'`, `det <> 'none'` whose exported noun has the article *der*: `masculine_form` into the verb's counter. All such rows count, not only those of exported pairs.

Counters are keyed by the **raw** lemma pair that gave the phrase; the gender lookup uses the respelled noun.

- [ ] **Step 1: Failing tests.** With `Sample`/`add`, `export_pairs(..., min_freq=1)` and column index 9:
  - `test_every_row_has_ten_columns`: `{len(r)} == {10}` on the `sample` fixture.
  - `test_phrase_case_of_each_relation`: `dat` -> "Dativ"; `obl` *warten mit* "mit der Antwort" -> "Dativ"; `nsubj` -> "".
  - `test_two_way_case_counts_all_uses_of_the_pair`: three sentences "in der Schule" (`noun_case` "Dat", "Sing") -> "Dativ"; only two -> "".
  - `test_den_needs_a_number`: three "in den Schulen" with number "Plur" -> "Dativ", with number "" -> "".
  - `test_object_case_needs_the_verbs_masculine_objects`: *Plan* with five "der Plan" nominative definite uses (for the gender) and five active "den Plan" under *machen*; *machen + Kritik* "die Kritik" -> "Akkusativ". With four -> "". With five "den Plan" but `voice='pass'` -> "".
  - `test_a_noun_with_another_article_is_no_evidence`: the same with *die Kritik* only -> "".
  - `test_sich_is_its_own_verb`: evidence under *machen* gives nothing to *sich machen*.
  - `test_the_case_of_a_respelled_noun`: *Beamt*, always written *Beamte*, three uses "für den Beamten" -> row *Beamte*, "Akkusativ".
- [ ] **Step 2:** Run. Expected: each fails (9 columns, or IndexError); existing tests still pass.
- [ ] **Step 3:** Implement. Update existing assertions that slice `row[7:]` to `row[7:9]`.
- [ ] **Step 4:** Whole lab suite. Expected: pass.
- [ ] **Step 5:** Mutations on a copy: drop the voice, number and det conditions, swap raw and respelled key, drop the gender condition, and >= for > at every threshold. Expected: each caught; otherwise add the test.
- [ ] **Step 6:** Commit "Export each pair's phrase case".

### Task 3: Export, guard, gate

- [ ] **Step 1:** `.venv/bin/colloc export --dataset news-wiki-web-3M --out data/export-case` (about 3 minutes; reads only).
- [ ] **Step 2: Guard.** `cmp` of `cut -f1-9` against `export-dative3`, and of the other three files. Expected: no difference. Otherwise stop.
- [ ] **Step 3:** Counts per class and reason against the spec's tables (the probe counted some determiners differently). A class that differs by more than 2 % from the spec is explained before going on. *Antworten bleiben, Freunde werden, dieses Kunststück gelingen, in Kraft treten, in Anspruch nehmen*: empty. *treffen + Entscheidung, gehen in Schule, antworten auf Frage*: Akkusativ.
- [ ] **Step 4: Gate (the user).** Sample with seed 108: 60 object, 60 two-way article, 40 two-way bare, 20 one-case, 20 dative, each with the phrase, the mark and the first example. Claude reads every line first and names each doubtful one. **STOP for the user.** The bar is 95 % per class (57/60, 38/40, 19/20). A class below it is blanked in `export.py` behind a constant with a test, and exported again.

### Task 4: Store it (app)

**Files:** migration 026, `labVerbPairsTsv.ts` + test, loader + `loadLabVerbPairs.dbtest.ts`.

**Interfaces (produces):** `LabVerbPairRow.phraseCase: 'Akkusativ' | 'Dativ' | null`; column `lab_verb_pairs.phrase_case`.

```sql
ALTER TABLE lab_verb_pairs
    ADD COLUMN phrase_case text CHECK (phrase_case IN ('Akkusativ', 'Dativ'));
```

- [ ] **Step 1: Failing tests:** 10 columns with each case and with an empty one (null); 9 and 7 columns -> null; 8 and 11 columns and "Genitiv" -> malformed; a line that ends in the empty tenth field keeps 10 fields. `dbtest`: the loader stores both values and null; a 9-column file loads NULL; the CHECK refuses "Genitiv".
- [ ] **Step 2:** Run. Expected: fail. **Step 3:** Implement. **Step 4:** `npm test`, `npm run test:db -w backend`, typecheck. Expected: pass.
- [ ] **Step 5:** Commit "Store the phrase case of lab pairs".

### Task 5: API and mark (app)

**Interfaces (produces):** in `types/src/index.ts`

```ts
// Decision #108: absent or null when the corpus does not settle it.
phraseCase?: { preposition: string | null; case: 'Akkusativ' | 'Dativ' } | null;
```

`preposition` is the pair's `prep` for `obl`, else null: the frontend cannot get it from a fusion (*im*). (The spec had a plain string.) Frontend: `phraseCaseLabel(pair: VerbNounPair): { prefix: string; abbr: 'Akk.' | 'Dat.'; title: string } | null` in `lib/phraseCase.ts`, prefix "auf + " or "".

- [ ] **Step 1: Failing tests.** Backend `collocations.test.ts`: obj -> `{preposition: null, case: 'Akkusativ'}`, obl *auf*, dat, passive agent *von*, null. `lookupCollocations.dbtest.ts`: read for both page sides (`seed.labPair` gains `phraseCase`); a pair without one -> null. Frontend: label with and without preposition, null, and the field missing.
- [ ] **Step 2:** Run. Expected: fail. **Step 3:** Implement: the column in the ranked CTE and select; in `OpenPair`, after `{pair.phrase}`, a `<span className="type-forms">` with the prefix and `<abbr title>` as in the Rektion line. The `text` of `SpokenLine` stays the phrase. `PartnerChips` is untouched.
- [ ] **Step 4:** `npm test`, `test:db`, typecheck, lint, build. Expected: pass.
- [ ] **Step 5:** Commit "Show the case of the open phrase".

### Task 6: Acceptance and decision #108

- [ ] **Step 1:** Copy `export-case` into `data/`, load dev (`--build`). The 20 headwords of #107 through the API, before and after: equal except `phraseCase`.
- [ ] **Step 2:** Every check answer equal before and after: the phrases of every `obj`, `dat` and `obl` pair with **every verb surface** of that verb in the examples, capped at a seeded 50,000. Expected: 0 differences. Schema and scripts removed afterwards.
- [ ] **Step 3:** `EXPLAIN (ANALYZE, BUFFERS)` of the page query for *Mensch* and *helfen*: same plans.
- [ ] **Step 4:** `/wort/Frage`, `/wort/helfen`, `/wort/Schule` at 360 and 1280 px, light and dark, looked at after load, with a long phrase that wraps and with the speaker button.
- [ ] **Step 5:** All suites in both repos.
- [ ] **Step 6:** Decision #108 (amends #60, #99's abbreviation; column; rules; gate numbers; limits; deploy order **migrate, rebuild backend, frontend and loader, copy, load**; way back), index, counter, roadmap. Correct #107's "neither merged" (lab main `18013da`). Commit "Log decision #108: case on phrases".
