# Noun Declension Table Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A noun page shows a "Deklination" disclosure: 4 cases × singular/plural, each cell *der/die/das + noun* over *mein- + noun*, with the changing endings marked.

**Architecture:** The offline Python extractor in `tools/noun-forms/` writes `noun_declensions.tsv` from the German Wiktionary extract. Only the noun's own eight forms are stored, in a new table `noun_declensions`. The backend returns them beside `nounForms` with one primary-key read. The frontend adds the article and *mein-* forms (fixed grammar) and the ending marks in a pure, tested function.

**Tech Stack:** Python 3 stdlib (`unittest`), PostgreSQL 18, Node/TypeScript with `node --test` (type stripping, no build), React/Vite.

**Spec:** `docs/superpowers/specs/2026-12-03-noun-declension-design.md`. The probe is `docs/superpowers/specs/2026-12-03-noun-declension-probe.md`. Read both before Task 1.

## Global Constraints

- A wrong form is worse than a missing one: whenever a rule does not fit, write no row (or no plural cells). Never build a noun form by rule alone. The grammar rules only *check* Wiktionary.
- The table never disagrees with the #101 line: the genitive and first plural come from the live `data/noun_forms.tsv`, and `noun_forms` is **not** regenerated or reloaded.
- Additive: new table, new migration `028_add_noun_declensions.sql` (027 is taken). No change to `noun_forms`.
- `docker-compose` with `--build` always (CLAUDE.md failure class 1). New compose services go in **both** `compose.yml` and `compose.prod.yml`, and each file is checked on its own (failure class 2).
- `import type` for anything from `@collocations/types`.
- Case order everywhere: Nominativ, Akkusativ, Dativ, Genitiv. UI labels in German.
- Note text, exactly: `Wie mein: kein, dein, sein, ihr, unser, euer (eure, eurem); ein nur im Singular.` (*mein*, *eure, eurem* and *ein* in italics.)
- Endings marked in `--signal` red **and bold**. *der/den/dem/des* are never marked.
- Branches: Tasks 1–4 on `backend-feature-noun-declension` (from `main`). Tasks 5–6 on `frontend-feature-declension-table`, branched from it. Task 7 on the frontend branch.
- The extract: `de-extract.jsonl.gz`, already downloaded at `/private/tmp/claude-501/-Users-tuanchu-Projekte-german-collocations/6dc753bc-e7f5-4797-a5a2-4aa27a280eb1/scratchpad/wiktextract/de-extract.jsonl.gz`. If it's gone, download it again as `tools/verb-forms/README.md` describes. It is never committed.

## Review Focus

1. **The searched word is an inflected form** (`/wort/Autos`): the table still shows for the lab lemma *Auto*, keyed like `nounForms`. Test in Task 4 (service keys by `pairs.lemma`).
2. **An article but no declension row** (*Alternative*, *Vereinsname*): no disclosure at all, never an empty one. Test in Task 5 (`declensionTable` returns null) and Task 6.
3. **Long forms at 375 px** (*meinen Integrationsbeauftragten*): the cell wraps and the page never scrolls sideways. Checked in Task 6's screenshot step.
4. **A singular-only row** (*Montag*, *Abitur*, the feminine nouns without a live row): no Plural column, no "kein Plural" text inside the table. Test in Task 5.
5. **Open by default only for n-Deklination:** a masculine noun whose accusative differs from its nominative. *Herz* (neuter, *das Herz / dem Herzen*) and feminine nouns stay closed. Test in Task 5.

---

### Task 1: Extractor: declension rules

**Files:**
- Create: `tools/noun-forms/declension.py`
- Create: `tools/noun-forms/test_declension.py`

**Interfaces:**
- Produces (Python, used by Task 2):
  - `case_forms(entry: dict) -> dict[tuple[str, str], list[str]]`: `{("dative", "singular"): ["Tisch", "Tische"], ...}` from top-level forms with exactly two tags (one case, one number), no `source` key, in file order, de-duplicated.
  - `is_adjectival(entry: dict) -> bool`: true when any form's `raw_tags` contains a string with `"Deklination"`.
  - `dative_plural(plural: str) -> str`: unchanged when it ends in `n`, `s`, `a`, `i`, `o`, `u` or `y`, else `plural + "n"`.
  - `choose_declension(word: str, article: str, cells: dict, genitiv: str | None, plural: str | None) -> tuple[tuple[str, ...] | None, str]`: returns `(row, reason)`. The row is 8 strings `(nom_sg, akk_sg, dat_sg, gen_sg, nom_pl, akk_pl, dat_pl, gen_pl)`, with `None` for all four plural cells when singular-only. When there is no row, it returns `(None, reason)`. `cells` is `case_forms` merged over all entries of the app's gender. `genitiv` and `plural` are the **live** `noun_forms` values (the first plural, already split on `" / "`).

