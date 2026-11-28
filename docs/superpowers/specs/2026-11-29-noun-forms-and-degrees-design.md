# Noun forms and adjective degrees on the word page

Status: draft for approval
Date: 2026-11-29
Source: the probe `2026-11-29-noun-forms-and-degrees-probe.md` (branch
`docs-feature-corpus-noun-forms`, commit a050272). It holds the measurements,
the choice rules and the refusal list; this note does not repeat the
hand-read, it fixes the design. No decision number is taken here; the builder
logs the next free one. Twin of the verb forms (#94, #92) and the Rektion
line (#99).

## Why

A noun page shows the article (#69) and nothing else about the word's shape.
A learner who looks up *Wort* still has to go elsewhere for *des Wortes* and
*die Worte / Wörter*, and for an adjective, for *besser, am besten*. Plural
and genitive of the noun and the two degrees of the adjective are the first
things a textbook lists under a headword (*der Raum, des Raumes, die
Räume*). The app already holds the answer in an offline source (the German
Wiktionary extract of #94) and has the corpus counts to choose between
alternatives, which Wiktionary's own order cannot do (first-wins is wrong for
24 % of plurals and 48 % of genitive pairs, probe section 4).

## Goals

- Under a noun headword, one line: genitive (masculine and neuter only) and
  plural, in the grammar-book order: `des Raumes · die Räume`.
- Under an adjective headword, one line: `besser · am besten`.
- Never a wrong form. Silence beats a claim: when the rule cannot vouch for
  a form, nothing is shown, except "kein Plural" where Wiktionary itself
  lists none.
- Two additive tables beside `verb_forms`, one primary-key lookup each, built
  offline, nothing heavy on the VM.

## Non-goals

- **Article gap-fill** for the 2,909 nouns of `lab_verb_pairs` that have no
  `lab_noun_genders` row. Needs a `noun_forms.artikel` column and a
  decision of its own; noted below as a later branch only.
- Compound-head prediction of plurals for the 863 lab nouns without an
  entry (probe section 2, 95 % naive agreement): a later idea.
- Dativ-plural, other cases, a declension table, adjective declension.
- Adjectives below the probe's evidence rule (no degrees for *serbisch*,
  *tot*, *blau*); no sentence scanning for evidence.
- Nouns outside `lab_noun_genders` (the key set is the nouns that wear an
  article, 7,194).
- Sense-specific forms (*Mutter* the nut, *Bank* the bench: one line per
  word).

## Anti-goals

- Never show the 8 refused cases (section "Refusal rules").
- Never show a form because Wiktionary lists it; show it because the
  corpus uses it (the probe's central finding).
- No per-visitor state, nothing stored, no new cookie (#72). The
  Datenschutz page does not change; the Impressum does.
- No new colours, no new component beyond a small line.

## Approaches

1. **Offline extractor, two tables, rule in the extractor** (recommended).
   The Python tool applies the corpus rule and writes final strings; the
   tables hold exactly what the page shows, the loader is #94's loader again.
   Rule changes mean re-running the tool on the laptop (one minute) and
   reloading (seconds).
2. **Store all Wiktionary candidates, choose in TypeScript at query time.**
   Tunable thresholds in unit-tested domain code, but needs the corpus counts
   in the database (`words.frequency` join per candidate) and a bigger table.
   Rejected: more query work for a rule that changes rarely, and the
   Wiktionary entry shapes would reach the backend.
3. **Show Wiktionary's first form, no corpus rule.** Smallest. Rejected by
   the probe: wrong for 24 % of plurals and 48 % of genitives, and it shows
   *Praktiken*, *Media*, *am russischsten*.

## Design

### The rule (extractor, named constants)

All as in probe section 4, with the user's approved choices:

- **Entry selection.** Skip `form-of` / `alt-of` stubs. Keep entries apart by
  gender and use only the entry whose gender equals the app's article
  (`lab_noun_genders`); merge same-gender entries (*Bank, Wort*). Form tags
  exactly `nominative`+`plural` / `genitive`+`singular`. Drop candidates
  containing a space.
- **Plural, corpus rule.** Count candidates by `words.frequency` (surface
  form, not `word_lemmas`: *Daten* would be 0). Order by count. Ignore a
  candidate spelled like a singular form or the genitive (*Herrn*). Floor
  `PLURAL_FLOOR_HITS = 3` for a noun with frequency >= 100
  (`FLOOR_NOUN_FREQUENCY = 100`): none reaches it, show no plural. No corpus
  evidence at all: first Wiktionary candidate. Invariant plural (*Zimmer,
  Euro*) wins when the other plural has under `INVARIANT_SHARE = 0.10` of its
  count.
- **Double plural (approved).** Up to two forms joined by ` / `, most
  frequent first (`Worte / Wörter`). A second form needs
  `SECOND_MIN_HITS = 10`, `SECOND_MIN_SHARE = 0.05` of the first, and must not
  be another case of the singular (dative or accusative singular, or the
  genitive).
- **Genitive (masculine and neuter only).** Corpus rule when the candidates
  share a stem (*Raums / Raumes*: take the more frequent; ties and no
  evidence: first). **First-wins** when they do not share a stem (weak and
  mixed nouns: *Herrn, Nachbarn, Herzens, Bären*), because the corpus would
  count the plural. Show one form. Feminine and plural-only: none.
- **Adjective.** Evidence = hits of the declined comparative (*-ere, -eren,
  -erem, -eres*) plus the superlative surface and its declined forms, at least
  `DEGREE_MIN_HITS = 2`. Never the bare comparative surface (*russischer* is
  also "ein russischer Soldat"). Among variants take the most frequent, then
  file order. A bare `positive` entry (no degrees) gets no row. The
  superlative is stored as Wiktionary spells it, "am besten".
  Scope: the probe's about 509 rows (364 of the 1,735 attributive adjectives
  with frequency >= 50, 21 %). Say it plainly in the report and the decision:
  adjectives are a deliberately small set, evidence-gated.

### Hand lists (an explicit exception to "boring and minimal")

Kept in the extractor as two small constants, with a comment on why each
entry is there, and unit tests that fail if a word is dropped from the list:

- `NOUN_OVERRIDES`, 21 words, where the corpus rule is known to be wrong:
  - *Medium* (second plural *Media* is the English word in "Social Media") and
    *Praxis* (*Praktiken* is the plural of *Praktik*): show the first form
    only (the override removes the second form; the first is whatever the
    rule gives, and the builder checks both on the output).
  - The 12 months and 7 weekdays: no plural shown (the corpus has *Junis,
    Julis, Auguste, Sonntage* from rare use); genitive kept.
- `ADJECTIVE_OVERRIDES`, 6 irregular or suppletive adjectives that the
  extract lacks or lists without degrees: *viel* (mehr / am meisten), *wenig*
  (weniger / am wenigsten), *gern* (lieber / am liebsten), *bald* (eher /
  am ehesten), *oft* (öfter / am häufigsten), and a sixth chosen by the
  builder from the probe's no-entry list (see Questions). The list is data,
  not rules: the tool writes these rows regardless of the corpus.

### Refusal rules

The extractor must never emit a row (or the part named) for these; each has a
test:

1. Entry gender differs from the app's article (56 lab nouns, e.g. *Pfand*).
2. No Wiktionary entry (863 lab nouns, mostly compounds): no row.
3. A plural with no corpus hit on a noun with frequency >= 100: no plural.
4. A second plural that is a case of the singular, has under 10 hits or under
   5 % of the first.
5. A plural containing a space.
6. Adjective degrees without corpus evidence; an adjective with only a
   positive form.
7. A comparative judged only by its bare surface count.
8. The hand-list words (above), by the override.

### Tables (migration `021_add_noun_forms.sql`)

```sql
-- Decision #NN: noun and adjective forms from the German Wiktionary
-- (CC BY-SA 4.0), chosen by corpus count, loaded from noun_forms.tsv and
-- adjective_forms.tsv. Keyed by lemma text. About 6.3k and 0.5k rows.
CREATE TABLE noun_forms (
    noun        text PRIMARY KEY,   -- lemma, like lab_noun_genders.noun
    genitiv     text,               -- "Raumes"; NULL for feminine
    plural      text,               -- "Worte / Wörter"; NULL = none or unproven
    kein_plural boolean NOT NULL DEFAULT false  -- Wiktionary lists none
);
CREATE TABLE adjective_forms (
    adjective  text PRIMARY KEY,
    komparativ text NOT NULL,
    superlativ text NOT NULL
);
```

`kein_plural` is what lets the page say "kein Plural" (421 lab nouns where
Wiktionary lists none) while staying silent where the floor hid a plural
(355). `plural IS NULL AND NOT kein_plural` renders nothing for the plural.
The article is not stored; it stays in `lab_noun_genders` (#69). The nouns
that have a row only for genitive show only that. The article of the
genitive follows from the lab's: der/das gives `des`.

### Backend

- Types (`types/src/index.ts`): `NounForms { genitiv: string | null;
  plural: string | null; keinPlural: boolean }` and `AdjectiveForms {
  komparativ: string; superlativ: string }`; on `CollocationResponse`:
  `nounForms?: NounForms | null` and `adjectiveForms?: AdjectiveForms |
  null` (optional so old fixtures compile; the API always sends them), beside
  `rektion` (#99), not inside `VerbNounPairs` (the adjective page has none).
- Port: `findNounForms(lemma)` and `findAdjectiveForms(lemma)` on
  `CollocationStore`, `PgCollocationStore` adapters like `findVerbForms`
  (one `WHERE noun = $1`). Fakes in the existing service tests updated.
- Use case: `nounForms` only when the page `side === 'noun'`, keyed by the
  matched lab lemma; `adjectiveForms` only on a page that is not a noun or
  verb page and whose dominant lemma has a row (the row is the signal). A
  word that is both (*Gut*/*gut*): the noun page wins when the pair lookup
  matches; the builder tests the case-sensitivity of the key (nouns are
  capitalised, adjectives lower-case, so the keys do not collide).

### Extractor (`tools/wiktionary-forms/` or a second script beside `tools/verb-forms/`)

Stdlib Python, offline, laptop only, never in Docker (`tools/verb-forms/`
pattern: README, `unittest` on real entry shapes). Inputs: `de-extract.jsonl.gz`
(310 MB, on disk from #94; kaikki.org, eight parallel range requests if gone),
`data/lab_noun_genders.tsv`, the corpus words file
`data/deu_news_2025_1M-words.txt`, and the adjective list (adjectives that
appear in `adjective_attributes`, exported to a small tsv by one `psql`
command documented in the README, so the tool has no database dependency).
Outputs `data/noun_forms.tsv`, `data/adjective_forms.tsv`. One pass, about a
minute. Named constants as above.

### Loaders and compose

`database/scripts/load-noun-forms.ts` and `load-adjective-forms.ts` with a
parse module each, same transaction, same refusals as `load-verb-forms.ts`
(`DELETE` then insert, refuse an empty file, refuse over 1 % malformed
lines). Services `load-noun-forms` and `load-adjective-forms` in **both**
`compose.yml` and `compose.prod.yml` (CLAUDE.md failure class 2; verify each
file separately), `profiles: ['manual']`, `./data:/data:ro`.

### Frontend

One helper `frontend/src/lib/nounForms.ts` beside `rektion.ts`, one row in
`Word.tsx` after the headword row, before the verb forms and Rektion lines
(nouns have neither, so it is the first line), same markup as those:
`<p className="mt-1 flex flex-wrap items-baseline gap-x-2">`, label
`text-xs text-muted-foreground`, content `type-forms`.

- Noun: label "Formen:" (the builder may drop it; see Questions), content
  `des Wortes · die Worte / Wörter`. Feminine: `die Banken`. Genitive
  article from the lab article (`der`/`das` gives `des`; feminine none).
  `kein Plural` after the genitive when `keinPlural`. Plural NULL and
  not `keinPlural`: the plural part is omitted, the genitive stays. Both
  absent: no line at all.
- Adjective: label "Steigerung:", content `besser · am besten`.
- Phone width: wraps naturally; no layout shift, rendered from the same
  response. No count, no percent, no link.

### Impressum

`frontend/src/routes/Impressum.tsx` and `lib/impressum.ts` (check it, it has
a test): both sentences name "Die Verbformen". Change them to "Die
Verbformen, Pluralformen, Genitivformen und Steigerungsformen" (the first
with the parenthesised list extended: "Präsens, Präteritum, Partizip II,
Hilfsverb, Plural, Genitiv, Komparativ, Superlativ"). The second sentence
("ausgewählt und neu angeordnet, nicht inhaltlich verändert") stays accurate:
forms are selected and re-ordered by corpus count, not rewritten. Update the
Impressum test if it pins the text. Share-alike: the derived tables are CC
BY-SA; `data/` is gitignored, so the repo does not publish the TSVs.

## Tests

- `tools/.../test_extract_*.py`: *Mutter* (two same-gender entries: `Mütter`
  only, *Muttern* is too rare), *Wort* (`Worte / Wörter`, genitive
  `Wortes`), *Bank* (`Banken / Bänke`), *Herr* (genitive `Herrn`, plural
  `Herren`, second plural dropped as another case), *Junge* (`Jungen /
  Jungs`), *Euro* (invariant wins), *Menschheit* (`kein_plural`), *Pfand*
  (gender mismatch, no row), *Mensch* (the `das` entry ignored), *Medium* and
  *Praxis* (second plural removed), *Juni* and *Sonntag* (no plural, genitive
  kept), a noun under the floor (no plural, not `kein_plural`), *Raum* (corpus
  picks `Raumes` or `Raums` by count), *Abstieg* (the 0-hit first form
  loses), *gut / hoch / nah* (shown), *tot* and *russisch* (hidden),
  *viel / gern* (override rows), a bare positive entry, a plural with a space,
  and that the override lists have exactly 21 and 6 words.
- Loader parse modules: valid row, wrong column count, empty
  `kein_plural` flag, the 1 % refusal, like the #94 tests.
- `LookupCollocationsService.test.ts`: noun page returns `nounForms`, verb page
  does not call `findNounForms`, adjective page returns `adjectiveForms`,
  unknown lemma returns null for both.
- `PgCollocationStore` `*.dbtest.ts` (#67): seed one noun with and one without
  plural, one adjective; assert row shapes and `null` for unknown keys.
- Frontend `lib/nounForms.test.ts`: `des Raumes · die Räume`, two plurals,
  feminine, `kein Plural`, plural unproven (genitive only), neither (no
  line), adjective line.
- `lib/impressum.test.ts` updated for the widened sentence.
- **Spot-check, before and after (CLAUDE.md), 20 headwords through
  `/api/collocations/:word` on the dev stack, numbers pasted into the
  decision:** *Entscheidung, Frage, Wort, Bank, Mutter, Mensch, Herr, Geld,
  Haus, Euro, Medium, Praxis, Juni, Sonntag, Eltern, gut, hoch, nah, teuer,
  russisch* (and *tot*). Expected from the probe: *Wort* `des Wortes · die
  Worte / Wörter`, *Bank* `die Banken / Bänke`, *Mutter* `die Mütter`,
  *Mensch* `des Menschen · die Menschen`, *Herr* `des Herrn · die Herren`,
  *Entscheidung* `die Entscheidungen`, *Medium* `des Mediums · die Medien`,
  *russisch* and *tot* no line. *Eltern* is not a lab noun (no article): no
  line, noted. Re-run the count of rows (about 6,275 and 509) against the
  probe's numbers.

## Deploy notes

- Offline first, on the laptop: run the extractor to produce
  `noun_forms.tsv` and `adjective_forms.tsv` (as #94 did for
  `verb_forms.tsv`); the 310 MB extract never goes to the VM. Check row
  counts against the probe (about 6,275 nouns, 509 adjectives) before copying.
- `scp` both TSVs to `/root/german-collocations/data/` on the Linode VM
  (confirm the live checkout with `docker inspect`, CLAUDE.md failure class
  4; old GCP notes are wrong). Compare md5 on both sides.
- `docker compose -f compose.prod.yml --profile manual build migrate
  load-noun-forms load-adjective-forms backend frontend`, then `run --rm
  migrate`, `run --rm load-noun-forms`, `run --rm load-adjective-forms`, then
  `up -d` (failure class 1: building does not restart the services; check
  `StartedAt`). Backend and frontend both change.
- Until the tables are loaded the page degrades to no line (both lookups
  return null on an empty table).
- Extra storage under 2 MB; response grows by under 100 bytes on noun and
  adjective pages.
- Privacy: nothing stored; the Datenschutz page stays. The Impressum changes
  in this increment.
- **Later branch, not in this increment:** article gap-fill for the 2,909
  nouns without `lab_noun_genders` (needs `noun_forms.artikel`; the line
  could then show forms for them too).

## Left to the builder

- The label "Formen:" on a noun line, or none (the line reads as grammar
  without it).
- Whether the extractor and `tools/verb-forms/` share a module or stay
  two tools.
- The sixth word of the adjective override list.
- Exact interplay of an adjective that is also a noun-lemma (*Gut / gut*) on
  the page; test it.
- A browser check at 375 and 1280 px, light and dark (`ui-ux-designer` can
  produce before/after screenshots).
- The two branches the probe suggested (`backend-feature-noun-forms`,
  `frontend-feature-noun-forms-line`), or one; the data and the line ship
  together either way.

## Questions for the user

1. The sixth entry of the suppletive adjective list (proposed five: *viel,
   wenig, gern, bald, oft*): pick one, or ship five.
2. A label on the noun line ("Formen:") or none?
3. Adjective scope: ship at 21 % coverage (evidence-gated) knowing a learner
   will find no line on *serbisch, tot, schwanger* by design, and on 25 %
   of the common adjectives because Wiktionary has no entry. Confirm.
4. Prod: confirm the live checkout and that `data/` on the VM is where the
   `scp` goes (as for #94).