The rules are the spec's "Design → Data" section. The probe's `decide()` is a working reference and matches it, but write it fresh with these reason strings: `"full"`, `"singular: no plural"`, `"singular: dative plural mismatch"`, `"singular: plural not listed"`, `"nominative not listed"`, `"singular case missing"`, `"feminine form differs"`, `"no live genitive"`, `"live genitive not listed"`, `"weak: acc/dat mismatch"`, `"mixed: dat mismatch"`, `"mixed: acc mismatch"`, `"strong: nominative not among acc/dat"`, `"genitive of unknown type"`, `"space in a form"`.

- [ ] **Step 1: Write the failing tests** in `test_declension.py`. Build fixtures with a helper `entry(word, gender, forms)`, where `forms` is a list of `(form, case, number)`, plus optional `raw_tags`. Shapes as in the probe: two tags plus `"article"`. Tests, with exact expected rows:

```python
def test_strong_noun_drops_the_archaic_dative_e(self):   # Tisch: dat ["Tisch","Tische"]
    self.assertEqual(row("Tisch", "der", tisch_cells, "Tisches", "Tische"),
        (("Tisch","Tisch","Tisch","Tisches","Tische","Tische","Tischen","Tische"), "full"))
def test_weak_noun_never_takes_the_bare_colloquial_form(self):  # Nachbar lists acc/dat Nachbarn AND Nachbar
    -> ("Nachbar","Nachbarn","Nachbarn","Nachbarn","Nachbarn","Nachbarn","Nachbarn","Nachbarn")
def test_mixed_neuter_herz(self):        # dat lists Herzen and Herz; gen Herzens
    -> ("Herz","Herz","Herzen","Herzens","Herzen","Herzen","Herzen","Herzen")
def test_mixed_masculine_name(self):     -> ("Name","Namen","Namen","Namens","Namen","Namen","Namen","Namen")
def test_feminine_singular_is_the_nominative_four_times(self):  # Frage -> 4×Frage, 4×Fragen
def test_feminine_without_a_live_row_is_singular_only(self):    # genitiv=None, plural=None -> plural cells None, "singular: no plural"
def test_masculine_without_a_live_genitive_has_no_row(self):    # -> (None, "no live genitive")
def test_dative_plural_by_grammar(self):
    for pl, dat in [("Kinder","Kindern"),("Zimmer","Zimmern"),("Autos","Autos"),("Frauen","Frauen"),
                    ("Museen","Museen"),("Euro","Euro"),("Lexika","Lexika"),("Boni","Boni")]:
        self.assertEqual(dative_plural(pl), dat)
def test_a_listed_dative_plural_that_breaks_the_rule_drops_the_plural_cells(self):
    # listed dat pl "Quiz" for plural "Quizze" -> singular cells kept, "singular: dative plural mismatch"
def test_adjectival_noun_is_detected_by_raw_tags(self):
    # a form with raw_tags ["schwache Deklination mit bestimmtem Artikel"] -> is_adjectival True; Student -> False
def test_source_rows_and_three_tag_forms_are_ignored(self):
    # a {"source": "Flexion:Tisch"} row and a ["dative","singular","archaic"] form do not appear in case_forms
def test_a_form_with_a_space_gives_no_row(self):  # "die Bekannte" as nom sg -> (None, "space in a form")
```

- [ ] **Step 2: Run and see them fail**

Run: `cd tools/noun-forms && python3 -m unittest test_declension -v`
Expected: `ModuleNotFoundError: No module named 'declension'`

- [ ] **Step 3: Implement the four functions in `declension.py`** (stdlib only, docstring pointing at the spec). Order of checks in `choose_declension`: a space in any candidate form, then the nominative, then the singular by gender/genitive type (feminine; genitive ending `ns`; ending `n`; ending `s`; else unknown), then the plural. A missing live plural gives singular-only. A plural not among the listed nom/acc/gen plurals gives singular-only with `"singular: plural not listed"`. `dative_plural(plural)` not among the listed dative plurals gives singular-only with `"singular: dative plural mismatch"`.

- [ ] **Step 4: Run the tests and see them pass**

Run: `cd tools/noun-forms && python3 -m unittest test_declension -v`
Expected: all OK. Also run `python3 -m unittest test_extract_noun_forms`: still OK.

- [ ] **Step 5: Commit**

```bash
git add tools/noun-forms/declension.py tools/noun-forms/test_declension.py
git commit -m "Add the noun declension rules to the noun-forms tool"
```

### Task 2: Extractor: wire it in and produce `noun_declensions.tsv`

**Files:**
- Modify: `tools/noun-forms/extract_noun_forms.py` (`read_entries`, `main`)
- Modify: `tools/noun-forms/README.md`
- Test: `tools/noun-forms/test_declension.py` (one more test)

**Interfaces:**
- Consumes: Task 1's functions.
- Produces: `build_declensions(raw_entries: dict[str, list[dict]], articles: dict[str, str], live: dict[str, tuple[str | None, str | None]]) -> tuple[list[tuple[str, ...]], collections.Counter]`, which returns the rows `(noun, 8 cells with "" for None)` sorted by noun, plus the reason counts. Also the file `data/noun_declensions.tsv`: 9 tab-separated fields per line, no header.
- New CLI flags: `--live-noun-forms` (path to the live `noun_forms.tsv`, required when `--declension-output` is given) and `--declension-output` (default unset, so the old run is unchanged).

- [ ] **Step 1: Write the failing test** `test_build_declensions_uses_the_live_first_plural_and_skips_adjectival_entries`. It builds from three nouns. *Wort*, with live plural `"Worte / Wörter"`, gives a row with `Worte`/`Worten`. An adjectival *Bekannte* (article `die`) gives no row. An entry of the wrong gender gives no row. Assert the rows, and that the counter has `"adjectival noun": 1` and `"no entry of the app's gender": 1`.

- [ ] **Step 2: Run it and see it fail**

Run: `cd tools/noun-forms && python3 -m unittest test_declension -v`
Expected: FAIL, `build_declensions` not defined.

- [ ] **Step 3: Implement `build_declensions` in `declension.py`.** In `extract_noun_forms.py`, keep the raw noun entries for lab nouns while `read_entries` runs, so there is one pass over the extract. Read `--live-noun-forms` into `{noun: (genitiv or None, first plural or None)}`. Targets are every live noun plus every lab noun with article `die`. Write the TSV, and print the reason counts to stderr. The writer refuses a tab or newline in any field, like `_write`.

- [ ] **Step 4: Run the tests, then the real extraction**

```bash
cd tools/noun-forms && python3 -m unittest test_declension test_extract_noun_forms
python3 extract_noun_forms.py --input <extract> --words ../../data/deu_news_2025_1M-words.txt \
  --articles ../../data/lab_noun_genders.tsv --heads ../../data/noun_forms_heads.tsv \
  --noun-output /tmp/ignored_noun_forms.tsv --adjective-output /tmp/ignored_adjective_forms.tsv \
  --live-noun-forms ../../data/noun_forms.tsv --declension-output ../../data/noun_declensions.tsv
```
Use the scratchpad instead of `/tmp`. The live `noun_forms.tsv` must **not** be overwritten. Create `noun_forms_heads.tsv` with the README query if it's missing. Expected: tests OK. Stderr shows about 5,470 `full` and about 800 singular-only rows, about 6,270 rows in all, matching the probe (5,472 + 805 = 6,277). A difference above 1 % means the rules differ from the probe: stop and find out why.

- [ ] **Step 5: Update the README** with the new output, the two flags, the rule summary and a pointer to the spec. Then commit:

```bash
git add tools/noun-forms/
git commit -m "Write noun_declensions.tsv from the Wiktionary case forms"
```

### Task 3: Database: migration, parser, loader, compose

**Files:**
- Create: `database/migrations/028_add_noun_declensions.sql` (the spec's `CREATE TABLE`, with a header comment naming the decision, the spec and the source)
- Create: `database/src/nounDeclensionsTsv.ts`, `database/src/nounDeclensionsTsv.test.ts`
- Modify: `database/src/load/sourceTables.ts` (new `nounDeclensions = oneFile(...)` after `nounForms`)
- Modify: `database/src/load/corpusLoad.ts` (`sourceStep(nounDeclensions, ['noun_declensions.tsv'])` right after the `nounForms` step), plus any test that lists the steps
- Create: `database/scripts/load-noun-declensions.ts` (same 5 lines as `load-noun-forms.ts`)
- Modify: `compose.yml`, `compose.prod.yml` (service `load-noun-declensions`, a copy of `load-noun-forms` with its comment and command changed)

**Interfaces:**
- Produces: `parseNounDeclensionsLine(line: string): NounDeclensionsRow | null` with `NounDeclensionsRow = { noun: string; singular: [string, string, string, string]; plural: [string, string, string, string] | null }`; table `noun_declensions(noun, nom_sg, akk_sg, dat_sg, gen_sg, nom_pl, akk_pl, dat_pl, gen_pl)`.

- [ ] **Step 1: Write the failing tests** in `nounDeclensionsTsv.test.ts`:
  - `'parses a full row'`: `'Tisch\tTisch\tTisch\tTisch\tTisches\tTische\tTische\tTischen\tTische'` parses to `{ noun: 'Tisch', singular: ['Tisch','Tisch','Tisch','Tisches'], plural: ['Tische','Tische','Tischen','Tische'] }`.
  - `'a singular-only row has plural null'`: `'Montag\tMontag\tMontag\tMontag\tMontags\t\t\t\t'` parses to `plural: null`.
  - `'a partly empty plural is malformed'`: one empty plural field gives `null`.
  - `'an empty singular cell or a wrong field count is malformed'`: gives `null`.

- [ ] **Step 2: Run them and see them fail**

Run: `node --test database/src/nounDeclensionsTsv.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement the parser, the migration, the `oneFile` source** (its report line: `"<missing> of <total> lab nouns have no declension"`, same query shape as `nounForms`), **the corpus step, the script and both compose services.**

- [ ] **Step 4: Verify**

```bash
npm test && npm run typecheck
docker-compose up -d --build
docker-compose --profile manual run --build load-noun-declensions
docker-compose -f compose.yml config --services | grep load-noun-declensions
docker-compose -f compose.prod.yml config --services | grep load-noun-declensions
docker exec -i collocations-db psql -U app -d collocations -Atc "SELECT count(*), count(nom_pl) FROM noun_declensions"
```
Expected: tests and typecheck pass. The loader reports about 6,270 rows, the same as Task 2. Both `config` calls print the service. The count matches the TSV line count.

- [ ] **Step 5: Commit**

```bash
git add database/ compose.yml compose.prod.yml
git commit -m "Add the noun_declensions table and its loader"
```

### Task 4: Backend: type, store, service

**Files:**
- Modify: `types/src/index.ts`
- Modify: `backend/src/application/ports/out/CollocationStore.ts`, `backend/src/adapters/postgres/PgCollocationStore.ts`, `backend/src/application/LookupCollocationsService.ts`
- Modify: `backend/src/adapters/postgres/testDatabase.ts` (seed `nounDeclension(noun, row)`)
- Test: `backend/src/application/LookupCollocationsService.test.ts`, `backend/src/adapters/postgres/lookupCollocations.dbtest.ts`

**Interfaces:**
- Produces (types, with a `// Decision #<n>` comment like its neighbours):
```ts
export interface CaseForms { nominativ: string; akkusativ: string; dativ: string; genitiv: string; }
export interface NounDeclension { singular: CaseForms; plural: CaseForms | null; }
// on CollocationResponse, optional like nounForms, always sent:
declension?: NounDeclension | null;
```
- `CollocationStore.findNounDeclension(lemma: string): Promise<NounDeclension | null>`.

- [ ] **Step 1: Write the failing tests.** Unit tests, next to the `nounForms` ones:
  - `'a noun page asks for the declension by the lab lemma'`: the stub records the argument; `lookup("Autos")` with `pairs.lemma = "Auto"` asks for `"Auto"` and returns the stub's value.
  - `'a verb page and a non-noun page never ask for a declension'`: the stub throws, and the result has `declension: null`.

  DB test: `'declension comes from noun_declensions, plural null when singular-only'`. Seed *Tisch* (full) and *Montag* (singular-only). Assert `declension` for both, and `null` for *Frage*, which has no row.

- [ ] **Step 2: Run them and see them fail**

Run: `node --test backend/src/application/LookupCollocationsService.test.ts`
Expected: FAIL (type or property missing).

- [ ] **Step 3: Implement it.** Add `#findNounDeclension(side, pairs)` with the same guard as `#findNounForms`, inside the existing `Promise.all`. Put `declension` in both return objects. The Pg query is one `SELECT` by primary key that maps the columns to `CaseForms`, with `plural` null when `nom_pl IS NULL`. Add `findNounDeclension: async () => null` to every existing store stub so the suite compiles.

- [ ] **Step 4: Verify**

Run: `npm test && npm run typecheck && npm run test:db -w backend`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add types/ backend/
git commit -m "Return a noun's declension on the lookup response"
```

### Task 5: Frontend: the table model (pure, tested)

Create `frontend-feature-declension-table` from the backend branch first.

**Files:**
- Create: `frontend/src/lib/declension.ts`, `frontend/src/lib/declension.test.ts`

**Interfaces:**
- Consumes: `NounDeclension`, `NounForms` (`import type`).
- Produces:
```ts
export type CaseName = 'Nominativ' | 'Akkusativ' | 'Dativ' | 'Genitiv';
export interface Segment { text: string; marked: boolean; }
export interface DeclensionCell { definite: Segment[]; possessive: Segment[]; }   // "dem Student|en", "mein|em Student|en"
export interface DeclensionRow { caseName: CaseName; singular: DeclensionCell; plural: DeclensionCell | null; }
export interface DeclensionTable { rows: DeclensionRow[]; alsoPlural: string | null; nDeklination: boolean; }
export const DECLENSION_NOTE: string;  // the Global Constraints text, plain (italics are applied in the component)
export function declensionTable(
  article: string | null | undefined,
  declension: NounDeclension | null | undefined,
  nounForms: NounForms | null | undefined,
): DeclensionTable | null;
```
The determiners, in order Nom/Akk/Dat/Gen. Masculine: `der den dem des`, `mein meinen meinem meines`. Feminine: `die die der der`, `meine meine meiner meiner`. Neuter: `das das dem des`, `mein mein meinem meines`. Plural: `die die den der`, `meine meine meinen meiner`. Marking: the possessive's part after `mein` is marked when non-empty. The noun's part beyond the nominative of its own column is marked when the form starts with that nominative and is longer. Otherwise nothing is marked. Determiners are never marked. `alsoPlural` is the second form of `nounForms.plural` split on `" / "`, or null. `nDeklination` is true when the article is `der` and `singular.akkusativ !== singular.nominativ`.

- [ ] **Step 1: Write the failing tests** (`node:test`, `assert/strict`), using a helper `flat(cell)` that renders the segments as `"mein[em] Student[en]"`:
  - `'Student: weak masculine, endings marked, n-Deklination'`: Dativ singular gives `definite "dem Student[en]"` and `possessive "mein[em] Student[en]"`. Nominativ singular gives `"der Student"` and `"mein Student"`. Plural Genitiv gives `"meiner"` marked as `"mein[er] Studenten"`. `nDeklination === true`.
  - `'Auto: neuter strong, only the genitive s and the plural possessive marked'`: Genitiv singular gives `"des Auto[s]"` and `"mein[es] Auto[s]"`. Dativ plural gives `"den Autos"` and `"mein[en] Autos"`. `nDeklination === false`.
  - `'Kind: dative plural n is marked against the plural nominative'`: gives `"den Kinder[n]"`.
  - `'Herz is not n-Deklination (neuter)'` and `'Frage (feminine) is not n-Deklination'`.
  - `'singular-only: every row has plural null'` (Montag).
  - `'two plurals give alsoPlural'`: *Wort* with `nounForms.plural "Worte / Wörter"` gives `"Wörter"`, and *Auto* gives `null`.
  - `'no article or no declension gives null'`: `(null, d, f)`, `('der', null, f)` and `('xyz', d, f)` all give `null`.
  - `'rows come in the order Nominativ, Akkusativ, Dativ, Genitiv'`.

- [ ] **Step 2: Run them and see them fail**

Run: `node --test frontend/src/lib/declension.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement `declension.ts`.**

- [ ] **Step 4: Run and pass**

Run: `node --test frontend/src/lib/declension.test.ts && npm run lint -w frontend`
Expected: PASS, no lint errors.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/lib/declension.ts frontend/src/lib/declension.test.ts
git commit -m "Build the declension table model with marked endings"
```

### Task 6: Frontend: the disclosure on the word page, Impressum

**Files:**
- Create: `frontend/src/components/DeclensionSection.tsx`
- Modify: `frontend/src/routes/Word.tsx` (right after the #101 `nounLine` paragraph, about line 226)
- Modify: `frontend/src/index.css` (a `.declension` block: the table, `.ending` = `color: var(--signal); font-weight: 700`)
- Modify: `frontend/src/routes/Impressum.tsx` (both "Die Verbformen, Pluralformen, Genitivformen und Steigerungsformen" sentences become "… Genitivformen, Deklinationsformen und Steigerungsformen"; the first sentence's parenthesised list gains "Kasusformen")

**Interfaces:**
- Consumes: `declensionTable`, `DECLENSION_NOTE`, the `DeclensionTable` types.
- Produces: `<DeclensionSection table={DeclensionTable} />`, rendered only when `declensionTable(...)` is not null.

The look follows the approved mockup, variant B: `.superpowers/brainstorm/97373-1796279715/content/declension.html` (open it). Use a native `<details>`, with `open` set from `table.nDeklination` on the first render only. The `<summary>` reads "Deklination", plus a small muted "n-Deklination" label when that flag is set. It's a `<table>` with `<th scope="row">` case names and `<th scope="col">` Singular / Plural, and no Plural column when every row's plural is null. Each cell shows the definite phrase over the possessive phrase, in serif with `lang="de"`. Marked segments are `<b className="ending">`. Below the plural column header area goes the muted line `auch: <i>{alsoPlural}</i>` when it is set. The note goes under the table.

- [ ] **Step 1: Wire it in and build**

Run: `npm run lint -w frontend && npm run build -w frontend && npm test`
Expected: all pass.

- [ ] **Step 2: Look at it in the running app** (`docker-compose up -d --build`). Check at 375 px and at desktop width. Pages: `/wort/Auto` (closed), `/wort/Student` (open, with the label), `/wort/Wort` ("auch: Wörter"), `/wort/Montag` (no Plural column), `/wort/Alternative` (no section), `/wort/Integrationsbeauftragte` (no section), and one long noun such as `/wort/Entscheidung` (no horizontal scroll). Take a screenshot of each and keep them for the decision entry. Expected: as listed, and the dark theme readable.

- [ ] **Step 3: Commit**

```bash
git add frontend/
git commit -m "Show the Deklination table on noun pages"
```

### Task 7: Spot-check, rule comparison, decision log

**Files:**
- Modify: `docs/decisions.md` (new numbered entry plus its index line; the next free number: check the index and the code comments, #113 is already used by the shared loader)
- Modify: `docs/roadmap.md` (add as `built`, with the number)
- Modify: `docs/superpowers/specs/2026-12-03-noun-declension-design.md` (Status: built, #n)

- [ ] **Step 1: Linguistic spot-check through the API** (`curl localhost:3000/api/...` or the dev pages) for the spec's list: *Auto, Tisch, Mann, Frau, Kind, Herr, Student, Junge, Name, Herz, Gedanke, Buchstabe, Glaube, Wort, Bank, Mutter, Zimmer, Euro, Museum, Entscheidung, Frage, Nachbar, Bauer, Mensch, Kunde, Medium, Montag*, plus *Alternative* (no table). Expected: every cell matches the probe's table. A single wrong cell stops the task: fix the rule, not the data.

- [ ] **Step 2: One-off rule comparison (approach 2 as a check).** In the scratchpad, derive the eight forms by rule from `noun_forms` (strong, weak *-en*, mixed *-ens*, feminine, dative plural rule). Compare them with `noun_declensions` and count the disagreements by type. Read 30 of them. Expected: the disagreements are rule limits (irregular nouns), never extraction errors. Record the counts in the decision entry. Commit nothing from the script.

- [ ] **Step 3: Write the decision entry.** Cover: context, decision (table, extractor, rules, API, UI with variant B and n-Deklination open by default), the probe numbers, the spot-check, the rule comparison, coverage, the Impressum change, the *Gläubiger* side finding (a #101 bug, left for its own fix), and the deploy steps. The deploy steps: copy `data/noun_declensions.tsv` to `data/` on the VM, then `docker compose -f compose.prod.yml --profile manual build migrate load-noun-declensions backend frontend`, then `run --rm migrate`, then `run --rm load-noun-declensions`, then `up -d`, then verify `StartedAt`. `load-noun-forms` is **not** run.

- [ ] **Step 4: Run all the checks once more**

Run: `npm test && npm run typecheck && npm run test:db -w backend && npm run lint -w frontend && npm run build -w frontend && (cd tools/noun-forms && python3 -m unittest)`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git add docs/
git commit -m "Log the noun declension table as decision #<n>"
```
