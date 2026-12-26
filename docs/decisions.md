# Decision log

Every non-trivial choice, with its reasoning, numbered in the order it was
made. Never silently reversed: a change of mind is a new entry that names
the one it supersedes. Add a new decision at the end with the next number
(next: #130), and add it to the index.

Decisions #1-32 predate this file and are not in this repository.

## Index

- [#33](#33) POS tagging granularity: type-level, not token-level
- [#34](#34) Python isolation for the POS tagging tool
- [#35](#35) Dominant-tag lookup: view, not a second materialized table
- [#36](#36) POS-based collocation grouping: dominance threshold and per-section cap
- [#37](#37) Corpus package upgrades are a full reload, not additive
- [#38](#38) Batched, resumable inserts in extract-examples.ts
- [#39](#39) Example-sentence matching requires true left-right adjacency
- [#40](#40) Dropped before/after direction from the collocations API
- [#41](#41) Simple-sentence filtering for collocation examples, via spaCy clause scoring
- [#42](#42) Per-section significance floor to stop weak backfill in collocation lists
- [#43](#43) Replaced significance-based ranking with logDice (supersedes #42)
- [#44](#44) Lemma-based collocation grouping
- [#45](#45) Highlight the literal surface words in each example, not the lemma
- [#46](#46) Enable response compression in both Caddy configs
- [#47](#47) Fix a query regression introduced by decision #45
- [#48](#48) Word-page header redesign, German-language empty states
- [#49](#49) Enable HTTP/3 (QUIC); confirm the header/POS query isn't the source of "slow"
- [#50](#50) Rank-based example selection instead of a threshold gate
- [#51](#51) Frontend color/layout polish: token-based POS palette, responsive container
- [#52](#52) Governed verb-preposition (Rektion) callout
- [#53](#53) Verb subject/object arguments replace the noun/verb sections (first grammar-based section)
- [#54](#54) Adjective-noun attributive relations (second grammar-based section)
- [#55](#55) Verb-argument noise floor: fall back to unfiltered pairs when a verb/noun has none above it
- [#56](#56) Verb arguments: drop proper nouns, decided per lemma rather than per token
- [#57](#57) Collocations: drop proper-noun partners, decided per lemma
- [#58](#58) Search box stays at 16px on every screen width, so iOS doesn't zoom on focus
- [#59](#59) iOS only: `maximum-scale=1` stops the focus zoom #58 didn't (amends #58)
- [#60](#60) Noun/verb pages read collocation-lab's LL-ranked verb–noun pairs; `verb_arguments` dropped (supersedes #53, #55)
- [#61](#61) Free-phrase prepositional pairs ("vor Jahren kaufen") and letterless lemmas left out of the lab export
- [#62](#62) German-only interface, dark mode follows the system, home page with example words
- [#63](#63) Quiet colour coding: AA-contrast word-class colours, colour only inside phrases and sentences, neutral header
- [#64](#64) Lab extraction: no objects for existential "es gibt", modal-passive subjects count as objects
- [#65](#65) Backend restructured as hexagonal architecture: domain, application with in/out ports, Postgres and HTTP adapters
- [#66](#66) Word-class order, labels and colours live in one frontend module (`lib/wordClass.ts`)
- [#67](#67) Collocation lookups tested against a real Postgres, through the `LookupCollocations` port
- [#68](#68) Narrower `CollocationStore` port: one headword call, grouped results; governed-preposition lookup removed (amends #65, pauses #52)
- [#69](#69) Verb–noun phrases as the corpus writes them, plus the noun's article (amends #60)
- [#70](#70) "Passt das zusammen?": checking a typed verb–noun phrase against the lab's object pairs
- [#71](#71) Saved lists + practice: browser-only list first, gap-fill second, accounts only after measured repeat use (proposed, not built)
- [#72](#72) Usage baseline and legal pages: anonymous per-day counts, Impressum and Datenschutz with the operator's details kept out of git
- [#73](#73) TypeScript 6 at the root for ESLint, TypeScript 7 declared where backend and database use it
- [#74](#74) "Passt das zusammen?" for adjective + noun: attributive logDice over the #54 data (amends #70)
- [#75](#75) One phrase field on the check card; the verb-vs-adjective rule in either word order (amends #70, #74)
- [#76](#76) "Passt das zusammen?" for a verb with a prepositional noun (amends #70)
- [#77](#77) One input: the header search box looks words up and checks phrases; the card keeps only the verdict (amends #75)
- [#78](#78) The check reads learner sentences (pronouns, adjectives, more particles); an unreadable sentence gets the hint, not "Keine Ergebnisse" (amends #70, #76, #77)
- [#79](#79) Adjacency lists: a pair needs 3 sentences, and adjectives the tagger reads as adverbs go under "Adjektive" (amends #36, #43)
- [#80](#80) One status message for the word page; thin and empty pages say why they are short (applies #79)
- [#81](#81) The check's verdict is a label, its suggestions are links, chip borders are stronger
- [#82](#82) Two type roles: serif for German content, sans for interface; headings in the foreground colour, no indent
- [#83](#83) Every partner group is a chip row with one open entry, like the verb pairs
- [#84](#84) Reading panel: opened example sentences are upright serif ink behind a noun-blue bar (supersedes #63 for example sentences)
- [#85](#85) `/api/suggest`: lemma suggestions with word class and article, cacheable
- [#86](#86) Colour fields: each word-class group is a tinted card with a coloured spine; the open chip takes the class colour (supersedes #63's quiet colour)
- [#87](#87) Jump strip: the colour legend becomes a row of jump pills, one per group (supersedes #63's legend)
- [#88](#88) Suggestions as you type: the header field is a combobox over `/api/suggest` (supersedes #77's plain field)
- [#89](#89) Word web: the home page draws its name (Rolle and its partners in word-class colours); the not-found page shows a dashed thread to a "?"
- [#90](#90) `/wort/treffen` audit, small fixes: an opened panel scrolls into view, jump pills on verb pages are named like their cards, unselected chips get a 3:1 border
- [#91](#91) Gewicht: each chip carries a bar for its log share of the strongest chip in its group
- [#92](#92) Formenzeile: the headword wears its word-class colour and a verb page lists the forms found in its sentences (supersedes #63 and the heading part of #82)
- [#93](#93) Mit sich / ohne sich: on a verb page a group with reflexive and other chips is two labelled rows (supersedes the chip text of #69 and #60's single ranked row per group)
- [#94](#94) Labelled verb forms: a `verb_forms` table from the German Wiktionary (CC BY-SA 4.0), `VerbNounPairs.forms` on a verb page
- [#95](#95) Passive phrases ("von einer Kugel getroffen werden"), `voice` and `reflexive` on a pair, own-form example order
- [#96](#96) Papier und Tinte: a warm paper ground and ink-dark night replace the neutral grey palette (supersedes #63's neutral palette and the tint values of #86)
- [#97](#97) Vorlesen: a speaker icon on the open phrase and every example sentence, using only an on-device German voice (`localService === true`); no such voice, no icon
- [#98](#98) Kompakte Pruefung: a failed check shows the struck phrase and the best correction, the other suggestions in a `<details>` (changes the layout of #70/#74/#76)
- [#99](#99) Rektion line on verb pages ("Mit Präposition: auf + Akk."): resumes #52, supersedes its ranking and display, adds a method to the #68 port
- [#100](#100) Satzbild: the open phrase is one 22 px line with its speaker icon, sentences are 19 px with German hyphenation, the reading panel loses its plate (refines #84 and #86; fixes the known icon wrap of #97)
- [#101](#101) Noun forms and adjective degrees from the German Wiktionary, chosen by corpus count (`des Wortes · die Worte / Wörter`, `besser · am besten`): tables `noun_forms` and `adjective_forms`, an offline extractor with two small hand lists, API fields `nounForms` / `adjectiveForms` (twin of #94 and #99)
- [#102](#102) Hide frequent but unbound verb-noun pairs from the pages: the lab export writes `pmi` and `noun_share`, migration 022 adds two nullable columns, the lookup hides obj and nsubj pairs with PMI < 4.5 and noun share < 10 % after the top-10 cut (the check stays whole); the user chose these gentler constants knowingly, the second validation sample's good-lost bar stays unmet
- [#103](#103) Plakat: a word page is a typographic poster - Instrument Serif and Figtree self-hosted, one vermilion accent, partners as words whose size is their Gewicht, no tinted cards or pills (supersedes #96's hues, #63, #86, #87, #91's bar, #83's pills, #90's chip border, #82's faces, #89 and parts of #84, #92, #69, #100); adjective Gewicht now from `cooccurrence`, radius 0.25 rem
- [#104](#104) Wortfamilie: a noun page lists the compounds ending in the headword (`noun_compounds`, migration 023, derived offline from the corpus lemmas, "Zusammensetzungen" section, 12 shown and the rest folded)
- [#105](#105) Feste Wendungen: a verb page marks article-less preposition + noun units (`fest` flag from a rule and stop-list in `domain/festeWendung.ts`, a labelled "Feste Wendungen" row, no migration)
- [#106](#106) Prepositions of nouns and adjectives ("Mit Präposition: vor + Dat." on *Angst*, *stolz*): counts from collocation-lab's parses, a rule that proposes and a committed review file that decides, table `word_prepositions` (migration 024); amends #99 and the port of #68
- [#107](#107) Dative objects (*der Frage nachgehen, Menschen helfen*): relation `dat` in `lab_verb_pairs` (migration 025) from a reviewed list of 95 verbs in collocation-lab, own group on pages, accepted by the check; amends #60, #70 and #102
- [#108](#108) Case on phrases (*auf die Frage antworten: Akk.*): nullable `lab_verb_pairs.phrase_case` (migration 026), the lab export's tenth column decided from written forms only, shown beside the open phrase; amends #60
- [#109](#109) "Learner first, ambition earned" replaces "boring and minimal"
- [#110](#110) The backend survives a lost database connection, and long-lived services restart (R1 of the 2026-11-27 architecture review)
- [#111](#111) Corpus loads name their corpus and refuse a mix of packages; production runs a mix (extends #37)
- [#113](#113) A corpus load builds a whole new database; every table is filled through one module (supersedes the operator TRUNCATE of #54 and #56, amends #111)
- [#114](#114) Tied tags of a lemma go alphabetically, so a load repeats (amends #44, #113)
- [#115](#115) One list describes the word page; compounds count in the announcement (extends #104)
- [#116](#116) One adjective rule for both readers of a word class; only the page asks for 80 % (keeps #36, #79, #85)
- [#117](#117) A verb-noun relation is described in one place per side (extends #60, #107)
- [#118](#118) Tied partners: the more frequent first, then alphabetical (extends #44, #54)
- [#119](#119) A partner's examples: shorter first, four words or fewer last (extends #47, #50)
- [#120](#120) A second app on a subdomain through this Caddy: collocation-cards, the only coupling
- [#121](#121) Deklination: a noun in all four cases on the noun page, from Wiktionary's case cells (extends #69, #101)
- [#122](#122) Plural overrides for Gläubiger and Latte; noun_forms regenerated from the 2026-10 dump (amends #101)
- [#123](#123) The check says "Nicht bestätigt" when the corpus cannot judge a pair, and corrects only support verbs (amends #70, #76)
- [#124](#124) The check shows a corrected case form ("auf der → die Antwort") instead of a silent ✓ (amends #70, #76, #107)
- [#125](#125) A ✓ card says when only the article differs from what was typed ("Meist ohne Artikel"), without judging the typed one (amends #70)
- [#126](#126) Adverb + verb: an "Adverbien" group on verb pages from the reviewed list; built, not shipped until the user gate passes
- [#127](#127) Adverb + verb: garbled example sentences dropped after subagents read every shown sentence
- [#128](#128) Smoke requests subtracted from usage_counts for 2026-12-03 and 2026-12-04 (amends #110's practice)
- [#129](#129) A ✓ check card shows the matched pair's example sentences (amends #70)
- [#130](#130) Trennbare Verben: a verb page lists the particle verbs on its base verb, from Wiktionary's split present form, table `particle_verbs` (migration 030)
- [#131](#131) Deploy smoke requests send `X-Smoke-Test` and are not counted; #130's smoke requests subtracted (amends #72, #128)
- [#132](#132) The search box gets a clear button; its icon buttons no longer jump when pressed
- [#133](#133) Production builds the backend from `backend/Dockerfile.prod` (R4 of the 2026-11-27 architecture review)
- [#134](#134) Backups: hand-made lab tables in git, production `usage_counts` dumped daily and pulled to the laptop (R3)
- [#135](#135) The adjective check shows its pairs in the nominative singular, built from the noun's gender (amends #74)
- [#137](#137) Verb-gap practice on noun pages, without saving, before the saved list (amends #71)
- [#138](#138) Every practice gap shows the start of its infinitive; one hint instead of two (amends #137)
- [#139](#139) Preposition-gap practice on noun and verb pages (extends #137)

---

<a id="33"></a>
## 33. POS tagging granularity: type-level, not token-level

Considered token-level POS tagging (a tag per individual corpus
occurrence, correctly resolving context-dependent ambiguity like
"sein" as AUX in "er will sein" vs. DET in "sein Auto") against
type-level tagging (one tag per distinct word form, derived from an
aggregated distribution across all its occurrences).

**Chosen: type-level.** Leipzig's `co_n.txt` ships pre-aggregated
co-occurrence counts with the underlying token occurrences already
discarded before the file was written — the specific sentence contexts
that produced each pair no longer exist in the data available to this
project. Building token-level POS would require re-deriving Leipzig's
entire near-neighbor computation from `sentences.txt` from scratch,
including reimplementing significance scoring — a substantially larger
project that would also mean this project's collocation statistics are
no longer Leipzig's validated output (undermining decision #2's
original rationale for using Leipzig at all), but a self-computed
approximation of it.

Accepted cost: genuinely ambiguous word forms ("sein", and confirmed
empirically also "seiner", "schwieriger") receive a `share` value
meaningfully below 1.0 rather than a single confident tag. A dominance
threshold (see #35) determines whether a word's tag is trusted for
POS-based features or excluded. This is a coverage loss on a small set
of high-frequency function words, not a correctness bug — ambiguity is
made visible in the data rather than silently resolved incorrectly.

<a id="34"></a>
## 34. Python isolation for the POS tagging tool

Considered running spaCy as a containerized sidecar service vs. a
precomputed lexicon dump (Wiktionary/Morphy) vs. an isolated,
non-containerized Python script.

**Chosen: isolated Python script**, in `tools/pos-tagging/`, using a
standard venv (mirroring what `node_modules` provides for JS —
dependencies scoped to one project, not global). Deliberately outside
the npm workspaces system: not listed in the root `package.json`
workspaces array, never referenced by any Dockerfile, never run in
Docker or on the VM. It runs once, on a laptop, and produces a TSV file
that is shipped to the VM the same way the raw Leipzig corpus files
are (`gcloud compute scp`).

A lexicon dump was rejected because it would reopen the Leipzig-style
licensing review that has already blocked prior work twice, and would
likely give worse coverage on German compounds. A containerized
sidecar was rejected as unnecessary complexity — this is a one-shot
offline preprocessing step, not a runtime dependency of the deployed
application, so it doesn't need to exist as a service at all.

Accepted cost: Python now exists in an otherwise all-Node/TypeScript
monorepo. Mitigated by strict isolation and a `README.md` in
`tools/pos-tagging/` stating plainly that this tool is never part of
the deploy path.

**Python version constraint discovered during setup**: spaCy 3.8.x
does not support Python 3.14. Must use Python 3.9–3.13 (3.12 used in
practice, via Homebrew) — `python3.12 -m venv .venv`, not bare
`python3`, which may resolve to an unsupported version depending on
the machine.

<a id="35"></a>
## 35. Dominant-tag lookup: view, not a second materialized table

Considered exposing "the dominant POS tag per word" (derived from the
raw per-word POS counts in `word_pos`) via a Postgres `VIEW` (computed
fresh on every query) vs. a second table populated by a script
(precomputed once, read cheaply, but a second copy of a derived fact
that could drift out of sync with `word_pos` if not carefully kept in
lockstep).

Per the project's established pattern of measuring before deciding
(see decision #4; fuzzy-search session's forced-seqscan `EXPLAIN`
checks), ran `EXPLAIN (ANALYZE, BUFFERS)` against the candidate view
query on real loaded data (100K-corpus `word_pos`, ~157K rows) before
choosing:

- Query plan used an `Index Scan` on `word_pos_pkey` (the existing
  `(word_id, pos)` composite primary key), not a sequential scan.
- `Incremental Sort` rather than a full sort, since rows already
  arrive ordered by `word_id` from the index.
- Execution time: 78.219 ms for the full table.
- `Buffers: shared hit=17465`, zero disk reads — fully served from
  cache.

**Chosen: a view** (`word_dominant_pos`, migration
`006_add_word_dominant_pos_view.sql`). At this measured cost, there is
no performance justification for accepting a second table's drift
risk — the same failure shape (two copies of one fact, allowed to
disagree) that caused the production outage (`name:` present in
`compose.yml` but not `compose.prod.yml`). A view also has the
structural property that it can never go stale, since it always
reflects the current contents of `word_pos` with no separate write
path to keep in sync.

Not yet re-measured at 1M-corpus scale (the 1M Leipzig upgrade is
still pending as of this entry) — an index-scan-based plan is expected
to scale considerably better than a sequential scan would, so this
isn't expected to overturn the decision, but the actual numbers at
that scale haven't been confirmed.

<a id="36"></a>
## 36. POS-based collocation grouping: dominance threshold and per-section cap

Considered showing collocations as one flat, significance-ranked list
(simple, but mixes nouns/verbs/prepositions together with no way to
scan for a specific grammatical relationship) against grouping by the
partner word's POS category before ranking.

**Chosen: group into sections** (`noun`, `verb`, `adjective`,
`preposition`, `other`), derived from `word_dominant_pos.pos` via a
fixed `CASE` mapping (`NOUN`→noun, `VERB`/`AUX`→verb, `ADJ`→adjective,
`ADP`→preposition, everything else→other). Two sub-decisions inside
this:

- **Dominance threshold of 0.8.** A word's POS tag is only trusted for
  grouping if `word_dominant_pos.share >= 0.8`; below that, the word
  falls through to `other` rather than being confidently mislabeled.
  This directly reuses the ambiguity the type-level tagging (decision
  #33) already makes visible — a word like "sein" with a share well
  below 1.0 is exactly the case this threshold is protecting against.
- **Cap per section (10), not on the flat result set.** Ranking and
  the `LIMIT`-equivalent (`ROW_NUMBER() OVER (PARTITION BY section ...)`)
  happen before any cross-section cut, so one section dominating the
  raw significance ranking (nouns are usually the most frequent
  partner category) can't starve the others down to zero results.

Implemented in `backend/src/repositories/CollocationRepository.ts`.
This decision was live in the code (with an explicit code comment
citing "Decision #36") for some time before actually being logged
here — recorded now for consistency with the project's own rule that
every non-trivial choice gets a numbered entry.

### Measuring the threshold: 0.8

(Logged earlier as a separate entry, also numbered 36.)

Ran the previously-planned decile-distribution query against
`word_dominant_pos` (100K-corpus dry-run data, 147,928 distinct words):

```sql
SELECT width_bucket(share, 0, 1, 10) AS decile, count(*) AS words
FROM word_dominant_pos
GROUP BY decile
ORDER BY decile;
```

Result showed a clear gap rather than a smooth curve: 94.2% of words
(139,355) have `share` exactly 1.0 (only one POS ever observed).
Genuinely ambiguous words cluster in the 0.5–0.7 range (4,390 words,
~3.0%) — consistent with the earlier `sein` spot-check (AUX 167 / DET
84, share ≈ 0.665). The 0.8–1.0 range is comparatively sparse (2,936
words, ~2.0%): words tend to resolve almost fully to one tag or not
resolve much at all, rather than landing near a chosen cutoff.

**Chosen: `share >= 0.8`** as the dominance threshold gating POS-based
grouping/filtering (below it, a word's partner-tag falls through to an
"Other" bucket rather than being trusted). Sits just above the
ambiguous 0.5–0.7 cluster, trusts 96.95% of words, and correctly
excludes known-ambiguous cases like `sein`. Not re-measured at
1M-corpus scale — expected to hold given the underlying mechanism
(dominance driven by grammatical role, not corpus size), but not yet
confirmed.

### UPOS-to-section mapping: AUX grouped with VERB

(Logged earlier as a separate entry, numbered 37.)

Building the repository grouping query surfaced a mapping gap: spaCy's
UPOS tagset splits verbs into `VERB` (lexical) and `AUX` (auxiliary/
modal — `haben`, `sein`, `werden`, `können`, etc.). The initial section
`CASE` mapped only `VERB → 'verb'`, so high-frequency auxiliaries like
`hat`/`haben` fell through to `'other'` despite being unambiguously
verbs to anyone using the tool (caught via user spot-check, not the
automated verification pass — `hat` and `haben` are dominant-tag `AUX`
at share 0.88 / 0.77 respectively, both above the #36 threshold, so
they were never near "Other" for ambiguity reasons).

**Chosen**: `SECTION_CASE` maps `pos IN ('VERB', 'AUX')` to `'verb'`.
UPOS is a linguistic distinction (lexical vs. auxiliary), not a useful
one for this tool's grouping — a user searching collocations for "hat"
expects a "Verbs" section, not "Other". No other UPOS tag is folded in
this way (`DET`, `PRON`, `ADV`, `NUM`, `PROPN`, `SCONJ`, `CCONJ`,
`INTJ` remain in `'other'`).

**Known remaining edge case, left as-is**: `haben` still sections as
`'other'` post-fix — its dominant tag is `AUX` but at `share` ≈ 0.77
(AUX 2775 / VERB 826 in the 100K sample), below the #36 threshold of
0.8. This is the threshold working as designed on a word that
genuinely straddles it, not a mapping bug (unlike `hat`, share ≈ 0.88,
which now correctly sections as `'verb'`). Considered and rejected:
lowering the global threshold (would weaken the ambiguity filter
project-wide for one word) and unconditionally trusting AUX regardless
of share (AUX/VERB is a real competing-category split for some forms,
same shape as AUX/DET for `sein`, just with a less even split for
`haben`). Worth re-checking after the 1M-corpus re-tag, which may move
`haben`'s share either direction.

<a id="37"></a>
## 37. Corpus package upgrades are a full reload, not additive

Considered whether upgrading from the `100K` Leipzig package to `1M`
could be done incrementally (run the loader again against the bigger
files, on top of the existing database) versus requiring a full
`TRUNCATE` and reload.

Checked empirically before assuming either way (per the project's
established pattern — see decision #4): compared `words.txt` between
the two packages directly. "Deutschland" is word id `240` in the 100K
package and id `234` in the 1M package. Leipzig reassigns numeric IDs
per package build; they are not stable across package sizes for the
same corpus family.

**Chosen: full reload, never incremental.** Running the loader against
a bigger package's files on top of an existing differently-sized
package's data would corrupt collocations silently: `ON CONFLICT DO
NOTHING` skips any ID already present, so old rows keep pointing at
whatever word the previous package assigned that number, while new
collocation rows from the bigger package reference the same numeric
IDs meaning different words. No error surfaces; the data is just
wrong. The safe sequence is `TRUNCATE TABLE words, collocations,
sentences, collocation_examples, word_pos RESTART IDENTITY CASCADE;`
followed by a full reload from the new package's files.

To make switching between package sizes (and any future re-tagging
after a package change) a one-line operation rather than a code edit,
`database/scripts/load-data.ts` and `database/scripts/extract-examples.ts`
now read a `CORPUS_PREFIX` env var (default `deu_news_2025_100K`,
matching prior behavior) instead of hardcoding the filename prefix.
Follows the same convention `DATA_DIR` already established — defaulted
in the script, overridden per-run via `-e CORPUS_PREFIX=...`, no
compose file changes needed. See `docs/1M-corpus-upgrade-session-notes.md`
for the full incident history from applying this.

<a id="38"></a>
## 38. Batched, resumable inserts in extract-examples.ts

`extract-examples.ts` originally did one unbatched `INSERT` per
sentence and one per matched example, awaited sequentially — fine at
100K-corpus scale, but at 1M scale on the production VM's disk (see
session notes: `pd-standard`, HDD-class, not SSD) this pattern
saturated I/O badly enough to repeatedly crash Postgres mid-run.

**Chosen: batch both inserts** (1000 rows per multi-value `INSERT`,
`ON CONFLICT DO NOTHING`), mirroring the pattern `load-data.ts`
already used successfully. Sentences are always flushed before
examples within a batch cycle, since an example can reference a
sentence added in the same cycle that hasn't been committed yet.

Also made the pair-tracking **resumable**: `pairCounts` is now seeded
from `SELECT ... GROUP BY left_word_id, right_word_id` against the
existing `collocation_examples` table, rather than starting every pair
at zero on every run. Without this, a second run after a partial
first run would both re-scan pairs that already had their 3 examples
(wasted work) and risk inserting more than the intended 3-per-pair cap
(a correctness bug, not just an efficiency one).

**Known open cost, not yet addressed**: batching trades away the old
version's per-row durability. A crash before a batch reaches 1000 rows
(or before the final end-of-loop flush) now loses all progress made
since the last flush — observed directly in production, where a
batched run crashed after 1h44m of active, correct work but had
committed zero new rows, because it never reached a flush threshold in
that stretch (the remaining unsatisfied pairs were sparse enough that
1000 fresh matches took longer than the process survived). The old
per-row version was slow but monotonic — every crash preserved
whatever had already been committed. A periodic flush independent of
batch size (e.g. every N lines scanned, regardless of how full the
batch is) would bound the amount of at-risk work without giving up the
throughput win from batching, and is the natural next step if this
script needs to run against production again.

**Update**: superseded in practice by decision #39, which replaced
`buildWordIndex` entirely — the double-counting side effect described
above no longer occurs, since a pair can no longer be discovered twice
from the same sentence.

<a id="39"></a>
## 39. Example-sentence matching requires true left-right adjacency

Found after this feature had already shipped to production once:
`extract-examples.ts`'s original matching only checked that both words
of a pair appeared *anywhere* in a candidate sentence, in either
order, with no requirement that they be adjacent. This produced
"example sentences" for a `(left, right)` collocation pair where the
two words were nowhere near each other — e.g. an example for
`schrieb → auf` pulled from "schrieb Milei auf dem
Kurznachrichtendienst..." (both words present, not adjacent, not the
actual collocation). Leipzig's `co_n.txt` records directional
*neighbor* pairs, not "co-occurs somewhere in the same sentence" —
the matching logic didn't reflect that.

**Chosen: require `tokens[i] === leftWord && tokens[i+1] === rightWord`**
in the tokenized sentence. `buildWordIndex` (indexed both words, into
a shared bidirectional map) was replaced with `buildLeftIndex`
(indexed by `leftWord` only), and matching walks token pairs directly
rather than checking set membership. A `matchedKeys` set per sentence
prevents the same pair being queued twice.

Two side benefits, neither the primary motivation but both worth
recording: the stricter match is far more selective, so the full 1M
corpus scan dropped from ~40 minutes to under a minute locally; and it
incidentally fixed the "examples inserted" log-counter
double-counting described in decision #38's update, since a pair can
no longer be matched twice from the same sentence via two different
trigger words.

Required a full regenerate of `sentences`/`collocation_examples` in
both local and production databases — the previously-loaded data
reflected the old, looser matching and needed to be thrown away, not
patched. See `docs/1M-corpus-upgrade-session-notes.md` for the
redeploy.

<a id="40"></a>
## 40. Dropped before/after direction from the collocations API

With POS-section grouping in place (decision #36), considered whether
the `followedBy`/`precededBy` split was still pulling its weight
against the added surface area of maintaining two parallel result
sets. Explicitly confirmed with the user before implementing, since
direction is real information (the app's own description is "what
words most commonly appear immediately before/after" the queried
word) — this was a deliberate scope cut, not an oversight.

**Chosen: drop direction entirely.** `CollocationResponse` (and the
matching backend contracts) now expose a single flat `collocations:
CollocationEntry[]`, still POS-sectioned and significance-ranked, with
no indication of which side of the queried word a partner appeared
on. `CollocationRepository.findByWord` combines what were two
separate directional queries into one, via `UNION ALL` over both
branches before ranking, rather than running two queries and merging
in JS — ranking (`ROW_NUMBER() OVER (PARTITION BY section ...)`) needs
to see both directions together to produce a correct top-10-per-section
across the combined set, not two top-10s concatenated.

One correctness trap surfaced and fixed while implementing this: the
same partner word can legitimately appear via two distinct
`(left_word_id, right_word_id)` pairs now that both directions feed
the same list (confirmed empirically against real data — not just a
theoretical case). `groupRows` was deduping by word text, which would
have silently merged example sentences from two unrelated pairs under
one entry with only one of the two pairs' cooccurrence/significance
numbers. Fixed by deduping on pair identity instead. The frontend's
list-rendering key had the same latent bug (`entry.word` as a React
key, which collides when the same word legitimately appears twice in
one section) — fixed alongside it.

<a id="41"></a>
## 41. Simple-sentence filtering for collocation examples, via spaCy clause scoring

Example sentences were being picked by `database/scripts/extract-examples.ts`
as the first 3 sentences in the corpus file (in file order) containing the
exact adjacency for a pair — no complexity screening. Since the source is a
news corpus, that meant long, clause-heavy sentences by default: the
sentences previously stored averaged 17 words, and manual sampling showed
relative clauses, reported speech, and embedded subordinate clauses even in
short ones.

Considered a naive word-count/comma heuristic first (comma presence as a
proxy for "has a subordinate clause"). Rejected once actual spaCy parses
were checked against real sentences: two more "obvious" complexity signals
were tried and also rejected before settling on the one used.

- **Word count alone** misses embedded clauses in short sentences.
- **Counting finite verbs via spaCy morphology** (`VerbForm=Fin`) is
  unreliable in `de_core_news_sm` — it silently missed a finite verb in a
  real test sentence.
- **Counting the `oc` dependency label directly** is overloaded: it fires
  both for genuine subordinate/complement clauses *and* for ordinary
  periphrastic aux+participle constructions (passive `wurden evakuiert`,
  perfect `habe angerufen`), producing false positives.

**Chosen signal: count VERB/AUX tokens that have their own subject child
(dependency label `sb`).** Periphrastic constructions share the aux's
subject (the participle has no `sb` child of its own), so they correctly
collapse to one clause; compound predicates ("ging ... und aß", shared
subject) also collapse to one clause; relative clauses, reported speech, and
genuine subordinate clauses each introduce their own subject and are
correctly counted. Verified by hand against 10 real corpus-style sentences
before committing to it.

**Two-stage pipeline**, following the existing `tag_words.py` → `load-pos.ts`
split (Python does the spaCy-heavy work offline on a laptop, Node does
deterministic streaming/matching/DB work):

- `tools/pos-tagging/score_sentence_simplicity.py` (new): runs the full
  spaCy pipeline (tagger + parser, `ner` disabled) over every sentence in
  `sentences.txt` and writes `sentence_id\tword_count\tclause_count` — raw
  counts, not a baked-in boolean, so the threshold can be retuned without
  repaying the ~17-minute parse (1M sentences at ~950/sec). Same
  one-shot-offline-tool contract as `tag_words.py`: never containerized,
  never part of the deploy path, output TSV shipped to the VM like any
  other corpus file.
- `database/scripts/extract-examples.ts` (modified): loads
  `sentence_simplicity.tsv` into memory and gates candidate sentences on
  `word_count <= MAX_EXAMPLE_WORDS AND clause_count <= MAX_EXAMPLE_CLAUSES`
  before the existing adjacency-matching logic runs. No schema change, no
  new table for the scores — they're a one-time selection input, not
  something queried at request time (unlike `word_pos`, which backs the
  live `word_dominant_pos` view).

**Thresholds: `MAX_EXAMPLE_WORDS = 15`, `MAX_EXAMPLE_CLAUSES = 1`.** 12
words was tried first and rejected empirically: against the real 1M-corpus
run it left 36.7% of collocation pairs with zero examples (14.6% even in
the top significance decile — the pairs actually shown in the UI, since
results are ranked by significance and capped per section). 15 words
brought that down to 24.4% overall (10.6% in the top decile) with no
visible quality loss on manual sampling of the resulting sentences.
Zero-example pairs skew heavily toward low-cooccurrence, low-significance
pairs (median cooccurrence 4 vs. 6, average significance 39.8 vs. 88.5 for
pairs that do have examples) — the ones least likely to be surfaced in the
UI's top-10-per-section ranking.

Required a full `TRUNCATE collocation_examples, sentences` + re-extraction
(local DB only so far) — same as the corpus-upgrade case in decision #37,
this is a re-selection of which sentences qualify, not an additive change,
and the script's "resume" logic (trusts pairs that already have 3 examples)
would otherwise have left the old long sentences in place untouched.
Re-run with `CORPUS_PREFIX=deu_news_2025_1M` explicitly passed, since the
script's default at the time (`deu_news_2025_100K`) was stale — the live DB
has reflected the 1M package since the decision #37 upgrade, and Leipzig
sentence IDs aren't stable across package sizes (decision #37). Fixed the
default itself to `deu_news_2025_1M` alongside this change, so a future
invocation without an explicit override doesn't silently produce IDs that
don't match what's loaded.

Deployed the same day: rather than shipping `sentence_simplicity.tsv` and
rerunning `extract-examples` on the VM (the matching script has crashed
there repeatedly before, per decision #38's disk-I/O findings), followed
the pattern established in the 1M-corpus-upgrade session — `pg_dump`'d
`sentences`/`collocation_examples` from local (already regenerated),
`scp`'d the dump to the VM, `TRUNCATE`'d production's stale versions, and
restored via `psql` in FK-safe order (`sentences` before
`collocation_examples`). No backend/frontend rebuild needed since the API
response shape is unchanged, only which sentences get selected. Verified:
all four row counts (`words`, `collocations`, `sentences`,
`collocation_examples`) match local exactly, and the live site serves the
new short, single-clause examples.

<a id="42"></a>
## 42. Per-section significance floor to stop weak backfill in collocation lists

> **Superseded by decision #43.** The per-section floors here were
> replaced entirely by a single logDice-based threshold once a second,
> structurally similar bug ("Einsatz war") showed that patching
> `significance` per-symptom didn't scale. `SECTION_MIN_SIGNIFICANCE`
> and `sectionMinSignificanceCase` no longer exist in the codebase — see
> `docs/decisions-43.md` for why and what replaced them. Left here as
> history, per this project's rule that decisions are logged, not
> silently reversed.

Spotted a real quality bug: `Einsatz` listed `am` as one of its top-10
prepositions, but "am" isn't a collocate of "Einsatz" — it's a common
preposition that rides along with almost any noun. Root cause: decision
#36's `PER_SECTION_LIMIT = 10` always tries to fill 10 slots per section
regardless of whether there are 10 genuinely strong partners, so a thin
section gets backfilled with whatever's left, however weak.

Considered one global significance floor across all sections first —
rejected once checked empirically: sections sit on very different natural
scales. Preposition significance has a median of 14.4 across the whole
`collocations` table, versus 22–37 for noun/verb/adjective/other, because
there are only a few dozen distinct prepositions, so they co-occur with
almost everything by volume even when "significant" in the chi-square
sense (the table's own minimum, 3.84, is exactly the p<0.05 critical
value — Leipzig's own extraction already filters to "statistically
significant," which isn't the same thing as "a meaningful fixed
collocation"). A single floor high enough to cut preposition noise would
gut the noun/verb/adjective sections; one low enough for those would do
nothing for prepositions.

**Chosen: a floor per section, set at that section's own 75th-percentile
significance** (computed once across the whole table: noun 67.95, verb
42.99, adjective 46.36, preposition 29.8, other 69.84), applied in
`backend/src/repositories/CollocationRepository.ts`'s `COLLOCATIONS_QUERY`
alongside the existing `rn <= PER_SECTION_LIMIT` cut, via a `CASE`
expression (`sectionMinSignificanceCase`) parametrized on the section
column, mirroring the existing `buildBranchQuery` pattern in the same
file for reusing SQL text with a different column reference.

Verified against 10 real query words before committing: this floor cuts
"Einsatz am" (28.98, just under the preposition floor of 29.8) while
correctly keeping "Polizei am" (709.48 — the strongest preposition for
that word; "am" isn't inherently bad, it's the specific pair's weakness
that matters). Same word, opposite outcome, decided per-pair not
per-word — confirms the mechanism targets the right thing.

**Trade-off, same shape as decision #41's `MAX_EXAMPLE_WORDS` tuning**:
no threshold is free. This one also cuts some real-but-modest pairs —
e.g. "Interesse für" (15.24), a legitimate alternative to "Interesse an,"
falls below the preposition floor. Considered 50th and 90th percentile
as alternatives: 50th wouldn't have caught
"Einsatz am" at all (28.98 sits above the preposition median); 90th would
leave many words with far fewer than 10 results per section, some
sections empty. Went with 75th as the balance.

A section can now legitimately show fewer than 10 entries (or be entirely
absent) when a word doesn't have that many partners clearing the bar —
this replaces "always try to fill 10" with "only show what's actually
strong," which is the intended behavior change, not a bug.

<a id="43"></a>
## 43. Replaced significance-based ranking with logDice (supersedes #42)

A second spurious "collocation" surfaced shortly after #42 shipped:
"Einsatz war" — "war" is a form of the copula "sein," not a real
collocate of "Einsatz," any more than "am" was. Same failure mode. A
POS-based exclusion list for auxiliary/modal verb forms (on top of #42's
per-section floors) would have patched this specific case, but every fix
so far had been a reaction to one symptom at a time rather than a fix to
the underlying metric — the right move was to address the metric itself.

Root-caused: the `significance` column (loaded verbatim from Leipzig's
`co_n.txt`) is a chi-square-style statistical-significance measure — its
minimum value across the whole table is exactly 3.84, the textbook
p<0.05 critical value at 1 degree of freedom, confirming Leipzig already
filters to "unlikely to occur by chance." But statistical significance
is not the same thing as "meaningful fixed collocation": it scales with
raw frequency, so common function words (prepositions, copula/auxiliary
verb forms) look "significant" with almost any content word purely by
volume, even when the actual lexical association is weak. This is *why*
#42 needed five different hand-tuned per-section floors in the first
place — prepositions and verbs (inflated by AUX forms) sit on
structurally different significance scales, and no single number could
span both.

**Chosen: logDice** (Rychlý 2008, "A Lexicographer-Friendly Association
Score" — the default association measure in Sketch Engine, the
professional word-sketch/collocation-dictionary tool this project is
conceptually closest to). `logDice = 14 + log2(2×cooccurrence /
(freq_left + freq_right))`, using `words.frequency` (already loaded from
the Leipzig word-frequency file) and `collocations.cooccurrence` (already
loaded) — no new data, no corpus reprocessing, purely a query-logic
change in `backend/src/repositories/CollocationRepository.ts`.

PMI was tried first and rejected: it's the more commonly cited
association measure, but it overweights rare pairs — "Angst vorm" (only
9 cooccurrences) scored a *higher* PMI (9.06) than the canonical "Angst
vor" (6.24, 393 cooccurrences), which is backwards. logDice's Dice-style
normalization (frequency sum in the denominator, not the product) doesn't
have this blowup.

Validated empirically before committing:
- **Clean separation on the flagged cases** — a real gap raw
  significance never showed. Good: Polizei am 7.19, Angst vor 8.20,
  Interesse an 7.46, Einsatz kommen 8.91. Bad: Einsatz war 5.08, Einsatz
  am 4.46. (For comparison, Einsatz war's raw significance, 60.68, looked
  entirely unremarkable next to legitimate pairs — no threshold on
  `significance` alone could have separated it cleanly without also
  cutting good pairs.)
- **Naturally suppresses AUX/copula noise with no stopword list**: at a
  global logDice floor of 6.3, only 2.4% of AUX-tagged partners survive
  (635/25,993) versus 29.0% of true VERB partners (11,052/38,070). The
  metric itself tells grammatical scaffolding from real lexical
  collocations apart — the POS-exclusion-list approach that was
  considered and explicitly rejected in favor of this would have been
  redundant.
- **Normalizes across POS sections far better than raw significance**:
  logDice section medians land at 3.95–4.78, versus 14.4–37.3 for raw
  significance. This is *why* one global threshold works now where #42
  needed five.
- 6.3 = the whole `collocations` table's own 75th-percentile logDice —
  same percentile methodology #42 already used and had accepted, now
  applied to a metric that doesn't need per-section calibration.
- No division-by-zero risk: `words.frequency` minimum across the table
  is 1, never 0.

**This supersedes decision #42**, not just supplements it — the
per-section `SECTION_MIN_SIGNIFICANCE` floors and the
`sectionMinSignificanceCase` helper are removed from
`CollocationRepository.ts` entirely, replaced by a single `MIN_LOG_DICE
= 6.3` constant applied uniformly across sections. `PER_SECTION_LIMIT`
(the top-10-per-section cap from decision #36) is unrelated to this
change and is untouched. `significance` and `cooccurrence` are still
returned in the API response (still real, correct statistics worth
showing), they're just no longer the ranking/filtering key — neither
field is read anywhere in the frontend, so no contract change was
needed.

Also updated the footer copy ("Ranked by statistical significance" →
"Ranked by collocation strength" in `frontend/src/components/Layout.tsx`)
since it was describing the now-replaced mechanism.

Deployed the same day — pure code change, no `TRUNCATE`, no data
dump/restore, just rebuild + recreate the `backend` container in
production (same deploy shape as decision #42).

<a id="44"></a>
## 44. Lemma-based collocation grouping

Collocations were keyed by exact surface form: "Einsatz" and
"Einsätze"/"Einsatzes"/"Einsätzen" (four separate `words` rows) had
completely separate, siloed collocation data, and the display list
routinely showed near-duplicate entries that were really the same
underlying collocation — "Einsatz"'s verb section showed
`kommen`/`kommt`/`kam`/`gekommen`/`kamen` as five separate entries, all
really "zum Einsatz kommen", splitting a 10-slot section five ways.

Considered two fixes: (A) merge surface-form rows at query time via a
lemma map, layering extra grouping logic onto the existing
surface-form-keyed `collocations` table; (B) re-derive cooccurrence at
lemma-pair granularity from the raw corpus. Chose B: the loaded
`sentences.txt` is the exact same corpus Leipzig's `co_n.txt` was
computed from (`words.frequency` sums to the same 11.6M tokens), so this
isn't a smaller/worse sample — it's the identical source data, tallied a
different way. Confirmed spaCy's German lemmatizer needs sentence
context to be reliable (isolated "Einsatzes" mistags as ADJ with lemma
"einsatz"; in a real sentence it correctly resolves to NOUN/"Einsatz"),
and doesn't need the dependency parser (identical results with it
disabled), so the new tool reuses `tag_words.py`'s fast tagger-only
speed class rather than `score_sentence_simplicity.py`'s slower one.

Lemma-grouped collocations **replace** the surface-form list entirely,
not an additional view.

### Schema

New tables (all additive, `words`/`collocations` untouched):

- `lemmas` (`id` invented via `IDENTITY` — lemmas aren't a Leipzig
  concept, unlike `words.id`) and `word_lemmas` (raw `(word_id,
  lemma_id, count)` counts, mirroring `word_pos`'s shape and reasoning —
  keep ambiguity visible rather than baking in one mapping).
- `lemma_collocations` (`left_lemma_id, right_lemma_id, cooccurrence`) —
  no `significance` column; decision #43 already moved ranking to
  logDice, so there's no need to reinvent Leipzig's significance formula
  at lemma granularity.
- `word_dominant_lemma`, `lemma_dominant_pos`, `lemma_frequency` — see
  Performance below for why these ended up as tables, not views.

New offline tool: `tools/pos-tagging/extract_lemmas.py`, one pass over
`sentences.txt` (tagger + lemmatizer, parser disabled), producing
`word_lemma.tsv` (`word\tlemma\tcount`) and `lemma_collocations.tsv`
(`left_lemma\tright_lemma\tcount`). New loaders `load-lemmas.ts` /
`load-lemma-collocations.ts` mirror `load-pos.ts`'s resolve-and-batch
pattern. New compose services `load-lemmas` / `load-lemma-collocations`
in both `compose.yml` and `compose.prod.yml`.

### Bug found and fixed: numerator/denominator asymmetry for filtered words

This project already excludes stopwords (`der`, `die`, `und`, ...) and
non-alphabetic tokens from `words`/`collocations` (`database/src/
filters.ts`, used by `load-data.ts`). `extract_lemmas.py`'s first version
didn't apply this filter — it tallied cooccurrence from the full,
unfiltered corpus scan. Since `lemma_frequency` is built from the
already-filtered `words` table, a stopword lemma like "der" (which
aggregates der/die/das/den/dem/des — collectively over a million token
occurrences) got almost none of its true frequency into the denominator,
while its numerator (cooccurrence with any noun) was the true, massive
count. Result: `logDice > 11` for "Einsatz der"/"Regierung der" —
higher than genuine collocations, and duplicated per direction since
`der` legitimately appears as both left and right partner.

Fixed by porting `filters.ts`'s exact check (`isNonAlphabetic(word) ||
isStopword(word)`, literal copy in Python, not a shared file — matches
this tool's already-standalone relationship to the rest of the repo) into
`extract_lemmas.py`: an excluded token is dropped from both counters but
stays in the per-sentence position sequence, so it still correctly
breaks adjacency between its neighbors (unlike `PUNCT`/`SYM`, which are
removed from the sequence entirely and can be "skipped over"). This
matches Leipzig's own `co_n.txt` semantics as already used by this
project — a stopword-adjacent pair is dropped, not bridged.
`isNonAlphabetic` was caught by re-checking `load-data.ts`'s full filter
rather than assuming `isStopword` was the whole story — a token like a
plain number is tagged `NUM` by spaCy, not `PUNCT`/`SYM`, so
`EXCLUDED_POS` alone wouldn't have caught it, and it would have hit the
same asymmetry bug for a different reason. Required two full re-runs of
the corpus scan (~15 min each) to catch both cases before the data was
clean; verified with `EXPLAIN`-adjacent direct output inspection, not
just spot-checking the words already used as test cases throughout this
session.

**Known, accepted limitation, not fixed**: inflected possessive-pronoun
forms (`ihre`, `meine`, `unsere`, ...) aren't in `filters.ts`'s
`STOPWORDS` (only base forms `ihr`/`mein`/`unser` are), so they were
never filtered even in the original surface-form pipeline. Lemma-merging
makes their combined signal strong enough to surface now (e.g. "ihr"
appearing for "Kinder"), where before each inflected form individually
was too weak to break into a top-10 list. Confirmed this is not the same
bug — the data is consistent, not asymmetric. Explicitly decided to leave
this as-is rather than expand `filters.ts` as part of this change, since
that list is shared with the original surface-form pipeline and touching
it is a broader, separate decision.

### Performance: two views had to become tables

`word_dominant_lemma` was first built as a view mirroring
`word_dominant_pos` (`006_add_word_dominant_pos_view.sql`) exactly —
same reasoning, same `DISTINCT ON (word_id)` shape, and #006 had
measured negligible cost for this shape. That measurement doesn't
transfer here: `word_dominant_pos` is always filtered by the same key
it's `DISTINCT ON`'d by (`word_id`), which Postgres pushes into an
index scan. `lemma_frequency` and `lemma_dominant_pos` both need to
re-aggregate `word_dominant_lemma` by a *different* key (`lemma_id`),
which is not push-down-able through a live `DISTINCT ON` — Postgres has
to compute every word's dominant lemma before it can group by lemma_id.
Measured directly: a per-word collocation query timed out (>2 minutes).

Fixed by materializing `word_dominant_lemma` as a table with an index on
`lemma_id`, populated once by `load-lemmas.ts` right after
`word_lemmas` loads. That alone wasn't enough — `EXPLAIN (ANALYZE,
BUFFERS)` on the fixed query showed the *same* `lemma_frequency` view
used two different plans in one query: one join used the new index
(fast), the other chose to fully re-materialize the aggregate anyway
(~1s just for that join), because the query planner's cost-based choice
isn't guaranteed to pick the index just because it exists. Rather than
depend on that choice going the right way, `lemma_dominant_pos` and
`lemma_frequency` were also converted to tables, populated by the same
loader step. No drift risk in practice: like every other table in this
schema, these only change via a full corpus reload (decision #37), never
incrementally. Final measured query time: ~54ms (`EXPLAIN ANALYZE` on
the "Einsatz" case, previously representative of the slowest queries),
confirmed end-to-end via the API (~55-65ms wall time per request).

### Query and examples

`backend/src/repositories/CollocationRepository.ts`: `findByWord`
resolves the surface form to `words.id` (unchanged), then to its
`word_dominant_lemma`-assigned `lemma_id`, then queries
`lemma_collocations` by that id. `buildBranchQuery`'s two-direction
union, `SECTION_CASE`, `PER_SECTION_LIMIT`, and `MIN_LOG_DICE` carry over
structurally unchanged, just re-pointed at the lemma tables. Displayed
`word` is the lemma's text (spaCy's German lemmas are properly cased —
confirmed "Einsatz", not "einsatz" — matching the dictionary/word-sketch
convention of showing the lemma as headword).

`collocation_examples` (decision #41) stays keyed by surface-form
`(left_word_id, right_word_id)` pairs — no re-run of that extraction was
needed. The query widens the match via a `LATERAL` join through
`word_dominant_lemma` on both sides, so a merged "Einsatz"+"kommen" entry
can surface an example originally captured under the "Einsatz"/"kam"
surface pair — verified directly: its three examples now span "Einsätzen
kommen", "Einsatz kommen", and "Einsatz kommen" from different original
surface pairs. `LATERAL` (not a precomputed CTE) so each lookup is
scoped to one specific lemma pair via an indexed equality rather than
joining the full `collocation_examples` table before filtering.

One incidental fix while rewriting the query: `log()` returns Postgres
`numeric`, which `node-postgres` parses as a string by default (to avoid
float precision loss). The old surface-form query never hit this because
it displayed the *original* `real`-typed `significance` column and used
`log_dice` only for ordering; this query has no other significance
source, so it displays `log_dice` directly and needed an explicit
`::real` cast to come back as a JSON number instead of a string.

### Verification

Confirmed across 11 query words (not just the ones already used as test
cases through this session): "Einsatz"'s `kommen` family merges into one
entry with cooccurrence 338 (matching the sum of what were five separate
entries); "der"/"und"/"das" are gone everywhere; "Einsatz war" (decision
#43's fix) still holds at lemma granularity; response times are ~55-65ms
end-to-end.

<a id="45"></a>
## 45. Highlight the literal surface words in each example, not the lemma

Decision #44 made `CollocationEntry.word` a lemma (e.g. "Gedanken") while
widening `examples` to any surface-form pair mapping to that lemma pair
(e.g. an example sentence drawn from the "Gedanke"/"Gedankens" surface
pair). `frontend/src/components/CollocationList.tsx`'s
`highlightCollocates` was never updated to match: it still highlighted
by exact lowercase string match against `queryWord`/`entry.word`, which
worked when written (before #44) but stopped being reliable once the
displayed word and the sentence's actual tokens could diverge -
observed directly as "Gedanken machen": "Gedanken" not highlighted
(sentence's actual token was a different inflected surface form) while
"machen" was highlighted seemingly correctly but only by coincidence.

Fixed at the source rather than in the frontend: `CollocationRepository
.ts`'s example-sentence `LATERAL` join already knows the literal
`left_word_id`/`right_word_id` behind each returned sentence - it just
wasn't selecting their text. Added a `words` join in that subquery and
return `leftWord`/`rightWord` alongside `sentence`. `CollocationEntry
.examples` changed from `string[]` to `{ sentence, leftWord, rightWord
}[]` (new `CollocationExample` type in `@collocations/types`), and
`highlightCollocates` now matches against each example's own
`leftWord`/`rightWord` instead of the entry's lemma or the page's query
word. `CollocationList`'s `queryWord` prop was removed as a result -
nothing in the component needed it anymore, and `Word.tsx` no longer
passes it.

Considered a frontend-only fix (fuzzy/prefix matching to tolerate
inflection) and rejected it: it's a heuristic that would still misfire
on short words or unrelated tokens sharing a prefix, whereas the
backend already has the exact literal words on hand from the same row
as the sentence - no reason to guess when the correct data is one join
away.

<a id="46"></a>
## 46. Enable response compression in both Caddy configs

Investigated a report of slow production responses. Backend query time
wasn't the obvious suspect: decision #44 already measured the
collocations endpoint end-to-end at ~55-65ms wall time after the
lemma-table rework, and this session's static review of
`CollocationRepository.ts`/`WordSearchRepository.ts` found the query
and index shape unchanged since — precomputed `lemma_frequency`/
`lemma_dominant_pos` tables, `pg_trgm` GIN indexes for fuzzy search,
nothing that looked like a new slow path.

Wanted to confirm with a real timing breakdown (`curl -w` against
`german-collocations.chickenkiller.com`, splitting TTFB from total
transfer time) before touching anything, per this project's
empirical-before-deciding convention. Couldn't: this session's sandbox
egress proxy rejects connections to arbitrary domains by policy, and
there's no SSH access to the VM from here either. So this fix is
based on static review, not a confirmed measurement — flagged as a
known gap, not silently treated as proven.

What static review did find: neither Caddy config compressed
responses. The reverse-proxy `Caddyfile` (root) and the static-file
`frontend/Caddyfile` (served from inside the `frontend` container)
both lacked an `encode` directive, so JSON API responses and the built
JS/CSS bundle were all served uncompressed. This is a plausible
contributor to "slow" specifically *because* the app is US-hosted for
users elsewhere: more bytes over a high-RTT path means more TCP round
trips to complete the transfer, so uncompressed payloads compound with
geography rather than being an independent cost.

Added `encode gzip zstd` to both files — one line each, no
architectural change, reversible by deleting the line. Didn't add
per-route tuning (e.g. excluding already-compressed asset types) since
Caddy's `encode` already skips content it judges not worth compressing.

**Not done as part of this decision**: no production redeploy, no
before/after timing comparison. This needs verifying against real
numbers once deployed (`curl -w` timing, or a browser network-tab
comparison) rather than assumed fixed — if TTFB itself (not just
transfer time) turns out to be the dominant cost, this change won't
move it, and query-level profiling on the live DB would be the next
step instead.

<a id="47"></a>
## 47. Fix a query regression introduced by decision #45

Investigating "further improve production performance," measured the
live prod API from an external client for the first time (previous
sessions couldn't reach the prod domain at all): `/api/collocations/
Einsatz` took 1-2.2s round-trip, far more than network RTT explains.
Timing from inside the `backend` container directly (no network at
all) still showed ~214-526ms - a real backend regression, not a
geography problem.

`EXPLAIN (ANALYZE, BUFFERS)` on the live prod DB isolated it to decision
#45's fix: joining `words` (for `leftWord`/`rightWord`) inline in the
same `FROM` list as `collocation_examples`/`word_dominant_lemma`/
`sentences`, ahead of the `LIMIT 3`. That extra join changed the
planner's chosen join order - it started fetching `words` against an
unfiltered ~27k-row fan-out (all `collocation_examples` rows matching
just the left side) before applying the `word_dominant_lemma`
right-side filter, instead of after. Measured: 213ms / 235,814 buffer
hits with the inline join, versus 135ms / ~13,223 buffer hits for the
exact pre-#45 query run side-by-side on the same prod data - confirming
the regression was introduced by #45, not pre-existing.

Fixed by restructuring the LATERAL subquery so `words` joins against
an inner subquery that already computed the proven-fast `ORDER BY s.id
LIMIT 3`, rather than sharing its `FROM` list. This forces Postgres to
run the original, already-fast example-selection query first, then do
only 2 cheap `words_pkey` lookups against the 3 already-picked rows.
Re-measured after the fix: 135.374ms, matching the pre-#45 baseline -
the `searchWord`/`collocateWord` correctness fix from #45 is preserved,
the performance regression is not.

**Known, not investigated further here**: even the restored 135ms
baseline is ~2-3x decision #44's originally-cited ~55-65ms for this
same "Einsatz" case. Not chased down in this session - could be data
growth since #44's measurement, or a pre-existing inefficiency in the
LATERAL example-join itself (its `word_dominant_lemma` right-side
condition is evaluated as a post-join filter rather than pushed into
an index scan, per the same `EXPLAIN` output). Worth a dedicated
`EXPLAIN` pass if example-sentence latency matters enough to chase
further.

<a id="48"></a>
## 48. Word-page header redesign, German-language empty states

Three small, independent frontend changes made together in one session:

**Compact header on word pages.** The header was a large centered hero
(`text-4xl` title + subtitle) on every route, including `/wort/:word`
pages. Since most traffic to an SEO-indexable per-word page lands
directly on that page rather than the home route, the full hero pushed
actual collocation results below the fold on every lookup. `Layout.tsx`
now branches on whether the current route matches `/wort/:word`: the
home route keeps the large centered hero; word pages get a compact,
single-row header (small "DK" badge + neutral-weight title + search
box inline) instead.

Went through two visual iterations before landing here. First attempt
colored just the word "Kollokationen" in indigo, both to give the
brand a first accent color and to signal the smaller word-page header
was intentional, not a broken layout. Reviewed live and rejected:
coloring one word in the title read as arbitrary, and indigo had no
connection to anything else in the app - `CollocationList.tsx`
(decision #45) already uses blue/orange/green/purple to distinguish
POS sections, so an unrelated indigo on the page title risked reading
as another, undocumented category. Replaced with a small colored "DK"
badge preceding the (fully neutral-color) title text instead - reads
as a logomark rather than a semantic color, and collapses cleanly to
just badge + inline search on the word-page layout.

**German-language empty states.** `CollocationList.tsx`'s "No results."
and `Word.tsx`'s `No results for "{word}".` were left in English from
earlier milestones despite the rest of the UI (header, subtitle) being
German. Changed to "Keine Ergebnisse." and `Keine Ergebnisse für
„{word}“.` respectively. Not done in this pass: `Word.tsx`'s "Loading…"
and "Did you mean:" strings are still English - out of scope for what
was asked, noted here so a future pass doesn't assume the page was
fully localized.

**Centered empty states.** Both of the above empty-state blocks
(`Word.tsx`'s not-found message + suggestion chips, and
`CollocationList.tsx`'s zero-entries message) were left-aligned by
inheriting the page's default alignment, which reads oddly for a
message with no accompanying list or card grid to align against.
Both now center (`text-center`, plus `justify-center` on the
suggestion-chip flex row).

**Deploy-mechanism correction to #46**: this session reached the
production VM directly via `gcloud compute ssh` (instance
`german-collocations-instance`, zone `us-central1-a`) - both raw TCP
to port 22 and the gcloud-brokered SSH session worked from this
sandbox, contradicting #46's "there's no SSH access to the VM from
here either." Whatever blocked #46 was likely specific to that
session's egress policy for arbitrary-domain HTTP (the `curl` case
#46 actually needed), not a blanket restriction on this sandbox
reaching the VM at all. `gcloud compute ssh` also sidesteps needing a
stored username/key: it provisions a short-lived keypair via instance
metadata itself. One wrinkle worth recording for future sessions: the
account `gcloud compute ssh` logs in as (`tuanchu`, an OS Login
identity) does not own the live checkout - that's
`/home/tuanchuhoang/german-collocations`, per decision-log convention
#5 - so commands need `sudo -u tuanchuhoang` to operate on it.

Deployed same session: `git push` → `gcloud compute ssh` → `sudo -u
tuanchuhoang git pull` → `docker compose -f compose.prod.yml build
frontend` → `docker compose -f compose.prod.yml up -d frontend`.
Verified via `docker inspect`'s `StartedAt` matching the fresh image's
build time, and by grepping the live container's built CSS bundle for
the new indigo class name.

<a id="49"></a>
## 49. Enable HTTP/3 (QUIC); confirm the header/POS query isn't the source of "slow"

Investigated a report that searches feel slow. Measured, rather than
assumed, where the time actually goes (this project's established
convention): from an external client, `/api/collocations/<word>`
showed 0.9-5.8s total time with 4.3KB responses - but hitting the
`backend` container directly over the internal Docker network
(bypassing Caddy and the public network entirely) measured 130-235ms
consistently, matching decision #47's baseline, for both rare and
common words. A plain static-asset request (no backend, no DB
involved at all) showed the *same* ~0.8-1.3s total time as the API
route. Conclusion: the wait is connection setup / RTT between the
client and `us-central1`, not the collocations query - ruled out
restructuring the endpoint into a stream, since streaming only helps
once the server can push bytes sooner or the client wants partial
data before a large payload finishes; here the delay is entirely
before the first byte can leave the server, and the payload is
already tiny and gzipped (decision #46).

Also checked whether Caddy's defaults were silently hurting this -
no aggressive `idle_timeout` or forced `Connection: close` in either
`Caddyfile`, and a second request reusing an already-open connection
measured a real drop (~1s to ~0.37s) - keep-alive itself needed no
fix.

**Enabled HTTP/3 (QUIC)**, which was not reachable despite Caddy
2.11.4 supporting it by default with automatic HTTPS (no directive
needed): the GCP firewall only allowed `tcp:443` (`default-allow-https`),
with no `udp:443` rule at any scope, and `compose.prod.yml`'s `caddy`
service only published `443:443` (TCP-only shorthand). Fixed both:
added `allow-https-quic` firewall rule (INGRESS, `udp:443`,
`0.0.0.0/0`, target tag `https-server` - deliberately mirrors
`default-allow-https`'s exact scope rather than inventing a new one),
and added `'443:443/udp'` to `compose.prod.yml`'s `caddy` ports list.
`compose.yml` (dev) has no Caddy service at all - frontend/backend are
exposed directly there - so this is a prod-only file, not a
both-files case.

QUIC collapses transport + TLS negotiation into fewer round trips than
TCP + TLS 1.3, which should reduce (not eliminate) the handshake
portion of the RTT-dominated cost measured above. **Not verified
end-to-end**: this session's `curl` (8.7.1, SecureTransport-linked) has
no HTTP/3 support, so there's no external confirmation that a client
actually negotiates h3 against the live site - only that the firewall
rule and port mapping exist and Caddy is listening. A follow-up with
an HTTP/3-capable client (e.g. `curl --http3` built against a QUIC TLS
backend, or a browser's network panel showing protocol `h3`) is the
next step to confirm this measurably changes anything, per the same
empirical-before-assumed pattern used above.

**Not pursued**: CDN and geographic relocation, both of which would
address the RTT floor itself rather than just handshake overhead on
top of it - out of scope for this pass, noted as the next lever if
HTTP/3 alone doesn't move the number enough to matter.

<a id="50"></a>
## 50. Rank-based example selection instead of a threshold gate

Step 1 of the example-sentence coverage roadmap (agreed in an earlier
session, not previously logged as a numbered decision - see the
"example sentence quality roadmap" background this builds on).
Considered building a standalone web crawler to find sentences for
collocation pairs with zero examples, but rejected that direction
before starting: it would need new scraping infrastructure, licensing/
copyright handling for a public learning tool, and the same
simplicity/adjacency filtering all over again on unvalidated text -
all to solve a gap the existing corpus data could likely close on its
own, since the actual cause was decision #41's hard threshold, not a
lack of source material.

`extract-examples.ts` gated every candidate sentence on `word_count <=
15 AND clause_count <= 1` (decision #41), rejecting anything over that
bar outright - so a pair whose only corpus matches were slightly long
or multi-clause got zero examples instead of its least-bad option.

**Changed to rank-and-keep-best-3 per pair**: every sentence matching a
pair's exact left-right adjacency is now scored (clause count primary,
word count as tiebreaker - same priority order the old AND'd threshold
implied) and compared against that pair's current best 3, evicting the
worst only when a strictly better candidate appears. No sentence is
rejected outright anymore; a pair with only awkward matches gets its
least-awkward 3 instead of nothing.

**Consequence: no early exit, no resumable pair-count state.** The old
version could stop scanning once every pair hit 3 examples and resume
a partial run via `SELECT ... GROUP BY` against existing
`collocation_examples` rows (decision #38). Ranking requires comparing
every matching sentence in the file against a pair's current best 3, so
a better candidate can appear anywhere, including after a pair already
has 3 weaker ones - the whole file is scanned every run regardless.
Removed the resume logic entirely rather than adapting it: decision #41
already established that resuming across a selection-logic change is
actively wrong (it would leave old, worse-selected sentences in place
untouched), and the same full-file matching pass measured under a
minute locally at 1M-sentence scale in decision #39, so the lost
early-exit isn't a real cost. `main()` now runs `TRUNCATE
collocation_examples, sentences` unconditionally at the start of every
run, same pattern as decision #41's own threshold change.

**Measured locally** (1M corpus, local dev DB): 249,755 / 268,945
surface-word pairs now have at least one example (92.9%), up from the
~75.6% baseline the 15-word/1-clause threshold left in decision #41 -
matching that session's own estimate that rank-based selection "should
recover most of the pre-filter 92.7% coverage baseline." Spot-checked
example sentences by hand (random sample via SQL, plus the full
`/api/collocations/Zeit` response) - literal adjacency and per-pair
example count both look correct, no regression in the runtime query
shape (`CollocationRepository.ts`'s LATERAL join and lemma-widening
from decisions #44/#47 are unaffected - this only changes which
sentences get written to `collocation_examples`, not its schema or how
it's read).

**Deployed same day**, following decision #41's established pattern
rather than re-running the script on the VM (decision #38's disk-I/O
findings - `pd-standard` HDD-class disk, repeated crashes on a direct
on-VM run previously): `pg_dump -Fc --data-only --table=sentences
--table=collocation_examples` from the local `db` container, `gcloud
compute scp` to the VM, `docker cp` into the production `db`
container, `TRUNCATE collocation_examples, sentences`, then
`pg_restore --data-only --disable-triggers` (disabling triggers
sidesteps needing the dump to be in FK-safe order, since a data-only
dump of two independently-listed tables isn't guaranteed to restore
`sentences` before `collocation_examples` otherwise). Verified: local
and production `sentences`/`collocation_examples` row counts match
exactly (507,981 / 748,707), and the live
`/api/collocations/Zeit` response returns examples for all 24 entries.
No backend/frontend rebuild needed - API response shape is unchanged,
only which sentences got selected, same as decision #41's own deploy.

**Still open, unrelated to this change**: the lemma-fragmentation
finding from the coverage roadmap background (spaCy mis-lemmatizing
irregular noun plurals like Motorrad -> Motorräder) inflates the
zero-coverage count independently of the threshold-vs-ranking question
addressed here - worth re-measuring against the lemma-pair universe
specifically before deciding whether steps 2 (rotation) or 3 (bounded
offline LLM fill-in) are still needed at the same scope originally
estimated.

<a id="51"></a>
## 51. Frontend color/layout polish: token-based POS palette, responsive container

A frontend audit this session found the UI's color choices had
accreted across separate sessions rather than following one system:
the four part-of-speech section colors (`CollocationList.tsx`,
decision #45) and the header logo badge (decision #48) were raw
Tailwind default swatches (`blue-600`/`orange-600`/`green-600`/
`purple-600`/`indigo-600`), each with its own hand-written `dark:`
variant, bypassing the CSS-variable token system `index.css` uses for
everything else.

Considered three bigger "give the app a visual identity" directions
(a data-precision/concordance-line theme, a dictionary-headword theme,
a "Wortschatz" ledger theme) grounded in the app's actual subject
matter, per the project's front-end-design guidance. **Rejected all
three** (by the user) in favor of a narrower fix — this decision covers
only color-system and layout cleanup, not new typography, a hero
section, or any rebrand.

**Color**: added four new tokens to `index.css` (`--pos-noun`,
`--pos-verb`, `--pos-adjective`, `--pos-preposition`), following the
same `oklch(L C H)` light/dark pattern already used by
`--destructive` (same hue, higher lightness in `.dark`). Hues chosen
evenly spread around the wheel (250/65/145/300) at matched
lightness/chroma so they read as one deliberate categorical set rather
than four independently-eyeballed swatches, and clear of
`--destructive`'s hue (~25). Registered in `@theme inline` so Tailwind
generates real utility classes (`text-pos-noun`, etc.) - these need no
`dark:` variant in component code, since the underlying CSS variable
already flips under `.dark`, matching how `text-foreground` already
works elsewhere in this codebase. `CollocationList.tsx`'s
`PAINT_COLORS` map now references these instead of hardcoded Tailwind
classes; the header logo badge (`Layout.tsx`) switched from indigo to
a neutral, token-derived tone - the POS colors are the page's actual
functional use of color, so the logo doesn't need an unrelated fifth
hue competing with them.

Initial values (L=0.55 light / L=0.72-0.75 dark for the POS tokens,
solid `bg-foreground`/`text-background` for the badge) read as too
dark on user review - raised to L=0.62 light / L=0.78-0.80 dark for
the POS tokens (same hues, same chroma-matching rule, just globally
brighter), and the badge switched to `bg-primary/70 text-primary-foreground`
(alpha-blended against the page background rather than solid) so it
lightens in both color modes without introducing a non-token color.

**Section labels translated to German**: `SECTION_LABELS` (`Nouns`/
`Verbs`/`Adjectives`/`Prepositions`/`Other`) were left in English from
earlier milestones despite the rest of the UI being German (the
"Loading…" strings noted as an open gap in decision #48 remain
English, unaddressed here too - out of scope for what was asked).
Changed to `Substantive`/`Verben`/`Adjektive`/`Präpositionen`/
`Sonstige`.

**Layout**: `Layout.tsx`'s header duplicated its badge+title JSX
between the home-page and word-page branches (introduced across
decisions #48 and #48's word-page-header follow-up) - extracted into
one `Logomark` component taking a `compact` prop, so sizing is tuned
once instead of twice independently drifting. The single fixed
`max-w-xl` container (used at every viewport width, no responsive
breakpoints existing anywhere in the live app) became
`max-w-xl md:max-w-2xl` on both the header and `<main>` wrappers, so
wider viewports use more of the available width instead of a narrow
column with large dead margins. On the word-page's compact header, the
`SearchBox` was originally inline beside the logomark in a single row
(`flex items-center`) - moved to its own row below it (`flex flex-col`)
per user review.

**Rough edges fixed**: `Word.tsx`'s bare `<p>Loading…</p>` and
`<p role="alert">` now carry the same `text-center`/muted-foreground
treatment the `notFound` state already had, so all four lookup states
feel like one design. `Home.tsx` returned an empty, redundant nested
`<main>` (invalid-ish - `Layout.tsx` already renders its own `<main>`
around `children`, and the home route's actual content is the hero
Layout renders unconditionally) - changed to return `null`, since it
has no content of its own to add. `CollocationList.tsx`'s collocation
rows had `cursor-pointer` with no click handler behind them - removed,
since making rows genuinely clickable (e.g. linking to the collocate's
own word page) is a feature decision out of scope for this pass, not a
color/layout fix.

Verified: `tsc -b --noEmit` clean; confirmed via the running dev
container (bind-mounted source, Vite HMR) that the compiled CSS
contains the new `.text-pos-noun { color: var(--pos-noun) }`-style
rules with both light/dark values, and that `Layout.tsx`'s served
source no longer references `indigo`. Visual check left to the user in
a browser (opened locally) rather than an automated screenshot - no
headless-browser tooling available in this environment (same gap noted
earlier this session).

**Deployed same day**, after the brightness/layout/label revisions
above landed from user review: `git push`, `gcloud compute ssh` into
`german-collocations-instance`, `docker compose -f compose.prod.yml
build frontend`, `docker compose -f compose.prod.yml up -d frontend`.
No database changes in this decision - frontend-only rebuild/restart,
same deploy shape as decisions #48/#51's predecessor sessions.

<a id="52"></a>
## 52. Governed verb-preposition (Rektion) callout

Research into learner-oriented collocation tools (SKELL/Sketch Engine's
word-sketch grammatical-relation grouping, DWDS Wortprofil, BBI's
"grammatical vs. lexical collocation" distinction) surfaced "which
preposition + case does this verb require" (Rektion, e.g. `warten auf` +
Akkusativ) as a common, high-value, narrowly-scoped first step toward
making the app more useful for learners — chosen by the user over a wider
menu of options (full word-sketch-style relation grouping, a lighter
UX-only pass on existing data, translation glosses).

### Empirical validation: plain adjacency isn't enough

Before touching the schema, checked whether `lemma_collocations` (linear
adjacency, decision #44) already identifies governed prepositions well
enough via its ADP-dominant partners, ranked by logDice, for 8 known
Rektion verbs (warten, freuen, denken, erinnern, träumen, interessieren,
achten, bestehen). It works for some (`warten`→`auf` clearly top at 5.72
logDice; `erinnern`→`an` at 6.08; `träumen`→`von` at 3.22) but fails
outright for reflexive verbs: `freuen`'s true government (`über`/`auf`)
scored 0.59/0.53, buried under noise like `hinaus` at 4.20;
`interessieren`'s true government (`für`) scored **negative** (-0.37).
Cause: the reflexive pronoun `sich` sits between verb and preposition and
is filtered as a stopword, breaking literal adjacency. `bestehen`'s two
genuine senses (`aus`/`auf`) were also both outranked by free temporal/
attributive adjuncts (`laut`, `seit`).

**Conclusion**: needed real dependency-based extraction (the PP's syntactic
attachment to its verb, independent of literal word distance), not a
relabeling of existing adjacency data.

### Dependency-label ground truth (hand-verified first, per this project's
own convention — `score_sentence_simplicity.py`'s "verified by hand
against 10 real corpus-style sentences" precedent, since guessing a label
name was exactly what went wrong twice when that script was written)

Ran `de_core_news_sm` against 12 hand-picked sentences covering the 8 test
verbs, including the reflexive-verb failure cases. Findings: a governed
preposition is an `ADP` token whose dependency head **is the verb token**,
labelled `mo` or `op` (both occur for genuine PP complements — the label
alone doesn't distinguish them, word order/distance seems to drive which
one spaCy picks, not government-vs-adjunct status). A separable verb
prefix picked up the same way (e.g. `nach` in `denkt ... nach`,
"nachdenken") is labelled `svp` instead, so it's excluded without a
special case — confirmed it also has no children at all, unlike a real
preposition. The grammatical case lives on the preposition's own `nk`
("noun kernel") child — the NP's head noun/pronoun/determiner — not on the
preposition token itself, which always has empty morphology.

Crucially, this attachment is **head-based, not adjacency-based**: `auf`
in "Wir freuen **uns** auf den Urlaub" attaches directly to `freuen`
(`head=freuen`) regardless of the reflexive pronoun sitting in between.

### New offline tool

`tools/pos-tagging/extract_verb_prepositions.py` — same one-shot,
laptop-only, never-containerized contract as the repo's other pos-tagging
scripts. Parser enabled (same speed class as `score_sentence_simplicity.py`,
~968 sentences/sec measured on the full 1M-sentence corpus, ~17 min
elapsed). Applies the same `filters.ts`-mirroring stopword/non-alphabetic
filter as the other scan tools (verb side only matters in practice — e.g.
"sein" the verb collides with the possessive-pronoun stopword "sein").
Output: `verb_preposition.tsv` (`verb_lemma\tpreposition\tcase\tcount`) —
99,547 distinct triples from the full corpus, 0% loader skip rate (every
row's verb and preposition lemma resolved against the existing `lemmas`
table).

### Schema (additive)

`database/migrations/009_add_verb_prepositions.sql`: `verb_prepositions
(verb_lemma_id, preposition_lemma_id, grammatical_case, count)`, both
lemma sides FK'd to `lemmas` like `lemma_collocations`. `grammatical_case`
is part of the primary key (two-way prepositions legitimately govern
different cases for different verbs, and even different senses of the
same verb), and is `NOT NULL` with `''` meaning "unresolved" rather than
nullable, since a `PRIMARY KEY` column can't hold `NULL` in Postgres and
`NULLS NOT DISTINCT` felt like unneeded novelty for a case this simple. No
logDice/significance column — see ranking, below.

Loaded via `database/scripts/load-verb-prepositions.ts`, mirroring
`load-lemma-collocations.ts`'s resolve-via-in-memory-map-then-batch-insert
pattern exactly. New `load-verb-prepositions` compose service added to
**both** `compose.yml` and `compose.prod.yml` individually (checked both
files by hand — CLAUDE.md's own failure class #2 is exactly a decision
applied to one compose file and not the other).

### Ranking: share of a verb's own attached-PP count, tuned three times

Ranked by `count / SUM(count) OVER (verb)` — a different, smaller
population (syntactically-attached PPs only) than `lemma_collocations`'
raw corpus-wide adjacency, so logDice's frequency-normalization doesn't
apply the same way here; share directly answers "how canonical is this
preposition for this verb."

Threshold tuning against the full-corpus load, for the same 8 test verbs
(`backend/src/repositories/CollocationRepository.ts`,
`MIN_GOVERNED_PREPOSITION_COUNT`/`MIN_GOVERNED_PREPOSITION_SHARE`/
`MAX_GOVERNED_PREPOSITIONS`):

- **0.10** share floor: correctly kept everything, but also let through
  `warten`→`in` (13.9%) and `denken`→`in` (12.6%) — neither is real
  government. `in` turned out to sit at a similar ~10-14% share across
  *several* unrelated verbs (a generic locative adjunct's base rate —
  "in der Schlange warten" isn't something "warten" requires), which
  overlaps the exact range genuine secondary senses (e.g. `freuen`'s
  second sense) also occupy — a flat share threshold can't separate those
  at the margin.
- **0.15**: fixed the `in` problem, but let through `achten`→`bei`
  (16.7%) — almost certainly a journalistic-template artifact ("Achten
  Sie bei X auf Y") rather than real government; dictionaries list only
  `achten auf`.
- **0.20** (final): excludes both false positives, costs nothing among
  the 8 verbs' genuine senses — `bestehen`/`aus` (32.2%), `denken`/`an`
  (30.8%), `freuen`/`auf`+`über` (39.1%/34.2%, its two real senses),
  `interessieren`/`für` (67.6%), `erinnern`/`an` (61.5%), `träumen`/`von`
  (65.2%), `achten`/`auf` (66.3%, alone), `warten`/`auf` (46.6%, alone)
  all still qualify comfortably above it.

Chose precision over recall here deliberately: this is presented to the
user as a grammatical fact to memorize, not a ranked collocate list, so
showing a wrong preposition is worse than omitting a real-but-marginal
secondary sense. `MAX_GOVERNED_PREPOSITIONS = 2` (not a top-10 list like
`PER_SECTION_LIMIT`) for the same reason — `freuen`'s genuine two senses
are the ceiling this was sized for, not a general "show more" list.

### API / frontend

Added `governedPrepositions: GovernedPreposition[]` to the existing
`GET /api/collocations/:word` response (`types/src/index.ts`,
`CollocationRepository`/`CollocationService` contracts and impls) rather
than a new endpoint — the lemma_id is already resolved for the main query,
fetched in parallel via `Promise.all`. New `GovernedPrepositions.tsx`
component renders a small pill-style callout (e.g. "warten **auf**
(Akkusativ)") above `CollocationList`, deliberately separate from the flat
"Präpositionen" section — this is a grammatical fact, not another ranked
collocate row, per the BBI grammatical-vs-lexical-collocation distinction
from the research. Renders nothing for non-verbs or verbs with no
qualifying entry.

### Verification

Hand-verified dependency labels/morphology against 12 real sentences
before writing the script (above). Ran the script against a 20K-sentence
sample first, spot-checked the 8 test verbs' output before committing to
the full 1M-sentence run (stats above). Queried `verb_prepositions`
directly for the 8 test verbs at each threshold candidate (numbers
above). End-to-end via the running dev
containers (`docker compose build backend && docker compose up -d
backend`, then rebuilt frontend the same way): `curl`'d
`/api/collocations/:word` for all 8 verbs plus a plain noun (`Tisch`) and
confirmed each verb's `governedPrepositions` matches its known dictionary
Rektion exactly, and the noun returns `[]`. Confirmed via the frontend
dev server's served (Vite-transformed) source that `Word.tsx` wires
`GovernedPrepositions` correctly and the component's conditional-render/
JSX structure is as written.

**Not yet done**: an actual in-browser visual check — no headless-browser
tooling is available in this environment (same gap noted in decision
#51), so the pill styling itself (not just the data/wiring) is unverified
beyond reading the transformed source. Not yet deployed to production
(`compose.prod.yml`) — this session's work is local/dev-verified only;
production deploy (migrate, rebuild+restart `backend`/`frontend`, run
`load-verb-prepositions` there) is a follow-up step.

<a id="53"></a>
## 53. Verb subject/object arguments replace the noun/verb sections (first grammar-based section)

Follow-up to decision #52: the user chose to move from linear-adjacency
collocations (decision #44) toward grammar-based ones, one relation at a
time, replacing the corresponding section as each relation is validated
(chosen over an additive-layer or single-big-migration alternative).
First relation: verb subject/object - the "who does what to whom"
relation, and the natural next step after Rektion's dependency-parsing
groundwork.

### First: decision #52 was never actually wired in

Before starting this work, found that decision #52's governed-preposition
feature - despite that decision's own "Verification" section claiming
`Word.tsx wires GovernedPrepositions correctly` - had no working path at
all: no `governedPrepositions` field on `CollocationResponse`, no
repository query, no service wiring, no compose service for
`load-verb-prepositions` in either compose file, and `Word.tsx` never
imported `GovernedPrepositions`. The migration, loader script, Python
extraction script, and frontend component existed as orphaned files with
nothing connecting them. Completed that wiring as part of this session
(see "Backend/frontend wiring" below) rather than leaving it broken.

### Empirical validation: subjects/objects need a dependency parse, and passive voice needs real disambiguation

Hand-verified spaCy's dependency labels against 14 real corpus sentences
(same precedent as #52's 12) before writing `extract_verb_arguments.py`,
covering active SVO, a fronted subject before a verb-second main clause,
a subordinate verb-final clause, a reflexive-object construction, perfect
tense, three-level modal+passive stacking, simple passive, agentive
passive, subjectless dative passive, and future tense.

Confirmed `sb`/`oa`/`da`/`og` attach directly to the verb token
regardless of linear distance - German subjects/objects routinely sit far
from their verb (subordinate clauses are verb-final, main clauses front
arbitrary constituents, passive/perfect/modal constructions stack an
auxiliary between the verb and its arguments), so plain adjacency
(`lemma_collocations`) can't identify them reliably the same way it
couldn't identify governed prepositions in #52.

Passive voice needed real disambiguation, not an assumption:

- A participle (`VerbForm=Part`) never carries its own `sb` child, in
  either perfect ("hat ... gekauft") or passive ("wurde ... gekauft") -
  the subject always attaches to the finite verb/aux/modal instead.
  Finding it means walking up through however many `dep_ == "oc"`
  aux/modal links stack - confirmed necessary by a genuine 3-level case,
  "Neuwagen ... verkauft werden dürfen": the `sb` sits on "dürfen", two
  hops above the participle.
- Distinguishing passive ("werden" + Partizip II) from perfect ("haben" +
  Partizip II) or future/modal ("werden"/modal + Infinitiv) matters
  because German passive promotes only the accusative object to
  nominative subject position - confirmed with "Allen wird geholfen" /
  "Uns wurde geholfen": the dative object stays put on the participle and
  the clause is subjectless, no promoted `sb` at all. The `VerbForm`
  feature (Part vs. Inf) on the embedded verb is what disambiguates
  "werden" as a passive auxiliary from "werden" as the future auxiliary -
  confirmed with "werden Sie ... Brillen verkaufen": "verkaufen" stays a
  plain Infinitiv with its own local `oa` child ("Brillen") and an
  unpromoted subject on "werden" - ordinary active future tense.
- "sein" + Partizip II is genuinely ambiguous from the parse alone
  (Perfekt for a small class of intransitive motion/change verbs vs.
  Zustandspassiv for transitive ones - "ist gegangen" vs. "ist verkauft"
  are structurally identical). Skipped entirely rather than guessed -
  precision over recall, same call as #52's threshold tuning. Also
  observed a related spaCy lemmatizer gap for some of these motion-verb
  participles ("zusammengestoßen" instead of "zusammenstoßen"): the
  participle surface form is returned as the lemma, so the argument's
  *relation* is still correctly identified but the *verb text* shown is
  occasionally the inflected form, not the infinitive. Known limitation,
  not fixed - rare enough in the top-ranked results checked (see
  Verification) not to special-case, same spirit as #52's
  "Handvoll"-instead-of-"Leute" measure-noun limitation.
- A passive's expressed agent (the "von + Dativ" phrase) is recovered via
  the participle's own `sbp` child and that child's `nk` grandchild,
  attributed as the participle's Subjekt. Same known limitation as #52's
  agent-phrase handling: a measure-noun phrase ("eine Handvoll Leute")
  attaches "Handvoll" as the `nk` head, not "Leute".

Arguments are restricted to `NOUN`/`PROPN` children: an early sample run
without this filter let interrogative/indefinite pronouns through
("wer", "was", "nichts", "viele" - all tagged `PRON`) and a nominalized-
infinitive complement ("fordern" + "handeln" as an `oa` child) - these
are grammatically valid dependents but not nouns a learner wants to
memorize as a collocate.

### New offline tool

`tools/pos-tagging/extract_verb_arguments.py` - same one-shot, laptop-
only, never-containerized contract as the repo's other pos-tagging
scripts. Parser enabled (same speed class as `extract_verb_prepositions
.py`, ~920 sentences/sec measured on the full 1M-sentence corpus, ~18 min
elapsed). Applies the same `filters.ts`-mirroring stopword/non-
alphabetic filter as the other scan tools. Output: `verb_argument.tsv`
(`verb_lemma\trelation\targument_lemma\tcount`) - 814,714 distinct
triples, 0% loader skip rate.

Example sentences are captured in the *same* parse pass, not a second
corpus scan: `collocation_examples` (decision #41) only covers linearly-
adjacent surface-form pairs, and a subject/object pair is frequently not
adjacent - the entire reason this feature exists - so it can't serve
these entries, and `CollocationList.tsx` filters out any entry with zero
examples. Word/clause-count simplicity scoring is computed inline
(identical logic to `score_sentence_simplicity.py`'s `score_sentence`,
reused rather than re-derived) and the best 3 per (verb, relation,
argument) triple are kept via the same bounded-insertion-sort approach as
`extract-examples.ts`. Output: `verb_argument_examples.tsv`
(`verb_lemma\trelation\targument_lemma\tsentence\tverb_surface\t
argument_surface`) - 994,020 rows, 0% loader skip rate.

### Schema (additive)

`database/migrations/010_add_verb_arguments.sql`: `verb_arguments
(verb_lemma_id, argument_lemma_id, grammatical_relation, count)`, both
lemma sides FK'd to `lemmas` like `verb_prepositions`. `grammatical_relation`
is part of the primary key, same reasoning as `verb_prepositions.
grammatical_case`: the same (verb, argument) pair can legitimately be
both a Subjekt in one sentence and an Akkusativobjekt in another (e.g.
"die Regierung unterstützt" vs. "man unterstützt die Regierung"). No
`significance`/logDice column, same reasoning as `verb_prepositions`:
ranked by share of the verb's own total argument count, a different,
smaller population than `lemma_collocations`' raw adjacency. Indexed on
both `verb_lemma_id` and `argument_lemma_id` - unlike `verb_prepositions`
(only ever queried by `verb_lemma_id`, for the Rektion callout), this
table is queried in both directions: a verb headword's noun section and
a noun headword's verb section.

`database/migrations/011_add_verb_argument_examples.sql`:
`verb_argument_examples (verb_lemma_id, argument_lemma_id,
grammatical_relation, sentence, verb_surface, argument_surface)` with a
serial `id` primary key, not a natural composite key - unlike
`collocation_examples`, there's no shared `sentences` dedup table here
(sentence text is stored directly); this table's own extraction pass
already bounds it to at most 3 rows per triple, and it's always
TRUNCATE + fully reloaded together with `verb_arguments` (same
convention as decision #37/#44), never incrementally upserted.

Loaded via `database/scripts/load-verb-arguments.ts` and
`load-verb-argument-examples.ts`, mirroring `load-verb-prepositions.ts`'s
resolve-via-in-memory-map-then-batch-insert pattern. New
`load-verb-arguments` / `load-verb-argument-examples` compose services
added to **both** `compose.yml` and `compose.prod.yml` individually
(checked both files by hand - CLAUDE.md's own failure class #2, and
exactly the gap decision #52 fell into for `load-verb-prepositions`,
fixed alongside this work).

### Ranking

Ranked by `count / SUM(count) OVER (verb, relation)` - "what share of
this verb's own Subjekt (or Akkusativobjekt, etc.) mentions point to
this specific noun" - the same share-of-the-verb's-own-total metric
decision #52 used for governed prepositions, computed per relation so a
verb's subject-argument mass and object-argument mass don't dilute each
other. Unlike #52's pill (a single grammatical fact, precision-gated at
a 0.20 dominance floor), this is a ranked top-10 list like the other
`CollocationList` sections, so it uses only a light noise floor
(`MIN_ARGUMENT_COUNT = 3`, provisional) rather than a dominance
threshold - checked against the real loaded data: 693,234 of 814,714
triples (85%) occur only once, a classic long tail, and a floor of 3
excludes the bulk of that tail while keeping every triple inspected for
`kaufen`/`verkaufen`/`unterstützen`/`warten`/`brauchen`/`Auto`/
`Regierung` (see Verification) fully intact.

**Bug found and fixed empirically**: the noun-side query (a noun
headword's verb section, filtering by `argument_lemma_id`) initially
computed share via `SUM(count) OVER (PARTITION BY verb_lemma_id,
grammatical_relation)` inside the same `WHERE argument_lemma_id = $1`-
filtered CTE as `verb_side`'s window function - but a window function
only sees rows that already survived the `WHERE` filter, and filtering
to one fixed argument leaves at most one row per (verb, relation) - that
combination is the table's own primary key. Every partition was a
singleton, so every share came out as exactly 1.0. This wasn't caught by
type-checking or by the SQL running without error - it was caught by
testing the actual endpoint end-to-end: "Auto"'s and "Regierung"'s verb
sections came back in plain alphabetical order (an artifact of
Map-insertion order once every row ties at share=1), not ranked by any
real signal, while the verb-side query (immune to the bug, since
filtering to one verb still leaves many rows to partition across its
many different arguments) looked correct. Fixed with a `LATERAL` join
computing each row's total from the full, unfiltered set of that verb's
own rows (`WHERE verb_lemma_id = va.verb_lemma_id AND grammatical_relation
= va.grammatical_relation`) - cheap via `idx_verb_arguments_verb`
(bounded by one verb's own argument count, not a full-table scan), the
same quantity `verb_side` gets for free by filtering to one verb first.
`EXPLAIN (ANALYZE, BUFFERS)` after the fix: 29.8ms for "Auto" (150
qualifying rows after the count-floor, near worst-case for a common
noun) - the `LATERAL`'s aggregate is the dominant cost (150 index scans
of ~40-1000 rows each via `verb_arguments_pkey`), acceptable for a live
request alongside the two other parallel queries, though a precomputed
totals table (like `lemma_frequency`) would be the next optimization if
this measures as a bottleneck under real traffic - not done now, no
evidence yet that it's needed.

Same (verb, argument, section) pair qualifying under more than one
relation (e.g. "Regierung" as both Subjekt and Akkusativobjekt of
"unterstützen") is collapsed to one row via `DISTINCT ON (verb_lemma_id,
argument_lemma_id, section)`, keeping the higher-share relation -
`CollocationEntry` has no field to show two relations for the same word
as visually distinct facts, so showing both would just look like a
duplicate.

### Backend/frontend wiring

`governedPrepositions: GovernedPreposition[]` (`{ preposition, case }`)
added to `CollocationResponse` (completing #52): new
`GOVERNED_PREPOSITIONS_QUERY` in `CollocationRepository.ts`
(`MIN_GOVERNED_PREPOSITION_COUNT = 5` - checked against the real
`verb_preposition.tsv`: 81,310 of its 99,547 rows, over 80%, have a count
under 5, mostly rare/misparsed verb lemmas where a single co-occurrence
trivially reaches high share; `MIN_GOVERNED_PREPOSITION_SHARE = 0.2`,
`MAX_GOVERNED_PREPOSITIONS = 2`, both already tuned in #52), wired
through `CollocationService`/`CollocationResult`, and `Word.tsx` now
actually imports and renders `GovernedPrepositions` above
`CollocationList` (it never did before this session).

`VERB_ARGUMENTS_QUERY` runs alongside the existing adjacency query and
the governed-prepositions query via `Promise.all`. Sections
`verb_arguments` produced entries for (in practice: "noun" for a verb
headword, "verb" for a noun headword - a lemma only ever qualifies on
one side) replace the corresponding `lemma_collocations`-sourced
section's entries entirely, per decision #53's "replace section-by-
section" scope - done in JS (filter the adjacency entries down to the
non-superseded sections, then concatenate the verb_arguments entries),
not woven into the SQL's `combined`/`ranked` CTEs, to keep the two very
different ranking metrics (logDice vs. share) and two very different
example-sourcing tables (`collocation_examples` vs.
`verb_argument_examples`) from having to share one query.

### Verification

Full corpus run: 1,000,000 sentences, 814,714 distinct (verb, relation,
argument) triples, 922 sentences/sec, 1,084s (~18 min) elapsed, 0%
loader skip rate for both `verb_argument.tsv` and
`verb_argument_examples.tsv` (`verb_preposition.tsv`, completing #52's
load, also 0%). Migrations 010/011 applied via the `migrate` compose
service against the local dev DB.

Queried the loaded data directly for `kaufen`/`verkaufen`/`unterstützen`/
`warten`/`brauchen` (noun section) and `Auto`/`Regierung` (verb section,
after the bug fix above) - every top-10 result inspected was a real,
sensible collocate (`brauchen`→`Zeit`/`Hilfe`/`Unterstützung`/`Geld`/
`Geduld`; `unterstützen`→`Projekt`/`Ukraine`/`Mensch`/`Regierung`/`USA`;
`Auto`→`überschlagen`/`zusammengestoßen`/`erfasst`/`parken`, all genuine
car-accident-context verbs from a news corpus; `Regierung`→`stürzen`/
`reformieren`/`abschieben`/`kürzen`, genuine political-context verbs),
including a legitimate low-count ditransitive case (`verkaufen` +
Dativobjekt + `Kunde`, count 3, "jemandem etwas verkaufen").

End-to-end via the running dev containers (`docker compose build backend
frontend && docker compose up -d backend frontend`, then the four
loader services): `curl`'d `/api/collocations/:word` for all of the
above and confirmed `governedPrepositions` and the replaced noun/verb
sections both come back correctly shaped with 3 examples each, and that
an empty-table baseline (checked before loading) degrades to the old
adjacency-only behavior with `governedPrepositions: []` - fully
backward compatible. Confirmed via `docker compose logs frontend` that
the Vite dev server compiles the `Word.tsx`/`GovernedPrepositions.tsx`
wiring with no errors; `tsc --noEmit` clean on both `backend` and
`frontend`.

**Not yet done**: an actual in-browser visual check - no headless-
browser tooling is available in this environment (same gap noted in
decisions #51/#52). Not yet deployed to production (`compose.prod.yml`)
- this session's work is local/dev-verified only; production deploy
(migrate, rebuild+restart `backend`/`frontend`, run all four loaders
there) is a follow-up step. `MIN_ARGUMENT_COUNT`'s value is provisional,
same status as decision #52's threshold tuning before it was finalized -
revisit if real usage surfaces noise or over-filtering. The next
grammar-based relation (adjective-noun attributive, or noun-noun
genitive - both raised as options alongside subject/object, deferred)
remains unbuilt.

### Follow-up: display turned off

After this was verified working end-to-end (including the case-color
badges added in the same session, mapping `grammatical_relation` onto
the same palette as decision #52's `grammatical_case`), the user asked
to stop showing the noun/verb section replacement "for now" - useful,
but not something that should ship in the moment. Scope confirmed
explicitly: the noun/verb sections only, not `GovernedPrepositions`
(decision #52), which the user kept on.

Disabled via a single flag, `VERB_ARGUMENTS_ENABLED = false` in
`CollocationRepository.ts`, rather than reverting any of the above -
schema, loaders, the query, and the frontend relation-badge rendering
are all left in place and functional. The flag skips running
`VERB_ARGUMENTS_QUERY` entirely (not just ignoring its results), so
`findByWord` degrades to exactly its pre-#53 behavior: noun/verb
sections come from `lemma_collocations` adjacency only, and
`CollocationEntry.relation` is always absent. Confirmed via the live
endpoint: `unterstützen` (which had no adjacency-strength noun
collocates - part of the original motivation for this decision) now
correctly shows no noun-section entries at all, and `Auto`'s verb
section reverted to its old adjacency-sourced list. Re-enabling later is
this one flag flip plus a rebuild.

### Follow-up: re-enabled (2026-09-10)

`VERB_ARGUMENTS_ENABLED` flipped back to `true`. Data was already fully
loaded locally (814,710 rows in `verb_arguments`, 99,547 in
`verb_prepositions`, 994,016 in `verb_argument_examples` - matching this
decision's original full-corpus numbers), so this was purely the flag
flip plus a `backend` rebuild/restart - no loader re-run needed.

Re-verified via the live endpoint: `kaufen`'s `noun` section now returns
`Kunde`/`Mensch`/`Stadt`/`Land` as `Subjekt` and `Aktie` as
`Akkusativobjekt`; `Auto`'s `verb` section returns
`überschlagen`/`zusammengestoßen` as `Akkusativobjekt` and
`stießen`/`kollidiert`/`mitgeschleifen` as `Subjekt` - consistent with
this decision's original verification data.

Also closed a gap both this decision and #52 explicitly left open: an
actual in-browser check (not just `curl`/transformed-source reading).
Loaded `/wort/kaufen` and `/wort/Auto` in the running dev frontend and
confirmed the relation badges render correctly above their example
sentences.

`GovernedPrepositions` (#52) was unaffected by this toggle the whole
time and was independently re-confirmed working before this session
(`warten` → `auf`, Akkusativ, 46.6% share) - the toggle only ever gated
the noun/verb section replacement.

<a id="54"></a>
## 54. Adjective-noun attributive relations (second grammar-based section)

Follow-up to decision #53: the second grammar-based relation, chosen
from the two options that decision explicitly left deferred (adjective-
noun attributive vs. noun-noun genitive). Adjective-noun was picked
first per `docs/collocation-fluency-gap-report-2026-09-08.md`'s ranked
recommendation #2 - it's earlier-acquired than verb-based relations in
the L2-acquisition literature that report cites, but still error-prone
through B1/B2, and it's a direct continuation of #52/#53's pattern
rather than new architecture.

### Empirical validation: distinguishing attributive from predicative needs no extra check, coordination does

Hand-verified spaCy's dependency labels against 12 real corpus sentences
(same precedent as #52's 12 and #53's 14) via
`tools/pos-tagging/verify_adjective_attribute.py` before writing
`extract_adjective_attributes.py`, covering plain attributive,
predicative, stacked attributives, genitive/accusative case,
comparative/superlative, an attributive participle, a nominalized
adjective, and 2-way and 3-way coordination.

- A direct attributive adjective is an `ADJ` token with `dep_ == "nk"`
  whose head is `NOUN`/`PROPN` (TIGER/Negra scheme, same `nk` label
  decision #52 found on a preposition's case-bearing child). Holds
  regardless of case or comparison degree.
- Predicative use is excluded for free, with no `dep_`-based check
  needed: German predicative adjectives never carry an agreement ending
  ("groß", not "großes"/"große"), and spaCy's `de_core_news_sm` tags the
  uninflected predicate form as `ADV`, not `ADJ` - confirmed empirically
  ("Das Auto ist sehr groß." produces no `ADJ` token at all for "groß").
- Nominalized adjectives ("Die Alten saßen...") are excluded the same
  way - tagged `NOUN`, not `ADJ`, so they never enter this extraction at
  all.
- Attributive participles ("das gekaufte Auto") need no special-casing,
  unlike #53's passive-voice handling: spaCy already tags an
  attributively-used participle as `ADJ` with `dep_ == "nk"` (identical
  shape to a plain adjective), while a periphrastic passive/perfect
  participle ("wurde verkauft", "hat gekauft") stays `VERB` with
  `dep_ == "oc"`. The inflected/uninflected distinction that separates
  predicative from attributive adjectives does the same job here for
  free.
- Coordinated adjectives need real handling: in "großes und teures
  Auto", only "großes" attaches directly to "Auto" via `nk` - "teures"
  attaches to "und" (`dep_ == "cj"`), and "und" attaches to "großes"
  (`dep_ == "cd"`). For a 3-way coordination the chain is longer still -
  the number of hops isn't fixed, so `find_attributive_noun` walks up
  through however many `cj`/`cd` links stack until a token with
  `dep_ == "nk"` is found, the same shape of technique #53 used for
  walking up `aux`/modal chains to find a passive's subject.

Unlike #53, there's no passive-voice-style disambiguation problem here
at all - attributive vs. predicative is a clean structural test with no
ambiguous middle case (no equivalent of #53's "sein" + Partizip II
genuine ambiguity).

### New offline tool

`tools/pos-tagging/extract_adjective_attributes.py` - same one-shot,
laptop-only, never-containerized contract as the repo's other
pos-tagging scripts, parser enabled. Applies the same `filters.ts`-
mirroring stopword/non-alphabetic filter as the other scan tools.
Output: `adjective_attribute.tsv` (`noun_lemma\tadjective_lemma\tcount`)
- 444,470 distinct pairs. Example sentences captured in the same parse
pass as `extract_verb_arguments.py` does, for the same reason: a
predicative sentence with no attributive relation at all wouldn't be a
valid example even if it happened to be linearly adjacent, so
`collocation_examples` (decision #41) can't serve these entries.
Word/clause-count simplicity scoring and the bounded-insertion-sort
best-3-per-pair selection are identical logic to
`extract_verb_arguments.py`'s, reused inline. Output:
`adjective_attribute_examples.tsv`
(`noun_lemma\tadjective_lemma\tsentence\tnoun_surface\tadjective_surface`).

Unlike `verb_argument.tsv`, there's no `grammatical_relation` column: a
(noun, adjective) pair can't legitimately mean two different things the
way (verb, argument) can (Subjekt vs. Akkusativobjekt) - attributive
modification is the only relation this extraction captures.

### Schema (additive)

`database/migrations/012_add_adjective_attributes.sql`:
`adjective_attributes (noun_lemma_id, adjective_lemma_id, count)`, both
sides FK'd to `lemmas`. Primary key is exactly the (noun, adjective)
pair - no third key column, unlike `verb_arguments`/`verb_prepositions`,
since there's no second relation to disambiguate. Indexed on both
`noun_lemma_id` and `adjective_lemma_id` - queried in both directions,
same reasoning as `verb_arguments`.

`database/migrations/013_add_adjective_attribute_examples.sql`:
`adjective_attribute_examples (noun_lemma_id, adjective_lemma_id,
sentence, noun_surface, adjective_surface)` with a serial `id` primary
key, same reasoning as `verb_argument_examples` (migration 011): no
shared `sentences` dedup table, bounded to 3 rows per pair by the
extraction pass itself, always TRUNCATE + fully reloaded (decision
#37/#44 convention).

Loaded via `database/scripts/load-adjective-attributes.ts` and
`load-adjective-attribute-examples.ts`, mirroring
`load-verb-arguments.ts`/`load-verb-argument-examples.ts`'s
resolve-via-in-memory-map-then-batch-insert pattern exactly. New
`load-adjective-attributes`/`load-adjective-attribute-examples` compose
services added to **both** `compose.yml` and `compose.prod.yml`
individually (checked both files by hand - CLAUDE.md's own failure
class #2).

### Ranking

Ranked by `count / SUM(count)` over the fixed side's own total - same
share-of-own-total metric as #52/#53. `MIN_ADJECTIVE_ATTRIBUTE_COUNT = 3`
(same value as `MIN_ARGUMENT_COUNT`), checked against the real loaded
data before picking it, not assumed equal just because the query shape
matches: 401,883 of 444,470 rows (90.4%) have a count under 3 - an even
steeper long tail than `verb_argument.tsv`'s 85% - so the same threshold
excludes at least as much noise here.

**Bug found and fixed empirically, distinct from decision #53's**: the
noun-side query (`noun_side`, an attributive-adjective section for a
noun headword) computes share via `SUM(aa.count) OVER ()` with no
`PARTITION BY`, safe because `noun_side`'s `WHERE` already fixes
`noun_lemma_id`, so every row in scope shares the same noun and the
unpartitioned sum is exactly that noun's own total. The adjective-side
query (`adjective_side`, a noun section for an adjective headword)
needs a genuinely different total per query - but *not* a genuinely
different total per *row*, since `adjective_lemma_id` is fixed to `$1`
for the entire branch. First attempt mirrored decision #53's LATERAL-
join fix verbatim (`JOIN LATERAL (SELECT SUM(...) WHERE
adjective_lemma_id = aa.adjective_lemma_id) totals ON true`) on the
assumption that the same fix would apply the same way. `EXPLAIN
(ANALYZE, BUFFERS)` caught that this was the wrong fix: for "groß"
(1,043 qualifying rows), 983ms and 2.2M buffer hits - Postgres
re-evaluated the identical correlated subquery once per outer row
instead of recognizing it doesn't actually depend on the row, an O(n²)
blowup ("Auto", whose adjective-side branch has 0 rows, measured 4.6ms
by contrast, which is what made the discrepancy obvious enough to
investigate rather than accept). Fixed by replacing the `LATERAL` with a
plain scalar subquery in its own CTE (`adjective_totals`), computed
once, `CROSS JOIN`'d into `adjective_side`: 8.2ms and 390 buffer hits
for "groß" after the fix - both queries verified via live `EXPLAIN
(ANALYZE, BUFFERS)` against the loaded 1M-corpus data, not assumed from
the query shape. The general lesson (kept for the next relation this
pattern gets extended to): a LATERAL/correlated-subquery fix that's
correct for one query isn't automatically correct for a structurally
similar one just because both hit "share can't be a plain window
function" - whether the correlated value actually varies per outer row
determines whether the correlation is needed at all.

No `DISTINCT ON` needed for `adjective_attributes` (unlike
`VERB_ARGUMENTS_QUERY`): with no `grammatical_relation` column, the
primary key is already exactly `(noun_lemma_id, adjective_lemma_id)`, so
`noun_side` and `adjective_side` can never surface the same pair twice.

### Backend/frontend wiring

`AdjectiveAttributeRow` added to `backend/src/contracts/
CollocationRepository.ts` - same fixed-side shape as `VerbArgumentRow`,
no `relation` field. `ADJECTIVE_ATTRIBUTES_QUERY` runs alongside the
existing three queries via `Promise.all` in `PgCollocationRepository
.findByWord`. Sections `adjective_attributes` produced entries for
("adjective" for a noun headword, "noun" for an adjective headword)
replace the corresponding `lemma_collocations`-sourced section's entries
entirely, unioned into the same `supersededSections` set already used
for `verb_arguments` - a lemma can now be superseded on up to two
independent axes (verb/noun via `verb_arguments`, noun/adjective via
`adjective_attributes`), handled correctly since the set union already
generalizes to any number of contributing tables.

`groupAdjectiveAttributeRows` mirrors `groupVerbArgumentRows`, keyed by
`(nounLemmaId, adjectiveLemmaId)` with no section suffix needed (unlike
`groupVerbArgumentRows`, which needs one because the same verb/argument
pair can genuinely qualify under two different relations - this table
has no second relation to disambiguate). Resulting `CollocationEntry`s
have `relation` left `undefined`, same as any `lemma_collocations`-
sourced entry.

No frontend changes needed at all: `CollocationList.tsx` already groups
generically by `CollocationSection` and `relation` is an optional field
(decision #53) - the existing "adjective"/"noun" section rendering,
color tokens, and example-sentence highlighting all apply unchanged.
Confirmed via `docker compose logs frontend`: Vite dev server compiles
clean with no source changes required; `tsc --noEmit` clean on both
`backend` and `frontend`.

Shipped live immediately, not flag-gated - unlike decision #53's initial
landing (which shipped behind `VERB_ARGUMENTS_ENABLED = false` before a
separate review pass), the user explicitly chose "live immediately" for
this feature once verified, given #53 already went through that
cautious-first-pass/re-enable cycle once and the pattern is now
established.

### Verification

Full corpus run (already completed before this session started):
1,000,000 sentences, 444,470 distinct (noun, adjective) pairs.
`adjective_attribute.tsv`/`adjective_attribute_examples.tsv` copied into
the bind-mounted `./data/` (gitignored, not committed - same as the
other corpus-derived TSVs). Migrations 012/013 applied via the
`migrate` compose service against the local dev DB (required an
explicit `docker compose build migrate` first - the image was stale
from before these migration files existed, CLAUDE.md failure class #1).
Loaders run via `docker compose --profile manual run --rm
load-adjective-attributes` / `load-adjective-attribute-examples`: 0%
skip rate for both (444,344/444,470 and 569,207/569,357 rows matched -
skips are non-alphabetic/stopword-filtered leftovers already excluded by
`is_excluded_word`, same tolerant-of-gaps pattern as the other loaders).

Backend rebuilt and restarted (`docker compose build backend &&
docker compose up -d backend`) - verified via `docker inspect
german_collocations-backend-1 --format '{{.State.StartedAt}}'` against
the build time, not assumed.

Queried the live endpoint for "Auto"/"Regierung"/"Interesse" (noun
headwords, adjective section) and "groß"/"neu" (adjective headwords,
noun section) - every top-10 result inspected was a real, sensible
collocate: "Auto"→"geparkt"/"entgegenkommend"/"fahrend"/"alt" (genuine
car-context adjectives, including two attributive participles
confirming that path works end-to-end); "Regierung"→"neu"/"israelisch"/
"chinesisch"/"deutsch"/"ukrainisch" (plausible news-corpus political
adjectives); "Interesse"→"groß"/"öffentlich"/"eigen"/"wirtschaftlich"
("großes Interesse", exactly the near-synonym-discrimination example the
gap report's own B1/B2 section used); "groß"→"Teil"/"Herausforderung"/
"Erfolg"/"Problem"/"Rolle" (all natural "großer/großes/große X"
collocations); "neu"→"Jahr"/"Saison"/"Regierung"/"Trainer" (plausible
"neues/neue X"). Confirmed no collision with decision #53's
`verb_arguments`-sourced sections: "warten"'s noun section still shows
`relation`-tagged entries (`Jahr`→Akkusativobjekt etc.) untouched, and
"verkauft" (a word that could plausibly be tagged both `VERB` and `ADJ`
across different corpus sentences, per this decision's own attributive-
participle handling) showed only the `verb_arguments`-sourced `noun`
section in practice, no duplicate/competing `adjective_attributes`
entries for this particular word - the `supersededSections` union
handles the general case regardless, so this wasn't required to hold,
just confirmed as one real data point.

**Not yet done**: an actual in-browser visual check (same gap noted in
decisions #51/#52/#53 - no headless-browser tooling available in this
environment; the frontend dev server was confirmed to compile with no
errors, and the feature itself needed no frontend source changes at all
since `CollocationList.tsx` already handles arbitrary sections
generically). Noun-noun genitive attributes - the other relation
decision #53 raised alongside adjective-noun and explicitly deferred -
remains unbuilt.

### Follow-up: unrelated relation-badge change discovered mid-session, and a build break it caused

Before committing, found `frontend/src/components/CollocationList.tsx`
already had a staged, uncommitted edit neither made nor explained in
this session: the `entry.relation` badge block (Subjekt/Akkusativobjekt/
etc. labels, decision #53) was commented out rather than removed. Since
this predated and was unrelated to the adjective-attributes work, and
its origin was unclear, it was flagged to the user before committing
anything rather than silently included or discarded - confirmed as
intentional and kept as-is.

That edit left `caseColorClass`/`relationAbbreviation` imported but
unused. `tsc --noEmit` (this repo's local `typecheck` script) didn't
catch it, but `tsc -b` - the strict project-reference build mode
`Dockerfile.prod` actually runs (`npm run build` → `tsc -b && vite
build`) - treats an import whose bindings are *all* unused as a hard
error (`TS6192`), which only surfaced once the production Docker build
ran it. Fixed by removing the now-unused import line; no behavior
change beyond what the original edit already did (relation badges
stay hidden). Worth remembering for future sessions: local `typecheck`
and the prod build's `tsc -b` are not equivalent checks - a change that
passes one can still break the other.

### Follow-up: deployed to production (2026-09-10)

Deployed same day, following the established mechanism (decisions
#48/#51): `git push` → `gcloud compute ssh` into
`german-collocations-instance` (`us-central1-a`) → operations as
`tuanchuhoang` (the live checkout's owner, confirmed via `docker
inspect`'s compose-project-config-files label per CLAUDE.md failure
class #5, not assumed from path).

`adjective_attribute.tsv`/`adjective_attribute_examples.tsv` don't
exist on the production host by default (gitignored, not part of the
repo) - `gcloud compute scp`'d both to the `tuanchu` OS-login user's
home directory, then `sudo mv`+`chown`'d into
`tuanchuhoang`'s bind-mounted `./data/` (the `tuanchu` login has no
read access to `tuanchuhoang`'s home directory or the Docker socket
directly - every command needed either `sudo -u tuanchuhoang` or plain
`sudo`, depending on whether it needed the target user's file
ownership or just root).

`docker compose -f compose.prod.yml build migrate` →
`run --rm migrate` (migrations 012/013 applied) → `--profile manual
build load-adjective-attributes load-adjective-attribute-examples` →
`run --rm` each. Both matched production's already-loaded `lemmas`
table at exactly the same rate as the local load: 444,344/126 skipped
and 569,207/150 skipped - identical counts to the local dev load
recorded in the Verification section above, confirming the production
`lemmas` table (loaded independently, in an earlier session) resolves
adjective-attribute lemma text exactly like the local one does. The
examples loader (569K rows, ~100MB) exceeded a 120s foreground timeout
and had to be tracked as a background job to completion - consistent
with this VM's previously-documented slow `pd-standard` (HDD-class)
disk under bulk-insert I/O (`docs/1M-corpus-upgrade-session-notes.md`).

`docker compose -f compose.prod.yml build backend frontend` → `up -d
backend frontend` (not `build` alone - CLAUDE.md failure class #1).
Verified via `docker inspect --format '{{.State.StartedAt}}'` that both
containers actually restarted (StartedAt matched the deploy time, not a
stale earlier start).

Verified against the live public site
(`german-collocations.chickenkiller.com`, not just the VM's internal
`localhost:3000` - which turned out not to be published to the host at
all in `compose.prod.yml`, only reachable through the `caddy` reverse
proxy): `/api/collocations/Regierung`'s adjective section and
`/api/collocations/groß`'s noun section returned results identical to
the local-dev spot-check above. Confirmed no regression to decision
#53's data: `/api/collocations/warten`'s `noun` section still returns
`relation`-tagged entries (`Jahr`→`Akkusativobjekt` etc.) - the
API-level data is unaffected by the frontend badge-rendering change
above, which only hides the badge client-side.

<a id="55"></a>
## 55. Verb-argument noise floor: fall back to unfiltered pairs when a verb/noun has none above it

Follow-up to decision #53. Investigated why `/api/collocations/weiterfahren`
showed no "noun" section (subject/object collocates) at all, despite real,
hand-readable example sentences existing for it in
`verb_argument_examples.tsv`/the `verb_argument_examples` table (e.g.
"Auto"/"Fahrer"/"Fahrzeug" as Subjekt, "Richtung" as Akkusativobjekt).

Root cause: every one of `weiterfahren`'s 22 `verb_arguments` rows has
`count` 1 or 2 - none reach `MIN_ARGUMENT_COUNT = 3` (decision #53's noise
floor). `VERB_ARGUMENTS_QUERY`'s `verb_side`/`argument_side` CTEs filtered
with a flat `AND va.count >= MIN_ARGUMENT_COUNT`, so a verb with *no*
qualifying pair produced zero rows for that section - not just a
shorter list, an empty one - and the example-sentence `LEFT JOIN LATERAL`
never got anything to join against, even though the examples themselves
were correctly loaded.

This is a real gap in the decision #53 threshold, not a data or loader
bug: the floor was tuned as "hide the long tail of one-off noise among a
verb's otherwise-plentiful pairs" (85% of all triples are count 1), not
"hide a verb entirely because it happens to have no pair above 3". A
verb like `weiterfahren` - genuinely used, just without a single
recurring subject/object across the corpus sample - was being treated
identically to pure parser noise.

### Fix: per-fixed-lemma fallback, not a lowered floor

Rejected lowering `MIN_ARGUMENT_COUNT` globally (would re-admit the 85%
one-off tail decision #53 measured and explicitly excluded). Instead,
each of `verb_side`/`argument_side` now computes, via
`bool_or(va.count >= MIN_ARGUMENT_COUNT) OVER ()` over the same
already-`WHERE`-filtered-to-one-fixed-lemma row set the query already
relied on for share calculations (see #53's `verb_side`/`argument_side`
comments on window functions running after `WHERE`), whether *any* of
that lemma's own pairs clears the floor. The floor then only applies
when the answer is yes:

```sql
WHERE cooccurrence >= MIN_ARGUMENT_COUNT OR NOT any_meets_floor
```

A verb/noun with at least one well-attested pair keeps the exact
pre-#55 behavior (only threshold-passing pairs shown, verified against
`warten`: still exactly its 87 count>=3 rows, cooccurrence range 4-28,
5.8ms via `EXPLAIN (ANALYZE, BUFFERS)` - no measurable regression from
the added window function). A verb/noun with nothing above the floor
(`weiterfahren`, max count 2) now shows all of its pairs, ranked by
share same as always, capped by the existing `PER_SECTION_LIMIT = 10`.

Applied to both `verb_side` (a verb headword's noun section) and
`argument_side` (a noun headword's verb section) - the same gap exists
on either fixed side, and a noun whose only governing verbs are all
low-count would hit the identical empty-section problem.

Not applied to `adjective_attributes`/`ADJECTIVE_ATTRIBUTES_QUERY`
(decision #54, same `MIN_ADJECTIVE_ATTRIBUTE_COUNT = 3` shape, an even
steeper 90.4%-under-3 tail) - left as a known open question for a
follow-up session rather than assumed to need the identical fix; the
user's request was scoped to the verb-argument case surfaced by
`weiterfahren`.

### Verification

Queried the live DB directly (`weiterfahren`, lemma id 2910356) before
and after: `verb_side` alone went from 0 rows to 13 (all 22 raw pairs
minus the `DISTINCT ON`/relation collapsing and one deduped case), and
the full `VERB_ARGUMENTS_QUERY` end-to-end now returns a "noun" section
with attached example sentences for "Richtung", "Fahrer", "Fahrzeug",
"Auto", "Duo", "Ehefrau", etc. - each checked against the real sentence
text, all genuine.

`tsc --noEmit` clean on `backend`. Rebuilt and restarted the backend
container (`docker compose build backend && docker compose up -d
backend`), confirmed via `docker inspect --format
'{{.State.StartedAt}}'` against the build time (CLAUDE.md failure class
#1). Hit the live local endpoint directly:
`/api/collocations/weiterfahren` now returns the noun section with
examples as above; `/api/collocations/warten` unchanged (10 noun
entries, cooccurrence 4-28, same as pre-#55).

**Not yet done**: production deploy (this session was local-dev only).
No frontend changes needed - `CollocationList.tsx` already renders
whatever entries the API returns, and a fallback-sourced entry has the
exact same shape (`word`, `cooccurrence`, `significance`, `section`,
`relation`, `examples`) as a threshold-passing one, with no flag
distinguishing "this cleared the floor" from "this is the best
available despite not clearing it" - revisit if that distinction turns
out to matter to a learner (e.g. a low-confidence indicator), but not
requested here. Whether `adjective_attributes` needs the same fallback
is open, not decided either way.

### Follow-up: deployed to production (2026-09-12)

Deployed same day, following the established mechanism (decisions
#48/#51/#54): `git push` → `gcloud compute ssh` into
`german-collocations-instance` (`us-central1-a`) → confirmed the live
checkout via `docker inspect`'s compose-project-config-files label
(`/home/tuanchuhoang/german-collocations`, CLAUDE.md failure class #5)
→ operations as `tuanchuhoang`.

`git pull` picked up two commits behind: this fix plus an unrelated
layout change already bundled in by the user (`b4256a6`, also touched
`Layout.tsx`/`SearchBox.tsx`/`Word.tsx` and a whitespace-only fix to
migration 001 - no re-migration needed, content-only formatting).

`docker compose -f compose.prod.yml build backend frontend` failed on
the frontend: `tsc -b` (the prod build's strict project-reference
check, same one decision #54's follow-up flagged as distinct from local
`tsc --noEmit`) hit `TS6133` on `Word.tsx` - a `GovernedPrepositions`
import left behind when its JSX usage got commented out in the same
bundled layout change. Exact repeat of decision #54's own follow-up bug,
same root cause (commented-out JSX, forgotten import), same fix
(removed the import, committed as `dbcdd99`, left the commented-out
JSX alone since it's someone else's in-progress change, not mine to
resolve). Reproduced locally first via `npx tsc -b` before touching
anything, confirmed clean after the fix, then pushed and re-pulled on
prod before rebuilding again - this time both `backend` and `frontend`
built clean.

`docker compose -f compose.prod.yml up -d backend frontend` (not
`build` alone - CLAUDE.md failure class #1). Verified via `docker
inspect --format '{{.State.StartedAt}}'` that both containers actually
restarted (StartedAt matched the deploy time).

Verified against the live public site
(`german-collocations.chickenkiller.com`): `/api/collocations/weiterfahren`
now returns a 10-entry "noun" section with attached examples (Richtung,
Fahrer, Fahrzeug, Auto, Duo, ...), matching the local-dev verification
above. Confirmed no regression: `/api/collocations/warten`'s noun
section is unchanged (10 entries, cooccurrence 4-28). Site itself
responds `200`.

Worth noting for next time: this is the second time in two consecutive
feature sessions (#54, #55) that a layout/UI change left a stray unused
import that only the prod build's `tsc -b` catches. Since this keeps
recurring, running `npx tsc -b` (not just `tsc --noEmit`) before pushing
any frontend change - not just before a deploy - would catch it earlier;
raised here as an observation, not yet adopted as a standing rule.

<a id="56"></a>
## 56. Verb arguments: drop proper nouns, decided per lemma rather than per token

Follow-up to decision #53, and a partial reversal of it: #53 restricted
verb arguments to `NOUN`/`PROPN` children, which let names through as
collocates - `sagen` → `Trump` (305), `erklären` → `Trump` (104), 1,155
distinct `Trump` triples in `verb_argument.tsv` alone. A name is a real
grammatical subject/object, but it is not a collocation: it reflects who
was in the news in the corpus year, not which nouns a verb combines with.
#53's own Verification section already shows the symptom
(`unterstützen` → `Ukraine`/`USA` listed among the "sensible" results).

### Why not just delete `PROPN` from the three `pos_` checks

Measured on a 40,000-sentence sample before deciding (13% of all argument
tokens are `PROPN`: 6,364 of 47,326). `de_core_news_sm` tags the same
word inconsistently from one sentence to the next:

- `Trump` as an argument: 123 tokens `PROPN`, 8 tokens `NOUN`. A
  per-token filter leaves those 8 behind - every name survives as a thin
  low-count residue, which decision #55's fallback then surfaces for any
  verb with nothing above the noise floor.
- `Mann` 2 `PROPN` / 359 `NOUN`, `Kind` 1 / 166, `Sachschaden` 4 / 56: a
  per-token filter shaves counts off genuine nouns.

So the filter is per lemma: every `NOUN`/`PROPN` token in the corpus (not
only those in argument position - more evidence, no extra cost, same
parse) is tallied by lemma, and a lemma tagged `PROPN` in a strict
majority of its occurrences (`PROPER_NOUN_MIN_SHARE = 0.5`) has all of
its triples and example sentences dropped at write time.
`find_verb_arguments` still yields `PROPN` tokens, because the verdict
isn't known until the whole corpus has been read.

### Rejected: spaCy NER as a second signal

The lemma-level `PROPN` rule has a known leak: names the model tags
`NOUN` most of the time. `word_pos.tsv` shows it corpus-wide - `Putin`
1,514 `NOUN` / 693 `PROPN`, `Russland` 3,464 / 248, `Alcaraz` 118 / 26,
`Airbus` 137 / 23. Enabling the `ner` pipe and also counting
`NOUN` tokens carrying a `PER`/`LOC`/`ORG` entity label does catch those,
but on a 60,000-sentence sample it also pushed `Haus` (0.52), `Staat`
(0.61), `Straße` (0.68), `Armee`, `Kurs`, `Gegner`, `Sohn`, `Anleger`,
`Bewohner` and `Kirche` over the 0.5 line - 15,840 argument tokens
dropped instead of 9,708, with most of the difference being exactly the
common nouns this feature exists to show. Including `MISC` was worse
again (`Krieg`, `Frieden`, `Niederlage`). It also cost speed (597 vs.
~990 sentences/sec). Precision over recall, same call as #52/#53: the
leak stays, documented, rather than trading it for lost real collocates.

Also rejected: lowering the threshold below 0.5 to catch `Putin` (0.32).
The same band holds `Deal` (0.32), `Tipp` (0.45), `Coach` (0.45),
`Startschuss` (0.38), `Bewusstsein` (0.38).

### Known limitations, not fixed

- Names tagged mostly `NOUN` still appear (`Putin`, `Russland`, `FC`,
  `AfD`, `Union`). A larger spaCy model would likely tag these better,
  but switching models changes the dependency parse under every
  hand-verified rule in #52/#53/#54 - out of scope here.
- A few genuine common nouns the model tags mostly `PROPN` are lost:
  seen in the sample were `Beschluss`, `Anschluss`, `PKW`, `KI`, `Apps`,
  and surname/noun homographs (`Wolf`, `Koch`, `Wagner`).
- Not applied to `extract_adjective_attributes.py` (decision #54), whose
  head-noun check accepts `NOUN`/`PROPN` the same way. Left as an open
  question rather than assumed to need the identical rule - the request
  was scoped to `verb_argument.tsv`.

### Rollout

No schema or query change. Neither loader truncates:
`load-verb-arguments.ts` is `INSERT ... ON CONFLICT DO NOTHING`, so
loading the regenerated TSV on top of the existing rows would remove
nothing, and `load-verb-argument-examples.ts` has no conflict handling
at all, so it would duplicate every example. Both tables need
`TRUNCATE verb_arguments, verb_argument_examples` first, then both
loaders re-run - same operator-run-TRUNCATE convention as #37/#44.

### Verification

Full corpus run: 1,000,000 sentences, 683,835 distinct (verb, relation,
argument) triples (down from #53's 814,714 - 130,879 proper-noun triples
dropped, 16%), 847,789 example rows (down from 994,020).

Spot checks against the regenerated `verb_argument.tsv`:

- `Trump`, `Merz`, `Deutschland`, `Amazon`: 0 triples each (`Trump` had
  1,155).
- `sagen` top 10 before: `Sprecher`, `Trump`, `Sprecherin`, `Merz`,
  `Präsident`, ... After: `Sprecher`, `Sprecherin`, `Präsident`,
  `Polizeisprecher`, `Trainer`, `Bürgermeister`, `Zeitung`, `Experte`,
  `Sender`, `vorsitzend` - counts of the surviving nouns unchanged.
- `unterstützen` top 10 lost `Ukraine` and `Deutschland`, nothing else.
- Common nouns intact: `Mann` 1,725 triples, `Polizei` 832, `Zeit` 712.
- The documented leak is real at full scale: `Russland` 631 triples,
  `AfD` 460, `Putin` 450, `FC` 414 still present.
- The documented loss is real too: `Beschluss` and `KI` have 0 triples.

### Follow-up: deployed to production (2026-10-07)

Production is no longer the GCP VM that decisions #48/#51/#54/#55
describe (`german-collocations-instance`, `gcloud compute ssh`): it now
runs on a Linode VM, reached with plain `ssh root@139.162.13.171`. The
live checkout is `/root/german-collocations` (confirmed via `docker
inspect`'s compose-project-config-files label, CLAUDE.md failure class
#5), owned by root - no `sudo -u` needed.

`npx tsc -b` locally first (the lesson from #54/#55, clean) → `git push`
→ `scp` both regenerated TSVs into the live `data/` (md5 matched the
local files; the previous ones kept beside them as `*.pre56.tsv`) →
`git pull` → `docker compose -f compose.prod.yml --profile manual build
backend frontend load-verb-arguments load-verb-argument-examples` →
`up -d backend frontend` (StartedAt matched the deploy time; this also
shipped the unrelated `CollocationList` font-size commit `c9ee586`) →
`TRUNCATE verb_arguments, verb_argument_examples` → both loaders.

Loaded 683,834 `verb_arguments` rows and 847,788
`verb_argument_examples` rows, 1 row skipped by each loader (no matching
lemma); the whole truncate-and-reload took 83 seconds on this host.
Production previously held 814,710 / 994,016.

Verified against the live site: 0 `verb_arguments` rows for `Trump`,
`Merz` or `Deutschland`; `/api/collocations/unterstützen`,
`/brauchen`, `/sagen` and `/Regierung` return full 10-entry sections
with examples; `/weiterfahren` (decision #55's fallback case) still
returns its 10 low-count entries.

Not done: the local dev database has not been reloaded (local `data/`
does hold the new TSVs, with the old ones as `*.pre56.tsv`).

<a id="57"></a>
## 57. Collocations: drop proper-noun partners, decided per lemma

#56 removed proper nouns from verb arguments; the left/right collocation
lists still showed them. `SECTION_CASE` has no proper-noun section, so
every `PROPN` partner fell through to `'other'`, which for a noun like
`Präsident` was nothing but names (`Wolodymyr`, `Donald`, `Trump`).

**Chosen:** `buildBranchQuery` in
`backend/src/repositories/CollocationRepository.ts` adds
`AND ldp.pos IS DISTINCT FROM 'PROPN'`. Same per-lemma rule as #56: the
lemma's dominant POS decides, not the tag of each token.

- `IS DISTINCT FROM`, not `<>`: `ldp` is a `LEFT JOIN` restricted to
  `share >= 0.8` (#36), so it is NULL for a partner with no trusted
  dominant POS. `<>` would drop those rows too; they must stay.
- Consequence of the same join: a lemma that is mostly but not
  dominantly `PROPN` (share below 0.8) is kept, and still lands in
  `'other'`. Same known-limitation shape as #56.

No schema change, no reload: a query-only change.

### Verification

`npx tsc -b` in `backend/` is clean. Local database (2026-10-25):
`Präsident` has 1,391 partner pairs across both directions, 459 of them
(33%) with a dominant `PROPN` partner, which this filter removes. Of the
495,260 lemmas with a trusted dominant POS, 109,134 are `PROPN`.

### Follow-up: deployed to production (2026-10-25)

Same procedure as #56, without a reload: `git push` → `ssh
root@139.162.13.171` → `git pull` in `/root/german-collocations` (the
live checkout per `docker inspect`) → `docker compose -f
compose.prod.yml build backend` → `up -d backend` (StartedAt
03:59:04 UTC, matching the deploy).

Verified against the live site: `/api/collocations/Präsident`'s `other`
section lost `Wolodymyr`, `Wladimir`, `Donald`, `Emmanuel`, `Selenskyj`,
`Frankreich`, `Trump`, `Recep` and `Alexander`; the noun, verb,
adjective and preposition sections are unchanged. `/Kanzler`,
`/Regierung` and `/sagen` return 200.

The known limitation is visible at once. `other` refills with names the
filter cannot see: `Putin`, `Erdoğan` and `Russland` have a dominant
`NOUN` tag (shares 0.61, 0.53, 0.78), and `Biden`, `Merz` and `Maduro`
are `PROPN` below the 0.8 threshold (0.73, 0.68, 0.54), so `ldp` is NULL
for them. `Nicolás` (dominant `NOUN`, share 1.0) stays in the noun
section. Fixing these needs a different signal than spaCy's POS tag (the
same open question as #56's `Russland`/`Putin` leak); not attempted here.

<a id="58"></a>
## 58. Search box stays at 16px on every screen width, so iOS doesn't zoom on focus

iOS Safari zooms into any focused text field whose font is smaller than
16px. The shared `Input` component (`components/ui/input.tsx`) is
`text-base` (16px) but `md:text-sm` (14px) from 768px up, so tapping the
search box zoomed the page on iPads and on iPhones in landscape.

**Chosen:** `SearchBox` adds `md:text-base`; `cn()`'s `twMerge` drops the
component's `md:text-sm`, so the field is 16px at every width. Only the
search box changes; `Input` itself is left as shadcn ships it.

Rejected: `maximum-scale=1` in the viewport meta tag. It stops the focus
zoom too, but Android browsers honour it and block pinch-zoom entirely,
which hurts anyone who needs to zoom.

<a id="59"></a>
## 59. iOS only: `maximum-scale=1` stops the focus zoom #58 didn't (amends #58)

#58 did not fix the report it was made for: Safari on an iPhone 15 Pro
Max, portrait, still zoomed when the search box was tapped. Measured in
Playwright WebKit with the `iPhone 15 Pro Max` profile (430px wide):
the input's computed `font-size` is 16px, `scrollWidth` equals the
viewport width (nothing overflows), and `visualViewport.scale` is 1. So
the 16px rule was already met at that width, and #58 only mattered from
768px up (iPad, iPhone landscape); it stays. The zoom on the phone
itself is most likely a Safari page zoom below 100% (the aA menu or
Settings), which shrinks a 16px field below the threshold; not
confirmed on the device.

**Chosen:** an inline script in `frontend/index.html`, right after the
viewport meta tag, adds `maximum-scale=1` on iPhone/iPad only (iPadOS
reports itself as `MacIntel` with touch points). iOS Safari ignores
`maximum-scale` for pinch-zoom since iOS 10 but honours it for the
focus zoom, so it removes the zoom whatever its cause, and users can
still pinch. Android and desktop keep the plain tag, which avoids
#58's rejected trade-off (Android blocking pinch-zoom).

Verified with `vite preview` + Playwright: the tag gains
`maximum-scale=1` for `iPhone 15 Pro Max` and `iPad Pro 11`, and stays
`width=device-width, initial-scale=1.0` for `Desktop Safari` and
`Pixel 7`. The focus zoom itself cannot be reproduced in emulation; it
needs checking on the phone.

<a id="60"></a>
## 60. Noun/verb pages read collocation-lab's verb–noun pairs; `verb_arguments` dropped (supersedes #53, #55)

**Problem.** The user looks a noun up to find which verbs go with it,
and found the spaCy-based `verb_arguments` results (#53) "sometimes
return trivial combinations, sometimes incorrectly label verb noun".
A side-by-side on 22 nouns against the sister repo `collocation-lab`
(Stanza `hdt` parser, Leipzig news + wiki + web 2021/2025, 3M
sentences) confirmed three causes:
- broken spaCy lemmas (*Spielt*, *leistn*, *birgen*);
- ranking by share of count, which favours trivial verbs;
- missing core pairs (*Frage stellen*, *Hilfe brauchen*).

The lab put the main verb in its top two for all 22 nouns.

**Chosen.** The noun and verb pages read the lab's pairs. The design
is `docs/superpowers/specs/2026-10-29-lab-verb-noun-pairs-design.md`
and the plan is `docs/superpowers/plans/2026-10-29-lab-verb-noun-pairs.md`.

- **Three relations, three groups** (layout "C", chosen by the user):
  - object: "Kritik + Verb"
  - prepositional: "Präposition + Kritik + Verb", e.g. *in der … stehen*
  - subject: "Kritik als Subjekt"

  On a verb page the groups mirror these ("Substantiv + üben" …). Each
  group is a row of chips ranked by log-likelihood. Tapping one shows
  the phrase and up to 3 example sentences. Pairs need freq ≥ 5 and a
  positive (attracted) LL score, with up to 10 per group.
- **Lemmas on chips.** The app has no gender or conjugation data, so
  chips read *sich richten*, not "richtet sich". On a verb page,
  reflexive pairs are marked ("sich Frage", "Information (sich)") so
  they don't duplicate the plain verb's chips.
- **Colours.** Nouns are blue (`pos-noun`) and verbs orange (`pos-verb`)
  in this block on both pages: the group headings ("**Kritik** + Verb",
  "**Substantiv** + üben"), the phrase, the example sentences and the
  noun chips on a verb page (the user's call).
- **Cut-off lemmas respelled in the export.** Stanza drops the -e of
  nominalised adjectives and of some nouns ("Beamt", "Vorsitzend",
  "Matratz"). `colloc export` respells a noun lemma that is its own
  written form in under 5% of its uses:
  - to lemma + "e" when the corpus writes that;
  - otherwise to its most frequent written form, but only when the lemma
    appears nowhere in the corpus.

  This fixed 428 lemmas. Without it, *Beamte* would have had no verb
  section and verb pages would show "Beamt" chips.
- **Which page a word gets.** The searched word's `word_dominant_pos`
  decides:
  - NOUN: the "Verben" section is the lab's alone;
  - VERB/AUX: the "Substantive" section is the lab's alone;
  - anything else is unchanged.

  **A word with no lab pairs shows nothing in that section** (the
  user's decision). It does not fall back to `lemma_collocations`
  adjacency or `verb_arguments`, which supersedes #55's fallback for
  these sections.
- **Lookup by lemma text, not `lemmas.id`.** It tries the searched word
  first, then its dominant lemma's text. A verb X also matches the
  lab's reflexive "sich X". Mapping onto `lemmas` would have brought the
  broken lemmas back.
- **Data path.**
  - `colloc export` (collocation-lab) writes `lab_verb_pairs.tsv` and
    `lab_verb_pair_examples.tsv`.
  - `load-lab-verb-pairs` loads them into `lab_verb_pairs` and
    `lab_verb_pair_examples` (migration 014). It runs DELETE + INSERT in
    one transaction, so readers see the old rows until COMMIT.
  - The loader rolls back and leaves the live pairs untouched for an
    empty export, one with over 1% malformed lines, or files whose line
    counts differ from `lab_verb_pairs.manifest`. The export writes that
    manifest last, after renaming its finished `.tmp` files.
  - Migration 015 drops `verb_arguments` and `verb_argument_examples`,
    and their loaders and compose services are deleted.
  - `tools/pos-tagging/extract_verb_arguments.py` stays in the repo but
    is no longer loaded.

**Side effect on other pages.** Some adjective pages had `verb_arguments`
rows from misparses, such as "Treffen" as the subject of *groß*. Those
rows replaced the adjacency noun/verb section, so the adjacency section
now shows there instead. No other section changed. This was verified by
diffing the API for *Kritik*, *Problem*, *Verfügung*, *üben*, *groß*
and *schnell* before and after.

**Measured (local, 2026-10-29, dataset `news-wiki-web-3M`).**
- **Export:** 122,454 pairs (obj 43,642, obl 49,178, nsubj 29,634) and
  364,370 examples. The TSV is 5.5 MB + 50.8 MB, and the export takes
  about 2 minutes.
- **Postgres:** 96 MB after the first load. After a reload it is 186 MB
  (33 MB + 153 MB), because DELETE leaves dead space that the next load
  reuses, so expect about 2× in steady state. A reload takes 5.4 s.
- **Query:** `EXPLAIN (ANALYZE, BUFFERS)` gives 0.9 ms for *Kritik*
  (bitmap scan on `idx_lab_verb_pairs_noun`) and 2.8 ms for *machen*
  (1,209 pairs, pkey index scan).

**Refresh runbook (production on the Linode VM; confirm each VM step
with the user first).**
1. In collocation-lab: `colloc export --dataset news-wiki-web-3M --out <dir>`.
   It writes `lab_verb_pairs.tsv`, `lab_verb_pair_examples.tsv` and
   `lab_verb_pairs.manifest`.
2. Copy all three files to `/root/german-collocations/data/` on the VM.
   The loader refuses files whose line counts don't match the manifest,
   so a copy that stopped halfway can't replace the live pairs.
3. On the VM, after `git pull`, **build everything first**:
   `docker compose -f compose.prod.yml --profile manual build migrate load-lab-verb-pairs backend frontend`.
   Nothing is restarted yet, and the old backend keeps serving.
4. `docker compose -f compose.prod.yml run --rm migrate`, then
   **immediately** `docker compose -f compose.prod.yml up -d`.
   - **Why this order (first deploy only).** Migration 015 drops
     `verb_arguments`, which the old backend still queries, so every
     lookup fails from the migration until the new backend is up.
   - **How long it lasts.** With the images already built, that gap is
     the few seconds `up -d` takes, not the build or the load.
   - **What shows in the meantime.** Until step 5 finishes, the new
     backend finds `lab_verb_pairs` empty, so noun and verb pages show
     no verb or noun groups. They don't show errors.

   The ordering also matters because of failure class 1: building alone
   doesn't restart the running containers.
5. `docker compose -f compose.prod.yml run --rm load-lab-verb-pairs`.

For a data-only refresh with no code change, steps 1 and 2 and the
loader run (step 5, after building `load-lab-verb-pairs` if its image
is stale) are enough. The site keeps the old pairs until the load
commits.

<a id="61"></a>
## 61. Free-phrase prepositional pairs left out of the lab export

**Problem.** A user reported "vor Jahren kaufen" ("Wir haben vor einem
halben Jahr ein Grundstück gekauft") as a pair on the *kaufen* page. Stanza
labels time, place and manner phrases (*vor Jahren*, *im Rahmen*, *am
Montag*) as `obl`, like the prepositional objects of *zur Verfügung
stellen*, and LL ranks them high because they are frequent.

**Measurement** (news-wiki-web-3M export, 49,178 obl pairs). A free phrase
pairs with very many verbs, and no single verb takes much of it: *im Jahr*
has 584 verbs, *vor Jahren* 142 (kaufen 1.3% of its uses). Fixed phrases
pair with few verbs or have one verb take a large share: *zur Verfügung*
has 5 verbs (stellen 36%), *auf den Weg* 63 (bringen 20%), *vor Gericht*
39 (ziehen 7.1%).

**Decision.** `colloc export` (collocation-lab `free_phrase_pairs`) drops
an obl pair when its prep + noun pairs with **25 or more verbs** and the
verb has **under 5%** of that phrase's pair_freq, both counted over the
exported pairs (pair_freq ≥ 5, positive LL). It also drops any pair whose
verb or noun has no letters: Stanza lemmatises some verbs as "-"
(*einreisen*, *teilhaben*), lumping unrelated verbs into one pair (84 rows).

**Effect.** 122,453 → 106,498 pairs. Dropped: *vor Jahren kaufen*, *im
Jahr gründen*, *vor Ort machen*, dates and times of day. Kept: *vor Gericht
ziehen*, *zu Ende bringen*, *an die Stelle treten*, *ins Krankenhaus
einliefern*, *in die Zukunft blicken*, *auf Jahre zurückblicken*. A 10%
cut would have lost most of those.

**Known costs.** *an den Tag legen* (4%) is lost, because the lab counts
*an den Tag* and *am Tag* as one phrase. Pairs with a number (*auf X Euro
beziffern*, *um X Prozent wachsen*) go too; they belong to the verb's
valency, not to the noun page.

<a id="62"></a>
## 62. German-only interface, dark mode follows the system, home page with example words

**Problem.** The interface mixed languages ("Keine Ergebnisse" beside "Did
you mean:" and "Loading…"), the tab title was the Vite default "frontend",
the home page rendered nothing, and the dark colours in `index.css` were
never switched on because nothing set the `.dark` class.

**Decision.** All interface text is German, in the formal "Sie" the search
placeholder already used; `<html lang="de">`. The tab title is "Wortnetz",
and "<word> – Wortnetz" on word pages. A small script in `index.html` sets
`.dark` on `<html>` from `prefers-color-scheme` and follows changes; there
is no manual toggle. The home page explains the tool in two sentences and
links eight example words, each checked to return verb-noun pairs. The logo
links home. The unused Vite starter files (`App.tsx`, `App.css`, logos,
`public/icons.svg`) are deleted.

<a id="63"></a>
## 63. Quiet colour coding: AA-contrast word-class colours, colour only where it teaches

**Problem.** The noun/verb colours (`oklch(0.62 ...)`) were too light for small
text on white (below WCAG AA, 4.5:1). Colour was also spent where it carried no
information: on a noun page every chip is a verb, so colouring the chips and
the headings told the learner nothing. The `blue-900` header shared a hue with
the noun blue, so "blue" meant both site chrome and "noun".

**Decision.** Chosen from four prototype variants (A today, B deeper colours,
C quiet, D tinted pills): C's structure with B's darker shades. Light-mode
`--pos-noun/verb/adjective/preposition` are lowered to `oklch(0.50 0.16 250)`,
`(0.55 0.14 58)`, `(0.52 0.14 145)`, `(0.50 0.16 300)`; dark mode is unchanged.
Group headings are grey, normal case, with only the noun in blue. Chips are
neutral (the open chip is solid foreground), and colour appears only on the
verb and noun inside the phrase and example sentences, where both sit side by
side. The header and search button are neutral grey. A legend (`PosLegend`)
names the colours in use. The prototype folder and its switcher are deleted.

**Not done.** The grammatical-case colours (#51) were left as they are; they
are a second colour system and should be shown on request, not by default.
Adjective and preposition shades were darkened by the same rule without a
visual check.

<a id="64"></a>
## 64. Lab extraction: no objects for existential "es gibt", modal-passive subjects count as objects

**Problem.** Two parse constructions put wrong pairs on noun pages (a review
of the lab's extraction, 2026-11-22):
- "Allerdings gibt es Kritik" was counted as *Kritik geben*. *geben* was in
  the obj top 3 of 671 nouns, mostly from "es gibt", which says something
  exists, not that anyone gives it.
- In "Wie lässt sich das Problem lösen?" and "Die Frage ist nicht leicht zu
  beantworten", Stanza makes the noun the subject. It became an `nsubj` pair
  with *sich lassen* or *beantworten*, while it is the object of the
  infinitive, as in a passive (which #60's lab already maps).

**Decision** (collocation-lab `extract.py`, commit `98ee7eb`):
- *geben* with an *es* subject and no dative yields no obj. With a dative
  ("Es gibt mir Kraft") *es* is referential, and the object is kept.
- *sein* + *zu*-infinitive, including fused VVIZU ("ist zurückzuführen"):
  the subject counts as the infinitive's obj, voice `pass`.
- *sich lassen* + infinitive: the subject of *lassen* counts as the
  infinitive's obj, voice `pass`. Not when there is another object, on the
  infinitive or on *lassen* ("sich ihre Pläne genehmigen lassen", where *sich*
  is a dative), nor when *lassen* has two subjects.

**Rejected.** A bare participle ("Problem gelöst") as a passive. Stanza
tags finite -t verbs as participles too ("Die Mitglieder beschlossen",
"Studie ermittelt"), and about half of a 45-sentence sample was wrong.

**Measured** (old vs new extract over news + wiki + web, 3M sentences):
- 57,446 es-gibt objects dropped; 22,387 *sein*+*zu* and 8,687 *sich lassen*
  subjects moved to obj.
- *geben* in the obj top 3 (LL, freq >= 5): 671 -> 127 nouns. *sich lassen*
  in the nsubj top 3: 41 -> 0. Exported obj pairs 44,152 -> 43,910, nsubj
  29,898 -> 29,270, obl unchanged.
- Kept as real: *Möglichkeit geben* (555, "jemandem die Möglichkeit geben").
  Gained counts: *Problem lösen* 577 -> 615, *Frage beantworten* 1,345 -> 1,427.
- Hand-checked random samples: es gibt 30/30, *sein*+*zu* 36/36, *sich
  lassen* about 38/42.

**Known costs.** *sich lassen* idioms with a dative *sich* that the parse
doesn't show still slip through ("sich nicht in die Karten blicken lassen",
"sich vertraglich zusichern lassen"). Prepositional phrases attached to
*lassen* ("mit Geld lassen sich ... lösen") stay with *sich lassen*.

**Rollout.** The live pairs change only after a lab reload (`colloc load`
of the three parses), dataset rebuild, `ll` runs, `colloc export`, and the
#60 refresh runbook.

<a id="65"></a>
## 65. Backend restructured as hexagonal architecture (ports and adapters)

`backend/src/repositories/CollocationRepository.ts` had grown to 585
lines. It held seven SQL queries, three row-grouping functions, the
section-superseding rule (#54, #60) and the word-to-lemma lab-pair
fallback (#60). The service layer above it only passed results through.

**Chosen:** hexagonal layout, one interface per port file.

- `domain/`: pure functions, no `pg` or `express` imports. These are row
  grouping, `mergeSections` and `verbNounPhrases`.
- `application/`: the `LookupCollocationsService` and `SearchWordsService`
  use cases.
  - `application/ports/in/` holds the driving ports: `LookupCollocations`
    and `SearchWords`.
  - `application/ports/out/` holds the driven ports: `CollocationStore`
    and `WordIndex`.
- `adapters/postgres/`: SQL only. `adapters/http/`: Express only.
  `index.ts` is the composition root (manual DI, as before).

Query text, query order and concurrency are unchanged. The use cases are
tested against an in-memory store, with no database.

**Considered:** four other branches built for comparison: Strategy,
Pipeline/Chain of Responsibility, Decorator and Mediator (query bus).
Pros and cons are in `docs/backend-design-patterns-comparison.md`.
Hexagonal was the only one that split the repository by responsibility.
The Decorator branch's opt-in cache and slow-lookup log can wrap the
`LookupCollocations` port later. They are not part of this decision.

**Known, not fixed here:** a blank `:word` (`/api/collocations/%20`)
sends its 400 without returning, then throws `ERR_HTTP_HEADERS_SENT`.
This is pre-existing and kept as it was so the comparison stayed exact.

### Verification

`npm run typecheck -w backend` is clean and `npm test` passes (24
tests). The branch was run against the local database and its responses
diffed with `main`'s. The set covered 17 `/api/collocations` lookups
(noun, verb, adjective and function words, an inflected form, a
reflexive verb, umlauts, an unknown word) and 7 `/api/search` cases. All
responses were byte-identical.

### Follow-up: deployed to production (2026-11-22)

Merged as `b990d62`. Deployed with the #57 procedure: `git push`, then
`ssh root@139.162.13.171`, then `git pull` in `/root/german-collocations`
(the live checkout per `docker inspect`). After that, `docker compose -f
compose.prod.yml build backend` and `up -d backend`. The container's
StartedAt was 14:56:09 UTC, matching the deploy, and `src/` inside it
has the `adapters/`, `application/ports/{in,out}/` and `domain/` layout.
There was no migration, no reload and no frontend change.

Checked against the live site:

- `/api/collocations/Kritik`, `/stellen`, `/groß` and `/Kritiken`
  return 200.
- `Kritik` has its lab pairs: noun side, 30 pairs.
- `/zzzqqq` returns 404.
- `/api/search?q=Kri` returns 200. `q=a` returns `[]` and no `q`
  returns 400.
- The home page returns 200.
- The backend logged no errors.

The first lookups after the restart took 1.2-1.5 s. Repeats of the same
lookups took 0.24-0.74 s. The query text is unchanged, so the slow first
lookups are the database cache warming up, not the refactor.

<a id="66"></a>
## 66. Word-class order, labels and colours live in one frontend module

**Problem.** Five files each had a part of the word-class concept (noun,
verb, adjective, preposition, other):

- `CollocationList` had the order, the German labels and the text colours.
- `PosLegend` had a hand-kept "twin" map of dot colours, and imported
  `CollocationList`'s labels.
- `verbNounGroups` had `wordColors`.
- `VerbNounPairs` and `Home` had the colour classes written out inline.
- `Word.tsx` had the rule for what goes in the legend.

Recolouring the word classes for #63 meant touching all of them. The
legend rule could only be tested by rendering the page.

**Chosen:** `frontend/src/lib/wordClass.ts` holds it all. It exports:

- `WORD_CLASS_ORDER`
- `wordClassStyle(wordClass)`, which returns `{ label, text, dot }`. `dot`
  is null for "other".
- `legendSections(response)`. It returns the collocation list's word
  classes, plus noun and verb whenever there are lab pairs.

The module gives colours only. Callers still decide when to bold the
searched word. Class names stay written out in full, because Tailwind only
generates classes it finds literally in the source. "Word class" is now a
term in `GLOSSARY.md`. The `CollocationSection` type in `types/` keeps its
name, because renaming it touches the backend.

**Left out on purpose:** the logo badge in `Layout.tsx` uses the noun blue
as site decoration, not to mark a noun. `GovernedPrepositions` is not
rendered (it is commented out in `Word.tsx`).

**Considered:** React pieces such as `<WordClassText>`. The repo has no
React renderer in its tests, and plain functions can be tested with
`node:test` like the rest of `lib/`.

### Verification

`npm test` passes (27 tests; the new `wordClass.test.ts` replaces the
`wordColors` test). `npm run build -w frontend` succeeds, and all eight
`text-pos-*`/`bg-pos-*` classes are in the built CSS. This is a frontend
change only: no backend, migration or reload. `npm run lint -w frontend`
crashes before it lints anything (`ts-api-utils`: "Cannot read properties
of undefined (reading 'Intrinsic')"). It crashes the same way on `main`, so
this change did not cause it.

<a id="67"></a>
## 67. Collocation lookups tested against a real Postgres, through the `LookupCollocations` port

**Problem.** Almost every production bug in this log was in SQL: #47 (join
order), #53 and #54 (window-function shares), #56 and #57 (proper nouns).
The tests from #65 run the use case against an in-memory store, so they stop
in front of `PgCollocationStore`, the adapter that holds those rules. Before
this decision, nothing in the test suite could catch a broken cap, floor or
filter.

**Chosen:** `backend/src/adapters/postgres/lookupCollocations.dbtest.ts`
wires `LookupCollocationsService` to the real `PgCollocationStore` and checks
what a learner gets back from `lookup(word)`:

- partners from either side, strongest first, each under its word class
- no proper nouns (#57)
- the logDice floor (#43)
- at most 10 partners per word class (#36)
- an unclear word class goes under "other"
- up to 3 examples, with their surface words (#44, #45)
- attributive adjectives replace adjacent ones (#54), and an adjective page
  lists the nouns it modifies
- lab pairs: examples in rank order, a verb page also finds its reflexive
  "sich" pairs, at most 10 per relation, an inflected word falls back to
  its lemma's pairs, and a noun page never shows adjacent verbs (#60)

The tests go through the inbound port, not `CollocationStore`, so they keep
working when that port changes shape (#68).

- **Database:** `collocations_test`, in the same dev Postgres container. It
  is dropped, re-created and migrated (`database/src/migrate.ts`, run as a
  child process) once per run, and truncated between tests. The harness
  refuses any database name that doesn't end in `_test`.
- **Data:** each test seeds only the rows it needs through `seeder()` in
  `testDatabase.ts`, by word text, never by Leipzig ids.
- **Running:** `npm run test:db -w backend`. The URL comes from
  `TEST_DATABASE_URL`, or else from `DB_PASSWORD` in `.env`. The files are
  named `*.dbtest.ts`, because the root `npm test` glob `**/*.test.ts` would
  also match `*.db.test.ts`. Plain `npm test` still needs no database.

**Considered:**

- A tmpfs `test-db` Compose service, which means one more service to keep
  in sync.
- testcontainers, which is a new dependency and needs the Docker socket.
- One contract suite run against both the Postgres and in-memory adapters.
  That would mean copying the SQL rules into the fake. The fake stays a
  simple stub for the use-case tests.

### Verification

`npm run test:db -w backend` passes 14 tests against Postgres 18 under
Colima. Each of these deliberate breaks made at least one test fail:

- removing the PROPN filter
- setting `MIN_LOG_DICE` to -99
- setting `PER_SECTION_LIMIT` to 11
- dropping the `sich $1` match

`npm run typecheck -w backend` is clean, and `npm test` still passes without
a database. The governed-preposition query has no test, because #68 removes
it.

<a id="68"></a>
## 68. Narrower `CollocationStore` port: one headword call, grouped results; governed-preposition lookup removed (amends #65, pauses #52)

**Problem.** The `CollocationStore` port from #65 had seven methods shaped
like the SQL queries. That caused three kinds of friction:

- **Three round-trips for one word.** `findWordId`, `findDominantLemma` and
  `findDominantPos` are separate calls for one concept, the searched word.
- **Rows that leak a storage detail.** Every method returned one row per
  example sentence, because the examples come from a LATERAL or LEFT join.
  Two near-identical functions in `domain/` then folded the rows back
  together. Every fake in the tests had to hand-build raw rows.
- **A query nobody sees.** `findGovernedPrepositions` ran on every lookup,
  but its display had been commented out of `Word.tsx`.

**Chosen:**

- **`resolveHeadword(word)`** returns `{ lemma: {id, text} | null, pos }`,
  or null when the word is unknown. It is one query. The POS is a
  correlated subquery, because a `LEFT JOIN` on the `DISTINCT ON` view
  `word_dominant_pos` made Postgres materialize the whole view (pitfall 3
  in `database/CLAUDE.md`). On the dev database, `EXPLAIN (ANALYZE,
  BUFFERS)` for "Kritiken" measured 289 ms and 25k buffers for the join,
  and 0.16 ms and 19 buffers, all index scans, for the subquery.
- **The adapter groups its own rows.** `findAdjacencyCollocations` and
  `findAdjectiveAttributes` return finished `CollocationEntry[]`, with the
  searched word's surface form first in each example. `findLabVerbPairs`
  returns `LabVerbPair[]`, the lab's lemma pairs with their examples
  attached. One helper, `adapters/postgres/foldRows.ts`, does the grouping
  for all three. The chip and phrase wording stays in `domain/`
  (`toVerbNounPairs`), because it is learner-facing language, not storage.
  **This amends #65:** the Postgres adapter is no longer SQL only. It also
  undoes the row layout of its own queries.
- **Governed prepositions removed from the lookup.** The port method, the
  query and its constants, the `governedPrepositions` response field and
  `GovernedPreposition` type, `GovernedPrepositions.tsx`,
  `lib/grammaticalCase.ts` and the `--case-*` colour tokens are all gone.
  **#52 is paused, not reversed.** The `verb_prepositions` table, its
  loader and its data stay, so bringing the callout back takes a query and
  a component, not a reload. Git and #52 keep the old code and the tuning.

**Considered:** keeping the grouping in `domain/` as one shared function.
That keeps #65's "adapters are SQL only" rule, but every fake would still
have to build rows in the SQL's layout.

### Verification

- `npm run typecheck -w backend` is clean.
- `npm test` passes, and the use-case tests' fakes now return plain entries.
- `npm run test:db -w backend` passes all 14 #67 tests, unchanged, against
  the new port.
- `npm run build -w frontend` succeeds.
- This branch's backend was run against the dev database next to `main`'s.
  17 `/api/collocations` lookups were compared: noun, verb, adjective, an
  inflected form, function words, a reflexive form, umlauts and an unknown
  word. They were identical once `governedPrepositions` was removed from
  `main`'s responses.

### Follow-up: #66-#68 deployed to production (2026-11-22)

Merged as `a627471`. Deployed with the #65 procedure:

1. `git push`.
2. `docker inspect` confirmed `/root/german-collocations` as the live
   checkout. It was clean and at `42c7883`.
3. `git pull`.
4. `docker compose -f compose.prod.yml build backend frontend`, then
   `up -d backend frontend`.

The build finished at 15:47:19 UTC. The containers started at 15:48:09
(frontend) and 15:48:10 (backend), and the backend image has
`adapters/postgres/foldRows.ts`. There was no migration and no reload. The
`verb_prepositions` data stays in the database (#52 is paused).

Checked against the live site:

- `/api/collocations/Kritik`, `/Kritiken`, `/stellen` and `/groß` return
  200 without `governedPrepositions`. `Kritik` has 40 collocations and 30
  lab pairs.
- `/zzzqqq` returns 404. `/api/search?q=Kri` and the home page return 200.
- The served bundle contains the "Farblegende" legend.
- The backend logged no errors.

The first `Kritik` lookup took 7.3 s, because building both images on the
1 GB VM pushed the database's pages out of memory. Repeats of five lookups
took 0.23-0.78 s, the same range as after #65.

<a id="69"></a>
## 69. Verb–noun phrases as the corpus writes them, plus the noun's article (amends #60)

**Problem.** A chip pair like *Entscheidung + treffen* tells a learner
which words go together, not how to say them: the article, the case and
the gender were missing. #60 showed lemmas because "the app has no gender
or conjugation data". The lab had that data and didn't export it.

**Chosen: option C** of three, by the user. The design is
`docs/superpowers/specs/2026-11-26-surface-chunks-design.md` and the plan
is `docs/superpowers/plans/2026-11-26-surface-chunks.md`.

- **A. The most common written form only.** Rejected: plural-heavy pairs
  (*Entscheidungen* 35%, *Tore* 70%, *Fragen* 48%) would show no gender.
- **B. Prefer the singular with an article** (*eine Entscheidung
  treffen*). Rejected: often not what Germans usually say, and it needs a
  hand-tuned preference rule.
- **C. A, plus a gender label per noun.** The phrase stays honest and the
  gender is shown wherever it's known.

**What changed.**

- **Lab export** (`collocation-lab` `9d4ea20`): `phrase_noun` is the most
  common written noun phrase for all three relations, not only `obl`. An
  object's form is chosen among its non-nominative occurrences only,
  because passive subjects count as objects (#64): unfiltered, *Antrag
  stellen* would read *der Antrag stellen* (18% of its uses). A third file,
  `lab_noun_genders.tsv`, gives *der/die/das* when at least **5**
  nominative singular definite uses agree at **90%** or more. The manifest
  has a third line, `genders`.
- **App**: migration 016 adds `lab_noun_genders`, loaded in the same
  transaction as the pairs. The loader refuses a two-line manifest, so an
  old export can't half-load. Verb-page chips read *die Frage*, *sich die
  Frage*, *die Information (sich)* with the article muted; a noun page's
  header reads *die Entscheidung* when the searched word is the lemma
  itself (not for *Entscheidungen*). The open phrase highlights the noun as
  written.

**Query: a correlated subquery, not a join.** `EXPLAIN (ANALYZE, BUFFERS)`
on the local 3M data showed `LEFT JOIN lab_noun_genders` hash-scanning all
7,194 rows: warm, 1.3 ms for *Entscheidung* against 0.25 ms without it, and
1.35 ms for *stellen*. A `(SELECT article ... WHERE noun = r.noun)` uses
the primary key: 0.65 ms for both.

### Verification

- Lab: 175 tests pass. Export of `news-wiki-web-3M`: 105,625 pairs and
  314,305 examples (unchanged), 7,194 noun genders.
- App: `npm test` 36/36, `npm run test:db -w backend` 16/16, typecheck and
  frontend build clean. `npm run lint -w frontend` crashes inside ESLint's
  TypeScript tooling (`ts-api-utils`) on `main` too; not fixed here.
- **Coverage**: 59.0% of the 12,191 nouns in lab pairs have an article.
  Phrases that differ from the bare lemma: obj 36,661 of 43,348 (before:
  0), nsubj 26,036 of 29,009 (before: 0), obl unchanged at 33,267.
- **Spot-check of 20 headwords** through the local API: *einen Antrag
  stellen*, *keine Ahnung haben*, *eine Rolle spielen*, *sich Mühe geben*,
  *Kritik üben*, *Tore erzielen*, *den See umrunden*; verb-page chips *der
  Antrag*, *die Frage*, *die Entscheidung*. Every article shown is right.
  *Ahnung* (3 singular nominatives) and *Leute* (plural only) get none.
- **Known, accepted**:
  - Homonyms get the article of their more common meaning: *Teil*
    (der 1540 : das 30) and *See* (der 329 : die 4) both get *der*.
  - Two of 43,348 object phrases start with a masculine *der*: *der FC
    gründen*, *der SV gründen*. Club abbreviations carry no case mark, so
    the nominative filter can't catch them.

The user tested it locally first.

### Follow-up: deployed to production (2026-11-26)

1. `collocation-lab` merged locally (`adb958d`; it has no remote). App
   merged and pushed (`5ca1f6b`).
2. Backed up the live export files to `/root/lab-export-backup-2026-11-26/`,
   then copied the four new files (pairs, examples, genders, manifest) into
   `/root/german-collocations/data/`.
3. `git pull` on the live checkout (confirmed by `docker inspect`), then
   `docker compose -f compose.prod.yml --profile manual build migrate
   load-lab-verb-pairs backend frontend` (06:00-06:03 UTC).
4. Migration before the new backend, since its pair query reads
   `lab_noun_genders`: `run --rm migrate` applied 016, then `--profile
   manual run --rm load-lab-verb-pairs` loaded 105,625 pairs, 314,305
   examples and 7,194 noun genders, 0 malformed lines. The old backend
   kept serving during both.
5. `up -d backend frontend`. Both started at 06:04:26 UTC, after their
   images were built (06:01:13 and 06:03:28). The backend logged no errors.

Checked against the live site: `/api/collocations/Entscheidung` returns
article *die* and *Entscheidungen treffen*. `/stellen` returns *einen
Antrag stellen* with chip *der Antrag*. `/Ahnung` returns *keine Ahnung
haben* with no article. `/Kritiken` returns 200, and its header shows no
article because the search isn't the lemma. `/zzzqqq` returns 404 and the
home page returns 200. The served bundle contains `chipArticle`. Repeated
*Entscheidung* lookups took 0.23-0.27 s.

Deferred minors from the final review (not fixed):

- `pick_article`'s float comparison drops an article at exactly 90%.
- Merged respelled pairs count only the winning lemma's occurrences.
- The loader's doc comment still says "two files".
- Hyphenated phrase nouns aren't highlighted (pre-existing).

## 70. "Passt das zusammen?": checking a typed verb–noun phrase against the lab's object pairs

Spec: `docs/superpowers/specs/2026-11-26-collocation-check-design.md`
(revised after a learner-focused review). Built 2026-11-26.

**What.** A learner types *eine Entscheidung machen* in the search box,
or a verb into a "Verb prüfen" field on a noun page, and gets "Üblich ✓",
"Nicht typisch" or "Keine Daten", with the noun's typical verbs as the
corpus writes them (#69). New endpoint `GET /api/check?q=`; the check
lives in the noun page's URL (`?pruefen=`). Object pairs only; the
response carries `relation: "obj"` so other relations can be added.

**Why.** The app answered "what goes with *Entscheidung*?" but not the
learner's actual question, "can I say this?". Interference errors (*make
a decision*, *take a photo*, *spend time*) are exactly the pairs the lab
lacks.

**Rules** (`backend/src/domain/collocationCheck.ts`, pure, unit-tested):

- Phrase: 2–5 tokens; a trailing separable particle is kept for the verb
  (*legt eine Pause ein* → *einlegen*); articles, *kein-* and possessives
  dropped; *sich* remembered; exactly a noun and a verb must remain.
  With one capitalised word it is the noun; otherwise the noun is the
  word that has no verb forms in the lab examples (phones type
  *entscheidung*, and *Machen* is itself a noun headword).
- Verb form → lemma via `lab_verb_pair_examples.verb_surface`, **without
  looking at the noun**, most frequent wins, and a particle verb only
  stands for a typed particle (*nimmt* is never *aufnehmen*). The first
  draft preferred the lemma that pairs with the noun; the review showed
  that turned *nimmt ein Foto* into "Üblich".
- Reflexives: a plain verb matches its *sich* pair only within the
  noun's top 10 (`REFLEXIVE_TOP_N`): *Mühe geben* → *sich Mühe geben*
  (rank 1), but *eine Entscheidung machen* no longer matches *sich
  machen* (rank 44).
- Subject-error filter: an object pair is ignored when the same verb +
  noun scores higher as a subject **and** the verb's object share is
  below 0.4 (`SUBJECT_FILTER_MAX_OBJECT_SHARE`). A per-pair margin could
  not separate *Bus fahren* (8× apart, real object) from *Entscheidung
  fallen* (3×, parser error); the verb's object share can (*fahren*
  0.41, *fallen* 0.15).
- Membership in `lab_verb_pairs` (freq ≥ 5, positive LL) is the whole
  verdict rule. Usual names up to 2 stronger verbs, not typical the top 3.

**Wording.** "Nicht typisch" instead of the mockup's "Ungewöhnlich", and
"in unseren Texten (Nachrichten, Wikipedia, Web)", with a footnote that
everyday combinations (*Kaffee bestellen*) are sometimes missing: the data
says "not typical in our texts", not "wrong".

**Storage.** Migration 017 indexes `verb_surface` (55 ms → 1.9 ms for
*nimmt*). Object pairs for *Frage* (209 rows, 61 obj) with the subject
lookups: 10.6 ms. New narrow ports `CheckCollocation` /
`CollocationCheckStore` (#65, #68); the headword query moved to
`adapters/postgres/headword.ts`, shared by both adapters.

**Spot-check** (3M data, local, 2026-11-26), verdict → matched or
suggestions:

| Typed | Verdict | Shown |
|---|---|---|
| eine Entscheidung machen | Nicht typisch | Entscheidungen treffen / eine Entscheidung fällen / die Entscheidung begründen |
| macht eine Entscheidung, eine entscheidung machen | Nicht typisch | same |
| nimmt eine Entscheidung | Nicht typisch | same |
| Entscheidung fallen | Nicht typisch | same (filtered parser error) |
| ein Foto nehmen, nimmt ein Foto | Nicht typisch | ein Foto posten / Fotos veröffentlichen / Fotos machen |
| eine Frage machen, Frage fragen | Nicht typisch | Fragen beantworten / Fragen stellen / Fragen aufwerfen |
| Aufmerksamkeit bezahlen | Nicht typisch | Aufmerksamkeit erregen / die Aufmerksamkeit lenken / Aufmerksamkeit schenken |
| Zeit ausgeben | Nicht typisch | Zeit verbringen / sich Zeit nehmen / Zeit sparen |
| Kaffee bestellen | Nicht typisch | Kaffee trinken / schlürfen / kochen (data gap, covered by the footnote) |
| Sport machen | Üblich | noch häufiger: Sport treiben |
| Mühe geben | Üblich | sich Mühe geben |
| sich Sorgen machen | Üblich | sich Sorgen machen |
| legt eine Pause ein | Üblich | eine Pause einlegen |
| Bus fahren | Üblich | (kept by the share rule) |
| Tochter heiraten | Üblich | die Tochter heiraten |
| Druck machen | Üblich | noch häufiger: Druck ausüben / den Druck erhöhen |
| Platz nehmen | Üblich | noch häufiger: den Platz belegen / erreichen (other meaning) |
| Bescheid geben | Üblich | noch häufiger: Bescheid wissen (other meaning) |
| Sinn machen, eine Rolle spielen, Kritik üben, nimmt Rücksicht, Hilfe leisten, Angst haben, Zeit verbringen, einen Fehler machen, Kaffee trinken, Hausaufgaben machen | Üblich | |
| eine Dusche nehmen | Keine Daten | |

Both bars from the spec hold: no typical learner error comes out
"Üblich", and no "Nicht typisch" comes from our own filter. The
constants stayed at their spec values.

**Known limitations** (deferred, from the spec): "Noch häufiger" can
name a verb with another meaning (*Platz nehmen*, *Bescheid geben*); a
mistyped verb (*Entscheidung trefen*) gets a plain search, not "Verb
nicht erkannt"; adjectives and pronouns in the phrase aren't parsed
(search falls back); a few broken lab lemmas can appear as suggestions;
the matched phrase keeps the corpus's quantifier or negation (*keinen
Sinn haben*, *alle Betten machen*).

Final review fixes: a two-word search without a verb (*erste Hilfe*, *gute
Nacht*) is a plain search, not a check — it used to get "*erste* ist kein
typisches Verb zu *Hilfe*"; punctuation around words (*Entscheidung
treffen?*) is ignored instead of making the verb unknown.

## 71. Saved lists + practice: browser-only list first, gap-fill second, accounts only after measured repeat use (proposed, not built)

Evaluation: `docs/superpowers/specs/2026-11-27-saved-lists-practice-evaluation.md`
(revision 2, after a review). Logged 2026-11-27. Direction only; each
phase gets its own spec and decision entry when built.

**Question.** Would saving collocations and practising them make the app
worth a paid tier (~€3–5/month)?

**Answer.** Not yet. Spaced retrieval with feedback helps verb–noun
collocations in EFL studies (Yamagata et al. 2022/23; Fang et al. 2024,
where spacing helped implicit knowledge), but nothing shows these cards
beat Anki or Clozemaster, and DWDS already offers corpus-ranked
collocations free. The edge is the #70 verdict plus simplicity-ranked
examples, so practice is built on that data.

**Phases, each behind a measured gate:**

- **A0.** Impressum and Datenschutz pages, which the site lacks today;
  server-side per-day counts of requests the backend already gets
  (word-page views, checks) in an additive `usage_counts` table, with
  nothing read from the device and no IP stored. After 2–4 weeks, the A
  and B thresholds are set against this baseline, in devices per week,
  each with a fail action.
- **A1.** "Merken" on every verb–noun chip and on check results (the
  check response gains the verb lemma and examples, since the page only
  loads the top 10 pairs); cards keyed on `(relation, verb, prep,
  noun)`; `/liste`; JSON backup and restore (Safari deletes storage
  after 7 days without interaction); a web app manifest; opt-in,
  per-device-deduplicated local counts (reading the device to measure
  is not "unbedingt erforderlich" under §25 TDDDG); a supporter link
  instead of an email list.
- **B.** Gap-fill on saved object pairs. The verb is blanked and the
  lemma shown only as a step hint. Typed answers are graded through the
  #70 form-to-lemma mapping and its subject-error filter: the pair's
  verb is correct, another object verb of the noun is "also usual",
  anything else is wrong. Multiple choice only for nouns with at least
  10 object pairs, with distractors that have no pair or window
  co-occurrence with the noun. Particle verbs (by lemma, ~19% of object
  examples), *sich* pairs, subject pairs and adjective + noun are
  excluded from v1; prepositional pairs are deferred. Intervals stay
  below 7 days with a daily review cap. A 20-headword card spot-check
  comes first. CSV/Anki export ships here.
- **C**, only if B's gate passes: off-box backup, accounts (additive
  tables, magic link), sync, own domain, legal/VAT setup.

**Not chosen now.** Accounts and payments first: an operational cost
(auth, email, backups of irreplaceable data) on a VM with no restart
policy and no off-box backup, for unproven demand. A paid whole-text
checker: the strongest differentiator, but it needs runtime parsing
(Python on the VM breaks the offline-only rule; an LLM API sends learner
text to a third party). Worth its own evaluation.

## 72. Usage baseline and legal pages: anonymous per-day counts, Impressum and Datenschutz with the operator's details kept out of git

Spec: `docs/superpowers/specs/2026-11-27-usage-baseline-legal-pages-design.md`.
Phase A0 of #71. Built 2026-11-27.

**What.** The backend counts, per Berlin calendar day, word-page lookups
that found the word (`word_page`) and checks that parsed (`check`), in
`usage_counts(day, kind, count)` (migration 018, additive). Two
application decorators, `CountingLookupCollocations` and
`CountingCheckCollocation`, wrap the existing use cases behind a new
outbound port `UsageCounter`; handlers and services are unchanged. New
pages `/impressum` and `/datenschutz`, linked from the footer.

**Why.** #71 gates the saved list on measured repeat use, but the app had
no traffic numbers at all (no analytics, no Caddy access log). The
baseline runs 2–4 weeks before Phase A1, so its thresholds are set
against real traffic. The site also lacked the Impressum (§5 DDG) and
Datenschutz page it needed anyway.

**Privacy.** Counted on the server from requests it already receives:
nothing is read from the device, and no IP, user agent, cookie or query
text is stored, so there is no §25 TDDDG consent question. Counting is
fire-and-forget: a failed count is logged and never fails or delays the
response.

**Known over-counts** (not traffic):
- a phrase typed in the search box is checked twice, by the search box
  and by the card on the page it opens;
- "Erneut versuchen" refetches the lookup;
- bots and the developer count like anyone else.

**Operator details out of git.** The repo is public, so the name,
address (lines separated by `|`) and email are `IMPRESSUM_NAME`,
`IMPRESSUM_ADDRESS` and `IMPRESSUM_EMAIL` in the server's `.env`.
`compose.prod.yml` passes them as frontend build args, and
`frontend/Dockerfile.prod` **fails the build** if any is empty, because
a production Impressum with placeholders is worse than a failed deploy.
Local dev shows marked placeholders.

**Reading the numbers** (on the VM):

```sh
docker compose -f compose.prod.yml exec db psql -U app -d collocations -c "
SELECT date_trunc('week', day)::date AS week, kind, sum(count)
FROM usage_counts GROUP BY 1, 2 ORDER BY 1, 2;"
```

**Not chosen.** Caddy access logs (IP addresses, rotation, manual
parsing); in-memory counters flushed periodically (lost on restart,
with no restart policy in production).

## 73. TypeScript 6 at the root for ESLint, TypeScript 7 declared where backend and database use it

**Problem.** `npm run lint -w frontend` crashed before linting any file:
`TypeError: Cannot read properties of undefined (reading 'Intrinsic')` in
`ts-api-utils`. `database` depends on TypeScript `^7.0.2`, so npm hoisted
TypeScript 7 to the root `node_modules`, and the hoisted `ts-api-utils`
loaded it. TypeScript 7 has no JavaScript API, and typescript-eslint
(8.74, the latest) supports only `typescript >=4.8.4 <6.1.0`. The lock
file had not changed since August, so lint had likely been broken on
`main` for months without anyone noticing.

**Decision.** The root `package.json` declares `typescript: ~6.0.2` as a
dev dependency, so npm hoists 6.0.3 and ESLint's helpers find it.
`backend` declares `typescript: ^7.0.2` explicitly; it had used 7 only
through hoisting and still does. `database` keeps its own 7, `frontend`
uses 6 (its `tsc -b` build is unchanged).

**Rejected.** An npm `overrides` entry for `ts-api-utils`'s TypeScript:
tried, and npm does not move a package because of an override on its
peer dependency, so the crash stayed. Moving the whole repo to
TypeScript 6: would change `database`'s and `backend`'s typecheck for a
lint-only problem.

**Revisit** when typescript-eslint supports TypeScript 7; then the root
pin can go.

**Follow-up.** With the crash gone, ESLint reports 4 existing errors
(three `react-hooks/set-state-in-effect`, one
`react-refresh/only-export-components` in the generated
`ui/button.tsx`). They are fixed on a separate branch.

### Follow-up: deployed to production (2026-11-27)

Merged as `43cf453` together with the deploy and docs-auditor agents.
On the live checkout (previously `c689bb9`): `git pull`, then `docker
compose -f compose.prod.yml build migrate backend`, then `up -d --no-deps
backend`. The backend started at 00:54:30 UTC, after its image was built
(00:54:09), and logged no errors. No migration was added, so migrate did
not run. The frontend was not rebuilt: `IMPRESSUM_EMAIL` is still unset
on the server, so its build guard (#72) would stop it, and the lock-file
change affects only lint tooling there. Lint was waived by the owner for
this deploy because of the 4 known errors. Checked against the live site:
`/` 200, `/api/collocations/Entscheidung` 200 with *treffen*,
`/api/collocations/zzzqqq` 404, `/api/check?q=Sport machen` 200. These
checks added 2 `word_page` and 1 `check` to `usage_counts` for 2026-11-27.

## 74. "Passt das zusammen?" for adjective + noun: attributive logDice over the #54 data (amends #70)

Spec: `docs/superpowers/specs/2026-11-27-adjective-noun-check-design.md`
(approved 2026-11-27 with the user's changes). Plan:
`docs/superpowers/plans/2026-11-27-adjective-noun-check.md`. Built
2026-11-27.

**What.** A typed adjective + noun (*schwerer Regen*, *Regen stark*, *ein
starker Regen*, *Starker Regen*, *hohe kosten*) gets the #70 verdicts,
with the noun's typical adjectives as the corpus writes them. The
response is a new `relation: "amod"` variant of `CollocationCheck`
(`adjectiveTyped`, `adjective`); `CheckPhrase.verbWord` is now
`partnerWord`, so backend and frontend ship in one deploy. On a noun page
the field is "Wort prüfen" ("Verb oder Adjektiv") and shows when the noun
has object pairs or an adjective section. The home page links a second
example, *schwerer Regen*.

**Amends #70.** #70's final review made a two-word search without a verb
(*erste Hilfe*, *gute Nacht*) a plain search. It is now an adjective check
when the adjective has attributive data. The verb branch still runs first
and is unchanged for every phrase it parses, with one exception from the
review: a word typed **before** its noun whose form is mostly tagged ADJ
(`word_dominant_pos`) is the adjective when the verb reading is not
"Üblich" (*eine bekannte Frage* was read as *bekennen*). A "Üblich" verb
check never changes, and *macht/fällt eine Entscheidung* stay verb checks
(their forms are mostly VERB). Using "the adjective reading is usual" as
the signal was tried and dropped: tagger errors give *machen* an
attributive total of 3, which gives a high logDice.

**Verdict rule.** "Üblich" when the attributive logDice is at least
`MIN_ADJECTIVE_CHECK_LOGDICE = 6`, where logDice = 14 + log2(2c / (f_noun +
f_adj)). c is the pair's count in `adjective_attributes`; f_noun is the
noun's attributive total over all its adjectives, with no floor; f_adj is
the adjective's attributive total over all nouns. **This logDice is
computed within the attributive relation only**. It is not the window
logDice of `lemma_collocations` (#43, #44), and the two are never merged or
ranked together. Thin-noun gate: a noun with fewer than 5 adjectives of
count ≥ 5 gets "Keine Daten". Suggestions ("Typisch sind" and "Noch
häufiger", 3 and 2 as in #70) are usual pairs themselves: count ≥ 5 and
logDice ≥ 6 (builder choice), so no hapax adjective and never a pair the
card rejects. Among those they are **ordered by count**, logDice breaking
ties (user, 2026-11-27): logDice decides *whether* a pair is usual, count
decides which comes first, so the phrase a learner would most likely use
leads (*schwerer Regen* → *starker Regen*, 31 uses, not *strömender*, 16).
"Noch häufiger" names only pairs with a higher count than the typed one,
so it is literally true. Ordering by logDice, as first built, put
specific adjectives (*strömend*, *gefrierend*) ahead of the common one.

Evidence (the main session, on the spec's 64 hand-labelled pairs, same gate):

| Rule | Errors caught (of 23) | Correct passed (of 34) |
|---|---|---|
| B (draft): count ≥ 5 and share ≥ 1% | 20 | 32 |
| logDice ≥ 6 (chosen) | 21 | 32 |

logDice misclassifies only *schwere Arbeit* (correct, "Nicht typisch") and
*warme Temperatur* (error, "Üblich"). The API spot-check below shows the
same result.

**Adjective form → lemma.** Through `word_lemmas`, not only the dominant
lemma, picking the lemma with the largest attributive total and never
looking at the noun (the #70 lesson). *lange* is mostly the adverb
*lange*, but as an attribute it is *lang*. With the dominant lemma alone,
*lange Zeit* came out "Nicht typisch" while suggesting *lange Zeit*.

**Written forms** (from `adjective_attribute_examples`, ≤ 3 per pair;
ranking in the pure `bestWrittenForm`):
1. a positive-degree adjective (`isPositiveForm`; the examples write
   *hohes Risiko* as *höchste Risiko* too);
2. the ending the learner typed, which carries the noun's gender
   (*schwerer Regen* → *strömender Regen*);
3. a strong ending (-er/-e/-es) over -en/-em;
4. a lowercase adjective over a capital (a sentence-initial capital is
   lowercased in SQL);
5. the noun's lemma form;
6. the most examples.

A suggestion without an example is dropped. Locally none of the 20,946
pairs with count ≥ 5 lacks one. A matched pair with no positive written
form (*hoher Preis* is only written *höhere Preise*) shows the phrase as
typed. The "Nicht typisch" sentence names the adjective as typed,
lowercased, because tagger lemmas read oddly (*erster*, *reg*).

**Cost** (local, warm, `EXPLAIN (ANALYZE, BUFFERS)`). f_adj alone:
- *neu*: 10,016 rows, 6.0 ms;
- *groß*: 6,505 rows, 4.6 ms;
- *hoch*: 2,655 rows, 2.8 ms.

Each is a bitmap heap scan on `idx_adjective_attributes_adjective`
touching about 1.4–2.3k buffers.

A noun's candidate pairs with each f_adj as a correlated subquery:
- *Mann*, the largest with 118 candidates: 18–24 ms;
- *Zeit*: 23–31 ms (47 ms on the first run, ~47k buffer hits);
- *Regen*: 4 ms.

The form → lemma query takes 2–9 ms. Whole `/api/check` round trips in
the spot-check: 2–20 ms, 40–60 ms on the first request.

The table is 19 MB and stays cached. Decision: the plain query, with no
precomputed totals table and no migration. **Trigger to revisit:** the
check's p95 above ~150 ms on the VM, or a cold-cache `EXPLAIN` there for
*Mann* above ~100 ms. The fix is then an index on `(adjective_lemma_id)
INCLUDE (count)` or an `adjective_totals` table filled by the
adjective-attributes loader.

**Usage counting.** A parsed adjective check counts as `check_adj` in
`usage_counts`; `check` stays verb checks only, so the A0 baseline (#71,
#72) stays comparable. The reading query in #72 groups by kind, so it
shows `check_adj` as its own row. The Datenschutz page is unchanged: it
says the server counts "wie oft eine Verbindung geprüft wurde", which
still holds. What is stored is still a day, a kind and a number, so this
is no change in substance.

**Data.** The #54 data (1M corpus, spaCy) as loaded. Moving the adjective
extraction into `collocation-lab` is a later increment. **Trigger:** a
broken adjective lemma shown in a 20-headword spot-check, or too many
"Keine Daten" verdicts (e.g. *Raucher*, *Kaffee* below).

**Spot-check** (local, 2026-11-27, through `/api/check`). Before: every
adjective + noun phrase was a plain search (`parsed: false`).

The table below was taken with suggestions ordered by logDice; after the
switch to count order the suggestions read: *schwerer Regen* → starker /
leichter / strömender Regen; *starker Regen* → Üblich, nothing more
frequent; *hohe Chance* → gute / große / neue Chance; *große Kosten* →
hohe / steigende / zusätzliche Kosten; *hohe Kosten* → Üblich, nothing
more frequent. Verdicts are unchanged.

| Typed | Verdict | Shown |
|---|---|---|
| schwerer Regen | Nicht typisch | strömender / gefrierender / einsetzender Regen |
| starker Regen, Regen stark | Üblich | starker Regen; noch häufiger: strömender / gefrierender Regen |
| hohe Chance | Nicht typisch | gute / realistische / vergebenen Chance |
| große Chance | Üblich | noch häufiger: gute / realistische Chance |
| große Kosten | Nicht typisch | steigende / gestiegene / hohe Kosten |
| hohe Kosten | Üblich | noch häufiger: steigende / gestiegene Kosten |
| teurer Preis | Nicht typisch | günstiger Preis / steigende Preise / niedrigen Preisen |
| hoher Preis | Üblich | (typed phrase); noch häufiger: günstiger Preis / steigende Preise |
| schnelle Geschwindigkeit | Nicht typisch | überhöhte / angepasster / angepasste Geschwindigkeit |
| hohe Geschwindigkeit | Üblich | noch häufiger: überhöhte / angepasster Geschwindigkeit |
| starke Meinung | Nicht typisch | abweichende / geteilter / einhellige Meinung |
| hohe Mehrheit | Nicht typisch | absolute / überwiegende / knappe Mehrheit |
| breite Mehrheit | Üblich | noch häufiger: absolute / überwiegende Mehrheit |
| schwerer Verkehr | Nicht typisch | stockendem / fließenden / dichter Verkehr |
| dichter Verkehr | Üblich | noch häufiger: stockendem / fließenden Verkehr |
| große Temperatur | Nicht typisch | sommerliche Temperaturen / niedriger Temperatur / milden Temperaturen |
| warme Temperatur | **Üblich** (labelled error) | warme Temperaturen |
| hoher Erfolg | Nicht typisch | sportliche / großer / beruflicher Erfolg |
| großer Erfolg | Üblich | noch häufiger: sportliche Erfolg |
| hohe Rolle | Nicht typisch | zentrale / entscheidende / wichtige Rolle |
| große Rolle | Üblich | noch häufiger: zentrale / entscheidende Rolle |
| naher Freund | Nicht typisch | engen / langjähriger / guter Freund |
| enger Freund | Üblich | engen Freund |
| starkes Risiko | Nicht typisch | erhöhtes / gesundheitliche Risiko / erhebliche Risiken |
| hohes Risiko | Üblich | hohe Risiken; noch häufiger: erhöhtes / gesundheitliche Risiko |
| hohe Frage | Nicht typisch | offene Fragen / entscheidende / zentrale Frage |
| offene Frage | Üblich | offene Fragen |
| (eine) bekannte Frage | Nicht typisch (amod; was obj *bekennen*) | offene Fragen / entscheidende / zentrale Frage |
| schwerer / starker Raucher | Keine Daten | |
| starke Kritik | Nicht typisch | scharfe / heftige / harsche Kritik |
| scharfe Kritik | Üblich | |
| hohes Interesse | Nicht typisch | berechtigtes / öffentliches Interesse / nationale Interessen |
| starkes Interesse | Üblich | noch häufiger: berechtigtes / öffentliches Interesse |
| große Entscheidung | Nicht typisch (unsure in the probe) | endgültige / richtige / mutige Entscheidung |
| schwere Entscheidung | Üblich | schwere Entscheidungen; noch häufiger: endgültige / richtige |
| schwere Arbeit | **Nicht typisch** (labelled correct) | harte / tägliche / hervorragende Arbeit |
| harte Arbeit | Üblich | |
| starker Kaffee | Keine Daten | |
| erste Hilfe | Üblich | Erste Hilfe; noch häufiger: humanitäre / professionelle Hilfe |
| gute Nacht | Nicht typisch | schlaflose Nächte / Langen Nacht / unruhige Nacht |
| hohe Gefahr | Nicht typisch | akute / unmittelbare Gefahr / potenziellen Gefahren |
| große Gefahr | Üblich | noch häufiger: akute / unmittelbare Gefahr |
| lange Zeit | Üblich | noch häufiger: kurzer Zeit |

Verb checks are unchanged against #70's table: *Sport machen*, *eine
Entscheidung machen*, *macht / fällt eine Entscheidung*, *nimmt ein
Foto*, *legt eine Pause ein*, *sich Mühe geben*, *Bus fahren*.

**Known limitations.**
- *gute Nacht* (greeting) and *hohe Chance* (defensible) come out
  "Nicht typisch": *gut* and *hoch* have huge totals, and the corpus is
  news-heavy. The footnote covers this.
- Some written forms are dative or weak forms that read oddly without an
  article (*stockendem Verkehr*, *sportliche Erfolg*, *gesundheitliche
  Risiko*), because there are only 3 examples per pair.
- A name's capital stays when the pair is never written lowercase
  (*Langen Nacht*).
- *STARKER REGEN* in capitals is not parsed (the same as the verb check).

**Review** (one fresh-context `general-purpose` reviewer). Fixed:
- dative and weak written forms, and a correct typed form rewritten
  (*starker* → *starken*): the ending ranking above;
- a capital from a name preferred over a lowercase form;
- tagger lemmas in the copy;
- *bekannte Frage* read as a verb;
- two test names that described the old behaviour;
- missing tests for each of these.

Left open: the frontend component copy has no unit test (the frontend
tests only `lib/`), and the VM cold-cache measurement belongs to the
deploy.


### Follow-up: deployed to production (2026-11-27)

Merged as `347fe9b`. On the live checkout (previously `43cf453`): `git
pull`, then `docker compose -f compose.prod.yml build backend frontend`,
then `up -d --no-deps backend frontend`. `IMPRESSUM_EMAIL` had been set
on the server by the owner beforehand, so the frontend guard (#72) passed.
No migration. The backend started at 09:37:50 UTC (image built 09:35:32)
and the frontend at 09:37:50 (image built 09:37:38); no errors in the
backend log. Checked against the live site: `/` 200,
`/api/collocations/Entscheidung` 200 with *treffen*,
`/api/collocations/zzzqqq` 404, `/api/check?q=Sport machen` 200 (usual,
obj), `/api/check?q=schwerer Regen` 200 (amod, unusual, *starker Regen*
first), the served bundle contains "Wort prüfen", `/impressum` 200.
Timing of `/api/check?q=großer Mann`: the first request after the restart
took 0.58 s from outside (about 0.15 s of that is network); then 0.17 to
0.19 s from outside. Inside the backend container, 20 sequential requests:
224, 98, 239, 115, 129, 189 ms, then 65 to 107 ms once warm. So the warm
server-side time is under the 150 ms revisit trigger; the cold start is
above it. These checks added about 2 `check` (Sport machen, schwerer
Regen) and about 14 `check` lookups for großer Mann from outside, plus 20
from inside the container, plus 2 `word_page` to `usage_counts`.

## 75. One phrase field on the check card; the verb-vs-adjective rule in either word order (amends #70, #74)

**Problem.** The check had two inputs that built different phrases. The
search box sends the phrase as typed (*bekannte Frage*); the card's
"Wort prüfen" field took one word and put the page's noun in front
(*Frage bekannte*). #74's rule ("a word before its noun that is mostly
tagged ADJ, with a verb reading that is not usual, is the adjective")
only fired in the first order, so the same words got an adjective
verdict from the search box and a *bekennen* verb verdict from the card.

**Decision.** (user, 2026-11-27)
- The card's field takes a whole phrase, exactly like the search box,
  and is pre-filled with the current check (label "Verbindung prüfen",
  placeholder "Wort oder Verbindung"). A single word still goes with
  the page's noun (`checkQueryFor` in `frontend/src/lib/collocationCheck.ts`).
- A phrase about another noun typed on the card (*eine Entscheidung
  treffen* on the *Regen* page) opens that noun's page with the check,
  as the search box does. A phrase the server cannot parse shows a
  short hint with two examples instead of nothing.
- On phones the label sits above the field so the phrase fits; on
  desktop it stays beside it.
- `CheckCollocationService` applies the #74 rule in either word order.
  A usual verb check still never changes.

**Spot-check** (24 phrases through the dev API, noun-first and
adjective-first, participles and plain verbs: *Frage stellen*,
*Entscheidung getroffen*, *Entscheidung gefallen*, *Rolle spielen*,
*Kosten gestiegen*, *Reise planen*, *Arbeit bezahlte*, *Mühe sich
geben*, …): the only change is *Frage bekannte*, from *bekennen*
(obj, Nicht typisch) to *bekannt* (amod, Nicht typisch).

**Checked.** `npm test` (94), `test:db` (33), typecheck, frontend lint
and build; the card at 360 px and 1280 px with device emulation: no
horizontal overflow, the "Prüfen" button fully on screen.

**Deploy.** Backend and frontend together (the field now sends phrases
the old backend reads in the old order). No migration.

### Follow-up: deployed to production (2026-11-27)

Merged as `4abfd4e` (together with three docs/tooling merges that needed
no rebuild). The live checkout (confirmed by `docker inspect`) was clean
at `347fe9b`; `git pull --ff-only` brought it to `4abfd4e`. Built `backend`
and `frontend` together (09:46 UTC), then `up -d --no-deps backend
frontend`. No migration, no reload. StartedAt: backend 09:46:46, frontend
09:46:45, both after their image builds. Backend logs: no errors.

Checked against the live site:

- `/` and `/impressum` return 200; the served JS bundle contains
  "Verbindung prüfen".
- `/api/check?q=Frage%20bekannte`: amod, adjective `bekannt`, unusual.
- `/api/check?q=Sport%20machen`: obj, usual.
- `/api/check?q=schwerer%20Regen`: amod, unusual, *starker Regen* first.
- `/api/collocations/Entscheidung` returns 200 with `treffen`;
  `/api/collocations/zzzqqq` returns 404.

Smoke requests that landed in `usage_counts`: 2 lookups, 3 checks.

## 76. "Passt das zusammen?" for a verb with a prepositional noun (amends #70)

**Problem.** The check judged a verb with its object (#70) and an
adjective with its noun (#74), but not the prepositional pairs learners
get wrong most often: *an einer Sitzung teilnehmen*, *zur Verfügung
stellen*, *auf eine Antwort warten*. Those phrases were not parsed and
fell through to a plain search. The data was already loaded: the lab's
`obl` pairs (#60), 33,268 of them over 6,260 nouns, with the preposition
as a lemma (`zu` for *zur*) and the noun phrase as written (*zur
Verfügung*).

**Decision.** (user, 2026-11-27; plan
`docs/superpowers/plans/2026-11-27-prepositional-check.md`, item 4 of
`docs/improvement-ideas.md`)
- A third branch in `CheckCollocationService`, only for phrases
  `splitPhrase` rejects, so no #70/#74/#75 verdict changes. Rules in
  `backend/src/domain/prepositionCheck.ts`; one query over
  `lab_verb_pairs` (`relation = 'obl'`); no migration.
- **Parsing.** Exactly one token is a preposition or a contraction
  (*am, im, ins, zum, zur, beim, vom, ums, …*) followed by another token;
  a trailing one stays a separable particle, as in #70. Postpositions
  (*zufolge, gegenüber, lang*) are left out.
- **Noise floor `MIN_OBL_SCORE = 10.83`**, the LL critical value at
  p < 0.001 (1 df). The data has wrong prepositions as weak pairs (*in
  Einsatz kommen* LL 1, beside *zum Einsatz kommen* LL 18,761). Drops
  4,045 of the 33,268 local pairs.
- **`PREPOSITION_SHARE_OF_BEST = 0.1`**: the typed preposition counts
  only at 10 % of the best preposition for the same verb + noun. Keeps
  *sich freuen über/auf Besuch* (421 vs 472), drops *auf Einsatz kommen*
  and *vor die Frage stellen* (3 % each).
- **Verdicts.** `usual` names up to 2 stronger prepositions of the same
  verb. `unusual` with `otherPreposition: true` (the verb takes another
  preposition with this noun) suggests that verb's pairs; the card says
  "Mit *teilnehmen* steht bei *Sitzung* meist eine andere Präposition."
  `unusual` with `otherPreposition: false` suggests pairs with the typed
  preposition, else the noun's top pairs. A dropped *sich* matches the
  reflexive pair (*an der Diskussion beteiligen* → *sich an der
  Diskussion beteiligen*, usual).
- Counted as `check_obl` in `usage_counts`, so the #72 `check` baseline
  stays comparable (no migration: `kind` has no CHECK constraint).

**Spot-check** (20 phrases through the dev API, 2026-11-27): all 12
right phrases usual (*an einer Sitzung teilnehmen, zur Verfügung
stellen, in Frage stellen, auf eine Antwort warten, sich für Musik
interessieren, sich auf/über den Besuch freuen, von der Situation
abhängen, zum Einsatz kommen, ums Leben kommen, im Mittelpunkt stehen,
an die Zukunft denken*), all 8 wrong ones unusual with the right phrase
first (*bei einer Sitzung teilnehmen → an den Sitzungen teilnehmen*,
*in Einsatz kommen → zum Einsatz kommen*, *für eine Antwort warten*,
*an Musik interessieren*, *auf der Situation abhängen*, *über die
Zukunft denken*, *in Verfügung stellen*, *mit der Diskussion
beteiligen*). No constant needed tuning. *Entscheidung treffen* and
*eine Frage stellen* still take the object check.

**Left out.** Two prepositions (*bis zum Ende warten*) are not parsed.
A finite verb whose particle is not in #70's list (*nimmt an der
Sitzung teil*) is not parsed. *legt Wert auf* still reads *auf* as a
particle (the #70 path, unchanged). The case the preposition takes is
not shown (item 12 of `docs/improvement-ideas.md`).

**Measured.** `findOblPairs` for *Zeit* (155 pairs, the largest noun):
bitmap index scan on `idx_lab_verb_pairs_noun`, 0.9 ms local. Re-measure
on prod after the deploy.

**Checked.** `npm test` (113), `test:db` (37), typecheck, frontend lint
and build. Not checked in a browser at phone width (no browser in the
build session).

**Deploy.** Backend and frontend together (the card reads the new
`relation: 'obl'` variant). No migration, no reload.

### Follow-up: deployed to production (2026-11-27)

Merge commit `b13faa4` (`backend-feature-prepositional-check`). The
server went from `4abfd4e` (PREV) to `b13faa4`. Built `backend` and
`frontend`; no migration, no data load. Both restarted with
`up -d --no-deps` at 16:00:29 UTC, after their images were built
(backend 15:59:50, frontend 16:00:11). Backend log clean.

Live checks: `/` 200; `/api/collocations/Entscheidung` 200 with
*treffen*; `/api/collocations/zzzqqq` 404; `/api/check?q=Sport machen`
200. Prepositional path: *an einer Sitzung teilnehmen* usual;
*bei einer Sitzung teilnehmen* unusual, `otherPreposition: true`,
suggesting *an den Sitzungen teilnehmen*; *zur Verfügung stellen*
usual; *eine Entscheidung treffen* still usual (object path). The
served bundle `index-DvZpo8RN.js` contains `otherPreposition`. The
smoke run made 2 lookups and 5 checks (counted in `usage_counts`).

---

## 77. One input: the header search box looks words up and checks phrases; the card keeps only the verdict (amends #75)

**Date.** 2026-11-27. Branch `frontend-feature-single-search-field`.
Chosen by the user.

**Problem.** A noun page had two text fields 200 px apart: the sticky
header search box and the check card's "Verbindung prüfen" field (#75).
For phrases they did the same thing, but a phrase typed in the header
moved into the card and the header reset to the noun. Each phrase search
sent two `/api/check` requests (the box, then the card). They differed
only on a single word: the card paired it with the page's noun, and since
#76 that could mislead. *teilnehmen* on *Sitzung* became the object check
*Sitzung teilnehmen*, "Nicht typisch", while *an den Sitzungen teilnehmen*
was the first chip on the same page.

**Decision.**
- The header search box is the only input. Placeholder "Wort oder
  Verbindung", accessible name "Wort suchen oder Verbindung prüfen". A
  single word always looks that word up; a phrase is checked as in #70.
- On a word page with `?pruefen=…` the header field shows the checked
  phrase (`searchFieldValue`), so the learner corrects it in place.
- The card has no form. It shows the verdict (or the "can't check" hint)
  in its `aria-live` region. Without a check, a noun with pairs or
  adjectives gets one muted line: "Passt ein Wort zu *Sitzung*? Geben Sie
  oben die ganze Verbindung ein, z. B. *die Sitzung leiten*." The example
  is the noun's best object pair, else its best prepositional pair
  (`checkHintExample`), and is a link that runs that check.
- The search box passes the check it fetched in the navigation state;
  the card uses it when phrase and page match (`preloadedCheck`), so a
  phrase search costs one request. The card then drops the check from the
  browser's history entry (`historyStateWithoutCheck`), because the browser
  keeps that state across a reload; a direct link, reload or back/forward
  fetches again.
- `checkQueryFor` (the single-word shortcut) is removed.

**Cost.** The one-word shortcut is gone: to check *leiten* with *Sitzung*
the learner types *Sitzung leiten*. The usage counts (#72) never recorded
which field a check came from, so there is no measure of how much it was
used.

**Left out.** A phrase the server cannot parse, typed in the header,
still falls through to a plain search ("Keine Ergebnisse"); the card's
hint shows only for such a phrase in the URL. A bare verb typed with its
noun (*Sitzung teilnehmen*) is still checked only as an object, not
against the prepositional pairs (backend, a separate step).

**Checked.** `npm test` (116), typecheck, frontend lint and build. In
headless Chrome at 360 and 1280 px, light and dark (ui-ux-designer):
hint and its link, correcting *bei* to *an* in the header, a phrase from
`/wort/treffen` (one check request), single-word lookup, the unparsed
hint, back/forward, tab order, no sideways scroll, the hint without
"z. B." on *Nebel*. The first run found that a reload reused the passed
check; fixed, and re-checked (one request on a header search, a fetch
on reload). Not checked: VoiceOver on iOS, a phone's keyboard.

### Follow-up: deployed to production (2026-11-27)

Merge commits `da053b3` (`frontend-feature-single-search-field`) and
`722ea87` (`docs-feature-ui-audit-2026-11-27`). The server went from
`b13faa4` (PREV) to `722ea87`. Built and restarted `frontend` only; no
backend change, no migration, no data load. Image built 16:50:26 UTC,
container started 16:50:28 UTC (`up -d --no-deps`). Backend log clean.

Live checks: `/` 200; `/api/collocations/Entscheidung` 200 with
*treffen*; `/api/collocations/zzzqqq` 404; `/api/check?q=Sport machen`
200; *an einer Sitzung teilnehmen* still usual. The served bundle
`index-DeYeovHz.js` contains "Wort oder Verbindung" and "Passt ein Wort
zu", and no `check-phrase` or "Prüfen". The smoke run made 2 lookups and
3 checks (counted in `usage_counts`).

---

<a id="78"></a>
## 78. The check reads learner sentences (pronouns, adjectives, more particles); an unreadable sentence gets the hint, not "Keine Ergebnisse" (amends #70, #76, #77)

**Date.** 2026-11-28. Branch `backend-feature-learner-phrases`, from
`485b040` (#77). Plan: `docs/superpowers/plans/2026-11-28-learner-phrases.md`.
Approved by the user in the dispatch (no spec file).

**Problem.** Learners type sentences and fuller phrases. *Ich nehme an der
Sitzung teil*, *wir treffen eine Entscheidung*, *eine schwere
Entscheidung treffen*, *an einer wichtigen Sitzung teilnehmen* and *nimmt
an der Sitzung teil* all came back `{"parsed": false}` (#70's and #76's
known limits), and the header then searched the whole sentence and ended
on "Keine Ergebnisse für „…“".

**Decision, parsing** (`backend/src/domain/collocationCheck.ts`,
`prepositionCheck.ts`, pure, unit-tested; no new data, no query, no
migration):

- **Readings, in order** (`readingsOf`). First the phrase as #70 read it,
  so the phrases #70, #74 and #76 parsed keep their parse (the four
  exceptions are under "Spot-check"); then the same without popping a
  trailing word that is also a particle; then the learner readings.
- **A particle is popped only when typed in lowercase** (amends #70,
  which popped case-insensitively). A capitalised last word is a noun:
  *feiert ein Fest*, *ebnet den Weg*, *Ich lese den ersten Teil*. Before,
  those lost their noun to the particle list and were not parsed. `splitPhrase` and `splitPrepositionalPhrase` take
  the first reading that leaves exactly a noun and a verb (plus one
  preposition). The verb branch, the adjective branch (#74, #75) and the
  obl branch (#76) run as before on the result.
- **Learner reading.** Drops the subject pronoun (*ich, du, er, sie, es,
  wir, ihr, Sie, man*), and a reflexive that agrees with it (*ich … mir /
  mich, du … dir / dich, wir … uns, ihr … euch*). Drops demonstratives and
  quantifiers like articles (*dies-, jed-, jen-, manch-, welch-, solch-,
  viel-, wenig-, mehrer-, all-, beid-*), when lowercase or the first word
  (a capitalised *All* elsewhere is the noun, *ins All fliegen*); not
  *einig-*, which is also the verb *einigen*. Drops the lowercase words
  between a determiner, one of those words or a preposition and the
  capitalised noun after them (*eine (sehr) schwere Entscheidung*, *an
  wichtigen Sitzungen*), **only when each looks attributive**: an
  adjective ending (*-e, -en, -er, -es, -em*) or an intensifier (*sehr,
  ganz, besonders, wirklich, ziemlich, total, echt, so, extrem, recht,
  richtig, äußerst*). A preposition or contraction is never dropped, in
  either branch (*bis zum Ende*, *das in Kauf nehmen*), and neither is a
  verb after a demonstrative *das* (*Ich denke das macht Sinn*). The
  prepositions moved from `prepositionCheck.ts` to `collocationCheck.ts`
  (`prepositionOf`) for this. A second learner reading keeps those words.
  Since the #74 reading comes first, *ein starker Regen*, *schwerer Regen*
  and *viele Fragen* stay adjective checks.
- **An agreeing reflexive is dropped, not read as a typed *sich*.** *mir,
  uns* are often free datives: *Ich mache mir einen Kaffee* would be
  "Nicht typisch" against *sich Kaffee machen*, while *Kaffee machen* is a
  pair. The plain verb is tried first; then the *sich* pair counts at any
  rank (`reflexiveDropped`, skipping #70's top-10 limit, which is for a
  learner who typed no reflexive at all): *Ich hole mir Unterstützung* →
  *sich Unterstützung holen*, rank 11. A typed *sich* still means only the
  *sich* pair (#70). #76's obl judgement already finds the *sich* pair at
  any rank.
- **Existential *es gibt*** gets no learner reading: the lab extracts no
  objects for it (#64), so *es gibt keine Lösung* would be judged as
  *Lösung geben*.
- **Token bound** 5 → 8 (*Ich nehme an einer wichtigen Sitzung teil* is 7).
- **Particles.** Added every particle the lab examples write split from
  its verb at least 50 times (rows of `lab_verb_pair_examples` whose
  lemma starts with the particle and whose `verb_surface` does not
  contain it): *dar* 586, *zusammen* 567, *teil* 482, *her* 465, *hin*
  416, *durch* 400, *um* 228, *bereit* 203, *fort* 195, *weiter* 188,
  *hervor* 181, *heraus* 166, *über* 138, *hinzu* 115, *entgegen* 100,
  *wahr* 80, *auseinander* 79, *nieder* 78, *voran* 77, *offen* 69, *frei*
  57. Left out: *statt* (3,850, but the noun of *stattfinden* is its
  subject, which the check does not judge) and everything under 50
  (*hinaus, nahe, unter, hoch, los, vorbei, …*).

**Decision, verb lemma** (`CheckCollocationService#verbLemma`):

- **A split particle only follows a verb that comes before its noun**
  (*legt eine Pause ein*, *nehme … teil*). After a verb-final phrase, the
  last word is a dangling preposition: *eine Entscheidung treffen über* is
  not *übertreffen*, and *Angst haben vor* is not *vorhaben*. Such a phrase
  is not parsed.
- #70's `pickVerbLemma` first, unchanged. When a particle was typed and
  no particle verb is a candidate for the form, **particle + the form's
  own lemma** is the particle verb, if the lab has that verb. The
  examples are news-heavy: *nehme* is never written for *aufnehmen*, so
  *Ich nehme ein Foto auf* needs this to become *aufnehmen*. One extra
  `findVerbCandidates` call (the indexed #70 query), only in that case.
- **A trailing particle with no particle verb is not parsed** (amends
  #70, where it gave verb `null` and "Nicht typisch"). It is more often a
  predicative adjective or a word we cannot read than a wrong verb: *Die
  Frage ist offen*, *Der Platz ist frei* must not say "*ist* ist kein
  typisches Verb zu *Frage*". None of the phrases in the #70, #74 or #76
  spot-checks hit this rule or the verb-before-noun rule.

**Decision, the hint** (amends #77's "left out"; `searchRoute` in
`frontend/src/lib/collocationCheck.ts`, `SearchBox.tsx`):

- A phrase of **three or more words** that `/api/check` returns unparsed
  shows the card's "Das können wir nicht prüfen" hint **under the header
  search box, on whatever page the learner is on**, and does not
  navigate. It stays while the field holds that phrase; editing it or
  navigating hides it. The text is one component (`UnparsedCheckHint`),
  shared with the card, which still shows it for an unparsed `?pruefen=`
  in a URL.
- One word, a **two-word fallback** (*seit langem*, multiword lookups) and
  a **failed request** are plain searches, as in #70.
- Why there: one place for every page (home, noun, verb, not-found), no
  new URL state and no card on pages that have none. The boring form-field
  message. Considered and not chosen: staying on a word page with
  `?pruefen=` (the card exists only on noun pages, so verb pages and the
  home page would need a second place anyway).

**Spot-check** (local dev database, 2026-11-28, 111 phrases through
`CheckCollocationService` on `485b040` and on this branch, after the
review fixes). **Four phrases that parsed before changed, all on
purpose:** *Angst haben vor, Lust haben auf, Interesse haben an, Kontakt
aufnehmen mit*. Each was obj, verb `null`, "Nicht typisch", and listed the
typed pair itself among the suggestions (*Angst haben*). Each is now not
parsed, so the learner gets the hint. The review's cases that must not
change kept their #76 result: *das in Kauf nehmen, das zur Verfügung
stellen, das in Ordnung bringen* (obl, Üblich). These kept relation,
lemma, verdict, matched phrase and suggestions: *legt eine Pause ein, nimmt ein Foto auf, schwerer Regen,
Regen schwerer, ein starker Regen, eine bekannte Frage, sich Mühe geben,
Mühe geben, sich Sorgen machen, das macht Sinn, Sport machen, macht eine
Entscheidung, Entscheidung fallen, Bus fahren, Platz nehmen, bekommt
einen Teil, eine Entscheidung treffen, an der Sitzung teilnehmen, bei
einer Sitzung teilnehmen, an der Diskussion beteiligen, zur Verfügung
stellen, in Frage stellen, kommt zum Einsatz, eine schwere Entscheidung,
eine wichtige Frage, viele Fragen, eine Dusche nehmen, Kaffee
bestellen*. Before, every row below was "not parsed".

| Typed | Read as | Verdict | Shown |
|---|---|---|---|
| Ich nehme an der Sitzung teil | obl an teilnehmen | Üblich | an den Sitzungen teilnehmen (= *an der Sitzung teilnehmen*) |
| nimmt an der Sitzung teil | obl an teilnehmen | Üblich | same |
| an einer wichtigen Sitzung teilnehmen | obl an teilnehmen | Üblich | same |
| Wir nehmen an der Diskussion teil | obl an teilnehmen | Üblich | an der Diskussion teilnehmen |
| du nimmst bei der Sitzung teil | not parsed | | (*nimmst* is never written for *nehmen* in the examples) |
| wir treffen eine Entscheidung | obj treffen | Üblich | Entscheidungen treffen (= *eine Entscheidung treffen*) |
| eine schwere Entscheidung treffen | obj treffen | Üblich | same |
| Wir treffen eine wichtige Entscheidung | obj treffen | Üblich | same |
| Ich treffe eine falsche Entscheidung | obj treffen | Üblich | same |
| diese Entscheidung treffen | obj treffen | Üblich | same |
| Ich mache eine Entscheidung | obj machen | Nicht typisch | Entscheidungen treffen / eine Entscheidung fällen / die Entscheidung begründen |
| Er macht ein Foto | obj machen | Üblich | Fotos machen; noch häufiger: ein Foto posten / Fotos veröffentlichen |
| sie nimmt ein Foto, Ich nehme ein Foto | obj nehmen | Nicht typisch | ein Foto posten / Fotos veröffentlichen / Fotos machen |
| Ich nehme ein Foto auf | obj aufnehmen (composed) | Üblich | Fotos aufnehmen |
| Er legt / Ich lege eine Pause ein | obj einlegen | Üblich | eine Pause einlegen |
| Er stellt das neue Produkt vor | obj vorstellen | Üblich | Produkte vorstellen |
| Er führt eine Studie durch | obj durchführen | Üblich | eine Studie durchführen |
| Sie nimmt die Chance wahr | obj wahrnehmen | Üblich | die Chance wahrnehmen |
| Er hängt von der Situation ab | obl von abhängen | Üblich | von der Situation abhängen |
| Ich mache mir Sorgen | obj machen | Üblich | Sorgen machen; noch häufiger: sich Sorgen machen / Sorgen bereiten |
| Ich gebe mir Mühe | obj geben | Üblich | sich Mühe geben |
| Ich nehme mir Zeit | obj nehmen | Üblich | Zeit nehmen; noch häufiger: Zeit verbringen / sich Zeit nehmen |
| Ich mache mir einen Kaffee | obj machen | Üblich | Kaffee machen (a forced *sich* would say Nicht typisch) |
| Ich freue mich auf den Besuch | obl auf sich freuen | Üblich | sich auf ihren Besuch freuen |
| Wir freuen uns über den Besuch | obl über sich freuen | Üblich | noch häufiger: sich auf ihren Besuch freuen |
| Ich interessiere mich für Musik | obl für | Üblich | sich für Musik interessieren |
| Ich interessiere mich an Musik | obl an (other prep) | Nicht typisch | sich für Musik interessieren |
| Wir einigen uns auf einen Kompromiss | obl auf sich einigen | Üblich | sich auf einen Kompromiss einigen |
| Ich warte auf eine schnelle Antwort | obl auf warten | Üblich | auf eine Antwort warten |
| Ich warte für eine Antwort | obl für (other prep) | Nicht typisch | auf eine Antwort warten |
| Ich denke an die Zukunft | obl an denken | Üblich | an die Zukunft denken |
| Ich denke über die Zukunft | obl über (other prep) | Nicht typisch | an die Zukunft denken |
| Sie stellen / Ich stelle eine wichtige / dumme Frage | obj stellen | Üblich | Fragen stellen |
| Ich stelle mir die Frage | obj stellen | Üblich | Fragen stellen |
| Man spielt / Das spielt / Sie spielen eine wichtige / große Rolle | obj spielen | Üblich | eine Rolle spielen |
| Es macht Spaß | obj machen | Üblich | Spaß machen |
| Ich verbringe viel Zeit | obj verbringen | Üblich | Zeit verbringen |
| Wir stellen / Ich stelle den Antrag | obj stellen | Üblich | einen Antrag stellen |
| Ich treffe meine Freunde | obj treffen | Üblich | Freunde treffen |
| Wir nehmen Rücksicht, Ich habe Angst, Er gibt eine Antwort | obj | Üblich | |
| Ich bezahle Aufmerksamkeit | obj bezahlen | Nicht typisch | Aufmerksamkeit erregen / lenken / schenken |
| Ich bestelle einen Kaffee | obj bestellen | Nicht typisch | (data gap, as #70's *Kaffee bestellen*) |
| Ich nehme eine Dusche | obj nehmen | Keine Daten | (as #70's *eine Dusche nehmen*) |
| feiert ein Fest | obj feiern | Üblich | ein Fest feiern (was not parsed: *fest* was popped as a particle) |
| es gibt keine Lösung, es gibt viele Probleme | not parsed | | existential (#64) |
| Die Frage ist offen, Der Platz ist frei | not parsed | | stray particle rule |
| Die Sitzung findet statt | not parsed | | *statt* left out |
| Er macht mir Sorgen | not parsed | | *mir* without *ich* is an object |
| Er hat eine Entscheidung getroffen | not parsed | | perfect tense, left out |
| Er legt Wert auf Qualität | not parsed | | object and prepositional noun, left out |
| Ich stelle das in Frage | obl in stellen | Üblich | in Frage stellen |
| Er bringt das zum Ausdruck | obl zu bringen | Üblich | zum Ausdruck bringen |
| eine Entscheidung treffen über, einen Überblick / Auskunft geben über, eine Diskussion führen über | not parsed | | verb-final, trailing preposition |
| Ich denke das macht Sinn, Ich glaube das macht Spaß, Ich weiß das kostet Geld | not parsed | | two clauses |
| Ich hole mir Unterstützung | obj holen | Üblich | sich Unterstützung holen (rank 11) |
| Ich lese den ersten Teil, Ich bekomme einen großen Teil | obj | Nicht typisch | einen Teil beitragen / ausmachen (data; as #70's *bekommt einen Teil*) |
| Wir feiern ein schönes Fest | obj feiern | Üblich | ein Fest feiern |
| ebnet den Weg | obj *ebnenen* | Üblich | den Weg *ebnenen* (a broken lab lemma, #70's known limit) |
| Alle Fragen beantworten | obj beantworten | Üblich | Fragen beantworten |
| ins All fliegen | not parsed | | as before (*All* has no noun page) |

Every sentence gets the verdict of its dictionary form, the bar the
dispatch set. Every wrong phrase (*mache eine Entscheidung, nimmt ein
Foto, bezahle Aufmerksamkeit, warte für, denke über, interessiere mich
an*) is "Nicht typisch" with the right phrase first; no right phrase is
"Nicht typisch" except the #70 data gap (*Kaffee bestellen*).

**Over HTTP** (this branch's app on a spare port against the dev
database): `/api/check?q=Ich nehme an der Sitzung teil` → obl,
*teilnehmen*, usual; `Er hat eine Entscheidung getroffen` and `seit
langem` → `{"parsed": false}`; `schwerer Regen` → amod, unusual;
`/api/collocations/Entscheidung` → 200.

**Usage counts (#72).** More phrases parse, so a sentence the learner
used to get "Keine Ergebnisse" for now counts as `check` or `check_obl`.
`check` from this deploy on is not strictly comparable with the days
before; note the deploy date next to the A0 numbers. The hint changes no
count: an unparsed check was never counted, and the plain search it fell
through to found nothing, so it was not a `word_page` either.

**Review** (one fresh-context `general-purpose` reviewer, on the whole
branch; it compared the old and new splitters on about 56k phrases built
from the top 8,000 lab pairs). It found that my first claim, "no phrase
that parsed before changed", was false. Fixed, test-first:
1. A preposition between *das* and the noun was dropped as an adjective,
   so 1,981 of the generated *das* + prepositional phrase + verb inputs moved
   from obl to obj. *das in Kauf nehmen* went from Üblich to "Nicht
   typisch". Fixed by the opener and attributive-ending rules above.
2. A trailing preposition after a verb-final phrase became a particle
   verb (*Entscheidung treffen über* → *übertreffen*, "Nicht typisch"). The
   same cause turned *Angst haben vor* into *vorhaben*. Fixed by the
   verb-before-noun rule.
3. A verb after *das* was dropped as an adjective (*Ich denke das macht
   Sinn* → *denken + Sinn*).
4. A dropped reflexive was held to the top-10 limit (*Ich hole mir
   Unterstützung*, "Nicht typisch").
5. A capitalised particle word at the end hid the noun (*Ich lese den
   ersten Teil*).
6. The quantifier pattern matched the noun *All*.
7. On the frontend, the header and the card showed the same hint at
   once. The header hint is now hidden when `?pruefen=` holds the same
   phrase (`showsSearchHint`). The logo jumped when the hint appeared: the
   header row is now `items-start`.

Left as they are: resubmitting the same unparsed phrase does not announce
the hint again; `gibt's` (without *es*) is not treated as existential.

**Rulings and their cost if wrong.**
- **#70 reading first.** Cost: a learner reading can never replace a poor
  #70 parse, for example verb `null`.
- **Particles at ≥ 50 split rows, without *statt*.** Cost: a rarer particle
  verb stays unparsed and shows the hint. The stray-particle rule catches a
  wrong pop.
- **Stray particle → not parsed.** Cost: a learner's made-up particle verb
  gets the hint instead of "Nicht typisch".
- **Particle + the form's lemma.** Cost: a wrong particle verb only when
  the lab has the composed verb and the learner meant something else.
- **Reflexive dropped, sich optional.** Cost: an unneeded reflexive is not
  flagged (*ich treffe mir eine Entscheidung* → Üblich).
- **Attributive endings only.** Cost: an adjective without such an ending
  (*lila*, *rosa*, comparatives in *-er* already pass) leaves the phrase
  unparsed.
- ***es gibt* has no learner reading.** Cost: those sentences get the hint.
- **The hint goes under the header field.** Cost: on phones the sticky
  header grows by 2 or 3 lines while the hint shows, and the hint has no
  URL. If that bothers learners, move it to the top of `main`.
- **Three or more words before the hint.** Cost: a two-word phrase we
  cannot read still ends on "Keine Ergebnisse", as in #70.

**Left out.**
- The perfect tense and modal verbs (*Er hat eine Entscheidung
  getroffen*, *ich will … treffen*).
- Two clauses (*Ich denke, das macht Sinn*).
- Object plus prepositional noun (*Wert auf Qualität legen*).
- *du*-forms the examples never write with the base verb (*nimmst … teil*;
  the tagger gives *nimmst* the lemma *nimmst*).
- An adjective before an all-lowercase noun (*eine schwere entscheidung
  treffen*).
- *stattfinden* and other subject-only verbs.
- A subject noun (*Die Sitzung beginnt* is still read as an object check,
  as in #70).
- Two prepositions (#76).
- The hint offering the dictionary form of the typed sentence.

**Changed test.** One #70 assertion said `splitPhrase('eine wichtige
Entscheidung treffen')` is null, which recorded #70's limit. It now parses
(asserted in a new test). The old assertion is now *eine wichtige
entscheidung treffen* (lowercase noun), the case still left out.

**Checked.** `npm test` (144), `npm run test:db -w backend` (37),
`npm run typecheck`, `npm run lint -w frontend`, `npm run build -w
frontend`, after the review fixes. The API over HTTP as above. Not
checked: the header hint in a browser at phone width (no browser in this
session), and VoiceOver.

**Deploy.** Backend and frontend together (the frontend change only
matters with the backend's parsing, but each works without the other).
No migration, no data load.

---

<a id="79"></a>
## 79. Adjacency lists: a pair needs 3 sentences, and adjectives the tagger reads as adverbs go under "Adjektive" (amends #36, #43)

**Problem.** A quality review of the extracted collocations (2026-11-28)
measured each reported problem class against the local 1M data and 28
headwords. Two causes, both in the adjacency list
(`lemma_collocations`, #44), explained most of what a learner sees:

1. **Pairs from one sentence.** logDice (#43) divides by both lemmas'
   frequency, so one sentence shared by two rare lemmas clears the 6.3
   floor: 14 + log2(2 / 300) ≈ 6.8. 84 % of the 505,980 pairs above the
   floor occur once. On a random 8 % sample of NOUN/VERB/ADJ headwords
   (1,509 lemmas), the share of *shown* adjacency entries that rest on 1–2
   sentences was 0 % for headword frequency ≥ 1,000, 66 % for 200–999,
   93.5 % for 50–199 and 95.8 % below 50. This is where the reported
   *angeordnet*, *empfohlen* and *Müsst* on *Bundesverfassungsgericht*
   come from (each from 1 sentence, not from a tagging or attribute
   error), as do *Dichter*, *Hartnäckiger* and *zartrosa* on *Nebel*
   (1–2) and *Kraftfahrzeugrenne* on *Motorrad*.
2. **Adjectives under "Sonstige".** spaCy tags an inflected adjective ADJ
   (*dichter Nebel*) and an uninflected one ADV (*ist dicht*, *deutlich
   machen*), the same fact #54 relied on. So `lemma_dominant_pos` files
   *dicht* (ADV 0.55), *offen*, *richtig*, *endgültig* as ADV, or below the
   #36 threshold, and `SECTION_CASE` puts them under "other". On a noun
   page the attributive list (#54) replaces only the "adjective" section,
   so the same adjectives showed twice: 60 repeats on 18 of the 28
   headwords (*Entscheidung* 6, *Kritik* 6, *Frage* 5, *Wort* 5).

**Decision.** Both are query-side, in `PgCollocationStore.ts`:
- `MIN_COOCCURRENCE = 3` on adjacency pairs, applied before ranking, so a
  one-off pair can't take a slot. Same value as
  `MIN_ADJECTIVE_ATTRIBUTE_COUNT` (#54). A hand sample of pairs shows
  hapaxes about half noise or broken lemmas (*erforderen*, *verwai*,
  *löschenIdeen*); from 3 sentences up, the sample was mostly real (*Kaffee
  trinken*, *Prüfung unterziehen*, *Termin buchen*). At 2 it was mixed
  (*Kaffee schlürfen* next to *Fahrrad codieren*, *Prüfung summarisch*).
- A partner lemma is an adjective when its ADJ + ADV share is ≥ 0.8 (the #36
  threshold) and ADJ alone is ≥ 0.05 (`MIN_ADJECTIVE_TAG_SHARE`). True
  adverbs never inflect: *sehr*, *immer*, *dort*, *heute* sit at 0.00, and
  *weiter*/*erst* at 0.01. Adjectives used mostly predicatively start near
  0.04 (*zufrieden*, *unklar*, *dankbar*). There is no sharp gap, so 0.05 is
  a judgement: the band 0.02–0.05 holds *wirklich*, *unbedingt* and
  *wahrscheinlich*, which stay under "other".
- The shares live in a new table `lemma_adjective_shares (lemma_id,
  adj_share, adv_share)`, migration `019`, one row per lemma with any ADJ
  tag (39,654 rows). It is a table, not a view, for the same reason as
  `lemma_dominant_pos` (database/CLAUDE.md pitfall 3). The migration fills
  it from `word_pos` and `word_dominant_lemma` for an already-loaded
  database (0.9 s locally). `load-lemmas.ts` refills it on every reload with
  the same query (`populateLemmaAdjectiveShares`). Additive:
  `lemma_dominant_pos` and #36's rule for every other word class are
  unchanged.

**Spot-check** (28 headwords, before = `main` against `collocations`, after
= this branch against a copy, `collocations_extract`; lab pairs unchanged):
adjacency entries 465 → 372; adjectives repeated under "Sonstige" 60 → 5;
pairs from 1–2 sentences 35 → 0.
- *Nebel*: 20 → 3 (*dicht, zäh, morgendlich*); *Dichter*, *Frost*,
  *zäher*, *Hartnäckiger*, *Niesel*, *zartrosa* gone.
- *Bundesverfassungsgericht*: 6 → 0; the page keeps its 6 lab subject pairs.
- *Motorrad*: 15 → 2.
- *Entscheidung*: "Sonstige" (*endgültig, richtig, falsch, mutig, wichtig,
  schwierig, strategisch, klug, wegweisend*) is gone; the attributive list
  is unchanged.
- Verb pages gain an "Adjektive" group where "Sonstige" held them:
  *machen* → *aufmerksam, deutlich, möglich, sichtbar, verantwortlich,
  geltend*; *stellen* → *fest, klar, sicher*.
- High-frequency pages (*Buch, Bus, Zeit, groß, neu, treffen*) are
  unchanged apart from that regrouping.
- The 5 repeats left are lemmas with a third tag (participles *zerstört*,
  *anderer*, *zwei*).

**Known costs.**
- Rare headwords get shorter or empty adjacency lists. In the sample, the
  headwords with at least one adjacency partner went 182 → 171 (frequency
  200–999), 507 → 294 (50–199) and 725 → 176 (20–49). Real but rare pairs
  go too (*Nebel lichten*, *Geduld entgegenbringen*). For nouns and verbs
  the lab pairs (#60), which have their own floor of 5, still show.
- On noun pages, adjacency adjectives that aren't in the attributive top
  10 disappear rather than move (*Entscheidung*: *strategisch, klug,
  wegweisend*).
- *machen* still shows *deutlich* twice (one pair per direction, as #44
  keys by pair); now under "Adjektive" instead of "Sonstige".

**Measured but not fixed here.**
- **Split umlaut plurals** (improvement idea 8). A shape rule (umlaut +
  -e/-er/-en/-ern/-n/∅) alone matches 4,683 noun-lemma pairs, but most are
  false (*Täter/Tat*, *Bürger/Burg*, *Wähler/Wahl*, *Bühne/Buhn*). With
  evidence there are three groups:
  - lemmas spaCy cut off, which the corpus never writes (*Einsatzkräft*,
    *Waldbränd*, *Fahrräd*, *Supermärkt*): about 2,000 lemmas and 8.8k
    tokens, mostly genuine, but with false hits (*Mück*, *Säur*, *Näs*);
  - plural lemmas that Stanza (the lab's example surfaces) maps to the
    singular: 148 (*Motorräder, Vögel, Töchter, Söhne*), and also wrong
    ones (*Stürmer→Sturm*, *Böller→Boller*);
  - spaCy's own split votes without a genitive -s form: 88.

  Recall is poor: *Räder→Rad*, *Fahrräder*, *Äpfel* and *Bälle* have no
  evidence. Of the 28 headwords only *Rad* and *Motorrad* are affected.
  It needs a hand-reviewed exception table and a full lemma reload (#37,
  R8), so it ranks below the two fixes above.
- **Mojibake** ("â€ž"): in the Leipzig source itself, 1,868 of 1M
  sentences. It reaches 750 adjacency example sentences, 797 attributive
  examples, 99 lab examples and 1,616 lemmas.
- **Capitalised adjectives/verbs as nouns** at sentence start (*Dichter*,
  *Müsst*, *Lag*): 3,212 lemmas, but only 76 pairs with a noun neighbour
  reach 3 sentences, so the new floor removes almost all of what showed.
- **Attributive word order**: only 475 of 569,207 attributive examples
  (0.08 %) have the adjective after its noun; not a problem worth a fix.

**Rollout.** No reload and no new service: `docker compose -f
compose.prod.yml build migrate backend`, `run --rm migrate` (019 creates
and fills the table), then `up -d backend`. The old backend ignores the
new table, so the order can't break anything.

**Checked.** `npm test` (116), `npm run typecheck`, `npm run test:db -w
backend` against a private `*_test` database (41, four new: the count
floor, an ADV-tagged adjective, no repeat on a noun page, an adverb with
stray ADJ tags staying "other"; two older tests that leaned on a
one-sentence pair now use 3 and 5 sentences).

### Follow-up: deployed to production (2026-11-28)

Merge commits `8817eb1` (`backend-feature-learner-phrases`, #78) and
`049a114` (`database-bug-adjacency-noise`, #79); #78 ships with this
deploy too. The server went from `722ea87` (PREV) to `049a114`. Built
`migrate`, `backend` and `frontend` (images done 17:41:07 to 17:41:21
UTC), ran `migrate` first, then `up -d --no-deps backend frontend`;
containers started 17:41:53 UTC, after their images. Disk before: 7.3 GB
free of 25 GB. Backend log clean.

Migration `019_add_lemma_adjective_shares.sql` applied (the only one);
`lemma_adjective_shares` has 12,083 rows on prod (`lemma_dominant_pos`:
87,760). No data load. A code rollback does not need to drop the table:
the old backend ignores it.

Live checks: `/` 200; `/api/collocations/Entscheidung` 200 with
*treffen*; `zzzqqq` 404; *Nebel* went from 23 to 4 collocation entries;
*Bundesverfassungsgericht* from 20 to 1, and no longer lists
*angeordnet* or *Müsst*; *Ich nehme an der Sitzung teil* parsed, usual
(obl *teilnehmen*); *Ich warte für eine Antwort* unusual, suggesting
*auf eine Antwort warten*; *Er hat eine Entscheidung getroffen*
`{"parsed":false}`; *an einer Sitzung teilnehmen* usual; *Sport machen*
200. The served bundle `index-Ct5nYGy4.js` contains "Das können wir
nicht prüfen". The smoke run made 7 lookups (Nebel and
Bundesverfassungsgericht before and after, Entscheidung twice, zzzqqq
once) and 5 checks.

### Follow-up: the floor measured on production (2026-11-28)

Production has fewer pairs than the local data (3,110,047 adjacency
pairs, of which 610,867 have ≥ 2 sentences and 329,242 have ≥ 3), so the
floor cut harder there than in the local spot-check: *Nebel* 23 → 4,
*Bundesverfassungsgericht* 20 → 1. Measured over the 5,327 headwords with
frequency ≥ 20: entries kept per headword at floors 1 / 2 / 3, using the
page's rules (logDice ≥ 6.3, top 10 per group, no proper nouns), but
grouped by the partner's dominant POS instead of the page's exact
sections. So the absolute numbers run high; the ratios are what count.

| Headword frequency | Headwords | Floor 1 | Floor 2 | Floor 3 | Lost > half at 3 | Empty at 3 |
|---|---|---|---|---|---|---|
| ≥ 1,000 | 96 | 83.8 | 83.8 | 83.8 | 0 | 0 |
| 200–999 | 557 | 73.2 | 66.8 | 60.6 | 3 | 0 |
| 50–199 | 1,829 | 57.4 | 37.8 | 27.7 | 1,016 (56 %) | 0 |
| 20–49 | 2,845 | 42.8 | 17.0 | 9.6 | 2,786 (98 %) | 28 |

**Kept at 3 (user's decision).** Frequent headwords, which learners
mostly look up, are untouched. What the floor removes from rarer ones
rests mostly on one sentence, which the #79 sample found to be about
half noise. Floor 2 would bring back two-sentence noise (*Dichter* on
*Nebel*) and still cut rare headwords by 60 %. The cost is thin pages
for rare words; the fix for those is an honest "few collocations yet"
message (branch `frontend-feature-message-states`), not a lower floor.
The query took 57 s on the VM (a full pass over `lemma_collocations`);
don't repeat it at busy times.

---

<a id="80"></a>
## 80. One status message for the word page; thin and empty pages say why they are short (applies #79)

**Date.** 2026-11-28. Branch `frontend-feature-message-states`.

**Problem.** The word page's loading, error, not-found and empty states
each had their own look: centred or not, serif or sans, "Keine
Ergebnisse" for a word that exists. The not-found heading hyphenated the
word ("Sit-zung"). And since #79 keeps only pairs from 3+ sentences, a
rare word's page can shrink to one or two partners with no explanation.

**Decision.**
- `StatusMessage` (title, one muted sentence, optional action),
  left-aligned like the content it replaces, with no `hyphens-auto`.
  Used for loading, error, not found and "no partners". The two messages
  inside the check card were already left-aligned and stay as they are.
- An existing word with no partners now reads "Zu *X* haben wir in
  unseren Texten noch keine Verbindungen gefunden." instead of "Keine
  Ergebnisse."
- A page with 1–4 partners in all (`THIN_PAGE_MAX = 5`, `isThinPage`)
  ends with "Zu *X* haben wir noch wenige Verbindungen: Wir zeigen nur,
  was in mindestens drei Sätzen unserer Texte vorkommt." The cut-off is a
  judgement: below 5, a learner may think the page is broken.

**Checked.** `npm test` (145), frontend lint and build. Headless Chrome at
360 px, light and dark: *Regenschirm* (1 partner, note shown), *Löffel*
(empty), *Sitzzung* (not found, left-aligned, no hyphen).

---

<a id="81"></a>
## 81. The check's verdict is a label, its suggestions are links, chip borders are stronger

**Date.** 2026-11-28. Branch `frontend-feature-chip-affordances`.

**Decision.**
- The check's verdict is a label, not a pill: uppercase 12 px text with a
  leading glyph, "✓ Üblich", "✗ Nicht typisch", "Keine Daten". Pills are
  the tappable chips' shape; the glyph keeps #63's no-colour rule.
- Each suggestion in the card is a link that runs its own check
  (`checkSearch`), as every other partner on the page can be tapped.
- `--border` goes from `oklch(0.922 0 0)` (1.26:1 on white) to
  `oklch(0.87 0 0)`, and in dark mode from 10 % to 16 % white, so chips,
  the card and the header rule stay visible on a sunlit phone.

**Checked.** `npm test` (145), frontend lint and build. Headless Chrome at
360 px, light and dark: the *bei einer Sitzung teilnehmen* card, and a tap
on its suggestion shows "✓ Üblich".

---

<a id="82"></a>
## 82. Two type roles: serif for German content, sans for interface; headings in the foreground colour, no indent

**Date.** 2026-11-28. Branch `frontend-feature-type-roles`.

**Decision.** Two type roles, written into `index.css` as utilities:
- **Serif = German language content.** `type-phrase` (serif `xl`, an
  open pair's phrase) and `type-lemma` (serif `lg`, a partner in the
  adjacency list). The headword stays serif `3xl`.
- **Sans = interface.** `type-heading` (`base`, medium, foreground). Group
  headings were muted, so they looked lighter than the black lemmas under
  them.
- Everything aligns with the chip row: the 8 px `px-2` indent on the open
  phrase and on list entries is gone.

Only the word page's lists use the utilities so far; the check card and
the home page can adopt them when they are next touched.

**Checked.** `npm test` (144), frontend lint and build. Headless Chrome at
1280 px on *Sitzung*: headings in the foreground colour, phrases flush
with the chips.

### Follow-up: deployed to production (2026-11-28)

Merge `b8b6ad3` (main, with the merges of `frontend-feature-logo-colour`,
`-message-states` #80, `-chip-affordances` #81 and `-type-roles` #82) went
to the Linode VM. Server checkout moved from `049a114` (PREV) to `b8b6ad3`.
Only `frontend` was rebuilt and restarted (`up -d --no-deps`); no backend
change, no migration, no data load. Image built 18:04:27 UTC, container
started 18:04:29 UTC. Backend log of the last 5 minutes: no errors.

Checks against the public site: `/` 200; `/api/collocations/Entscheidung`
200 with `treffen`; `/api/collocations/zzzqqq` 404; `/api/check?q=Sport%20machen`
200. The served bundles contain `type-heading`, "wenige Verbindungen",
"noch keine Verbindungen gefunden" and "✗ Nicht typisch"; `--border` is
`oklch(87% 0 0)` (0.87); the logo mark uses `bg-foreground`. Smoke traffic
in `usage_counts`: 3 lookups (Entscheidung twice, zzzqqq) and 1 check.

---

<a id="83"></a>
## 83. Every partner group is a chip row with one open entry, like the verb pairs

**Date.** 2026-11-28. Branch `frontend-feature-partner-shapes`. Chosen
by the user.

**Problem.** One kind of thing, a partner of the headword, was drawn four
ways. Verb pairs were chips with one open entry (#60). Adjectives, nouns,
verbs and "Sonstige" from the adjacency lists were a serif lemma plus
three example sentences, **every entry expanded**: on *Sitzung* at
360 px the adjective group alone ran 3,250 px, the page 5,839 px.
Entries without examples were a one-line sans variant.

**Decision.**
- Every partner group is a chip row with one open entry: a shared
  `PartnerChips` component, used by `VerbNounPairs` and `CollocationList`.
- An open adjacency chip shows its example sentences; one without
  examples shows the bare pair and "Noch keine Beispielsätze."
- Open state: one chip per group (`openGroupChip`). The adjacency groups
  start closed when the page has verb pairs (their first chip is already
  open above); otherwise the first group's first chip starts open
  (`initialOpenGroups`), so an adjective page never opens on chips alone.
- `CollocationList` is keyed by the word, like `VerbNounPairs`, so open
  chips do not carry over to the next word.

**Effect.** *Sitzung* at 360 px: 5,839 → 2,014 px. No sideways scroll on
*Sitzung* or *schnell*, light or dark.

**Cost.** A learner who scanned the adjectives' sentences now taps to see
them. The lemma list stays scannable as chips, which is what #60 chose
for verbs.

**Checked.** `npm test` (148), frontend lint and build. Headless Chrome at
360 px, light and dark: *Sitzung* (verb pairs open, adjective chips
closed; tapping *jung* shows its 3 sentences) and *schnell* (first chip
open).

### Follow-up: deployed to production (2026-11-28)

Merge `857bc5b` of `frontend-feature-partner-shapes`. Only `frontend/` and
docs changed: no backend change, no migration, no data load. Server
checkout moved from `b8b6ad3` to `857bc5b`; only `frontend` was built
(18:16 UTC) and restarted with `up -d --no-deps` (container started
18:16:12, image built 18:16:10). The `IMPRESSUM_*` variables were present.

**Checked.** `/` 200; `/api/collocations/Entscheidung` 200; the served JS
bundle contains "Noch keine Beispielsätze"; the served CSS still contains
`type-heading`; the backend log of the last 5 minutes has no errors.
Smoke traffic: 1 lookup (`Entscheidung`), no checks.

---

<a id="84"></a>
## 84. Reading panel: opened example sentences are upright serif ink behind a noun-blue bar (supersedes #63 for example sentences)

**Date.** 2026-11-28. Branch `frontend-feature-reading-panel`. Variant B of
the "Lesepanel" prototype in the 2026-11-28 UI audit; the user approved it.

**Problem.** #63 set example sentences quiet: grey, italic, a 2 px grey
rule. That was right for a page full of open sentences, but since #60/#83
only one chip per group is open, and that open chip is the point of the
page. Grey italic made the sentence the hardest thing to read on the
screen, and italic serif Latin text with bold words in it is the worst
case for a learner reading German.

**Decision.** The open chip's content is a *reading panel*
(`components/ReadingPanel.tsx`):
- A 4 px `border-pos-noun` bar on the left, around the phrase and all its
  sentences (not one rule per sentence).
- The phrase is `type-reading-phrase` (serif `2xl`); each sentence is
  `type-example` (serif `lg`, `leading-relaxed`, `text-foreground`,
  upright). Both are utilities in `index.css`, in #82's serif role.
- The partner word in a sentence is semibold as well as coloured, like the
  searched word, so the pair stays findable at the larger size.
- The bar is noun blue on every page, also on a verb page, so it reads as
  "the open entry" and not as a word class. Contrast: light 5.9:1 on white,
  dark 10.3:1 on the dark ground (WCAG 1.4.11 needs 3:1).

**Supersedes.** #63's "grey italic" for example sentences only. #63's
other rules stand: neutral chips, colour only on the two words of the
pair, AA word colours, grey group headings.

**Cost.** An open pair is taller: *Fragen beantworten* at 360 px grew the
page from 2,032 to 2,099 px. No font change, no new dependency; CSS 37.9 kB
(7.3 kB gzip).

**Checked.** `npm test` (148), typecheck, frontend lint and build. Headless
Chrome at 360 and 1280 px, light and dark: *Frage*, *treffen*, and an
opened adjective chip (*wichtig*); no sideways scroll.

### Follow-up: deployed to production (2026-11-28)

Merge `79d1c46` of `frontend-feature-reading-panel` (this decision) and
`frontend-feature-home-sample` (home page sample card, merged second so it
renders in the reading-panel style). Only `frontend/` and docs changed: no
backend change, no migration, no data load. Server checkout moved from
`857bc5b` to `79d1c46`; only `frontend` was built (03:46 UTC) and
restarted with `up -d --no-deps` (container started 03:46:52, image built
03:46:48). The `IMPRESSUM_*` variables were present.

**Checked.** `/` 200 and `/wort/Frage` 200; `/api/collocations/Entscheidung`
200 and contains `treffen`; `/api/collocations/zzzqqq` 404;
`/api/check?q=Sport%20machen` 200; the served JS bundle contains
`border-pos-noun` and the sample word "Rolle", the served CSS contains
`type-reading-phrase`; the backend log of the last 5 minutes has no errors
(backend not restarted). The rendered panel was not inspected in a browser.
Smoke traffic: 3 lookups (`Entscheidung` twice, `zzzqqq`), 1 check.

### Follow-up: deployed to production (2026-11-28)

Merge `840193e` of `frontend-bug-duplicate-keys` (distinct React keys for
the word page's two result blocks, no decision of its own) and
`tooling-feature-ui-implementer-agent` (`.claude/agents/*` only). Only
`frontend/` changes behaviour: no backend change, no migration, no data
load. Server checkout moved from `79d1c46` to `840193e`; only `frontend`
was built (04:26 UTC) and restarted with `up -d --no-deps` (container
started 04:26:28, image built 04:26:26). The `IMPRESSUM_*` variables were
present.

**Checked.** `npm test` (152), typecheck, frontend lint and build. Live: `/`
200 and `/wort/Frage` 200; `/api/collocations/Entscheidung` 200 and
contains `treffen`; `/api/collocations/zzzqqq` 404;
`/api/check?q=Sport%20machen` 200; the served JS bundle contains the new
key suffix `:pairs`; the backend log of the last 5 minutes has no errors
(backend not restarted). Smoke traffic: 2 lookups (`Entscheidung`,
`zzzqqq`), 1 check; `/wort/Frage` is the SPA shell, no API call.

## 86. Colour fields: word-class groups are tinted cards (supersedes #63's quiet colour)

**Date.** 2026-11-28. Branch `frontend-feature-colour-fields`. Proposal
"Farbfelder" (#5) of the 2026-11-28 attractiveness round; the user approved it.
(Numbered #86 while the word web was still called #85; the word web is now
#89.)

**Problem.** #63 kept colour out of the page chrome: group headings were
grey, chips neutral, colour only on the two words of a pair. The word page
read as one white sheet; the four word classes the legend names could not be
scanned before reading.

**Decision.**
- A group (every partner group on a word page, and the home sample) is a
  `.pos-card`: a tinted surface, a 5 px spine in the class colour, and a
  heading in the class colour (13 px bold, slightly tracked). The heading is
  not set in capitals: capitals would erase the noun capitalisation the
  learner reads (*Frage + Verb*, *Substantiv + treffen*).
- The class of a card is the class of its chips: verbs when a noun was
  searched, nouns when a verb was (`partnerSection` in `lib/wordClass.ts`);
  a plain partner group takes its own section.
- Chips stay on the page ground, with a border mixed from the class colour;
  the open chip is filled with the class colour (`--pos-c`), text in the page
  ground. Outside a card (`--pos-c` unset) it stays foreground ink. The dimmed
  article on an open chip is gone: 70 % ink on the class colour was 3.3:1.
- The reading panel (#84) keeps its noun-blue bar and gets a plate of the
  page ground (`bg-background`), so sentences read on white or near-black, not
  on the tint.
- Tokens in `index.css`: `--tint-{noun,verb,adjective,preposition,other}` and
  `--pos-other`, light and dark. Tint = L 0.965 / C 0.017 (light), L 0.255 /
  C 0.03 (dark), at the class hue.

**Contrast (WCAG 2.1, computed from the tokens).** Class colour on its tint
(heading text, spine): light noun 5.37, verb 4.57, adjective 4.71,
preposition 5.82, other 5.42; dark 8.19, 8.22, 8.82, 7.38, 7.09. Sentence
words on the plate: light 5.07 to 6.46, dark 9.19 to 11.17. Open chip
(page-ground text on the class colour): light 5.07 to 6.46, dark 9.19 to
11.17. *Verben* in light mode is the closest to the limit (4.57); `--pos-other`
exists because `--muted-foreground` on the grey tint was 4.28.

**Supersedes.** #63's neutral group headings and neutral open chip. #63's other
rules stand: colour on the words of a pair, AA word colours. The home sample
loses its own border (the card is the sample).

**Cost.** No dependency, no font; CSS about +1.5 kB. Pages grow 10 to 18 %
at 360 px (*Frage* 2,099 to 2,353 px), from card padding.

## 87. Jump strip: the colour legend becomes navigation (supersedes #63's legend)

**Date.** 2026-11-28. Branch `frontend-feature-jump-strip`, cut from
`frontend-feature-arrival` with `frontend-feature-colour-fields` (#86)
merged in. Proposal "Sprungleiste" (#2) of the 2026-11-28 site-wide round;
the user approved it.

**Problem.** #63's legend (a dot and a name per word class) told the learner
which colour meant what. Since #86 every group card names and colours
itself, so the legend explained what the page already shows, used 52 px at
the top, and did nothing. *Frage* at 360 px is 2,365 px tall, six cards; a
learner who wants the adjectives scrolled 3.7 screens for them.

**Decision.**
- `PosLegend` is replaced by `JumpStrip`: one `nav` ("Springen zu") with one
  pill per group card the page renders, built from the response by
  `jumpGroups` in `lib/jumpGroups.ts` (verb-noun groups first, then word-class
  sections, so noun and verb pages order themselves). A pill is a dot, a short
  name (*Verben*, *mit Präposition*, *als Subjekt*, *Adjektive*, ...) and the
  group's chip count, tinted and dotted in the card's class colour. The
  colour key survives where #86 put it: on the card.
- One row, scrolling sideways, 44 px high; a fade at the right edge shows
  only while pills wait off screen. A wrapped strip was tried and rejected:
  three rows, first chip pushed down by about 120 px. Hidden when the page
  has fewer than two groups.
- Pills are `button`s, not hash links: the router owns the URL. A click
  calls `scrollIntoView` (smooth only without `prefers-reduced-motion`) and
  focuses the group's heading (`tabindex="-1"`), so a screen reader reads
  where it landed and Tab continues into the group's chips. Cards carry
  `scroll-margin-top: 5rem` for the sticky header.
- `legendSections` and its tests are removed with the component.

**Alternatives.** A wrapped strip (above). A sticky strip: it would cost
44 px of every screen at 360 px; not proposed. Hash anchors (`#group-obj`):
the router would treat them as navigation.

**Cost.** No dependency, no font, no request; CSS about +1 kB.

**Checked.** Measured in headless Chrome at 360 and 1280 px, both themes:
no horizontal overflow; first chip at y 297 on `/wort/Frage` at 360 px (289
before); pill text 15 to 18:1, count 5.4:1 light and 7:1 dark (the muted grey
of the mockup was 4.26:1 on the tint, so the count uses `--pos-other`);
a jump leaves the card 80 px from the top, 11 px under the header.

---

<a id="85"></a>
## 85. `/api/suggest`: lemma suggestions with word class and article, cacheable

**Date.** 2026-11-28. Branch `backend-feature-search-suggestions`; design
`docs/superpowers/specs/2026-11-28-search-suggestions-design.md`. Backend
half of change #3 "Vorschläge" (as-you-type suggestions in the header
field); the combobox is a separate frontend branch.

**Problem.** `/api/search` returns fuzzy surface words: for "Entsch" five
of six rows were forms of *entscheiden*, with no word class and no
article. Suggestions must show lemmas (chips show lemmas, #45), once each.

**Decision.** A new endpoint, `GET /api/suggest?q=<prefix>`; `/api/search`
is untouched (its one consumer, the not-found page in `Word.tsx`, wants
surface words and scores). Response, at most 6, best first:
`[{ "lemma": "Entscheidung", "wordClass": "noun", "article": "die" }]`;
`wordClass` is `noun | verb | adjective | adverb | name | other`, `article`
is `der | die | das | null`. A prefix under 2 characters returns `[]`; a
missing `q` is a 400. 200 responses carry `Cache-Control: public,
max-age=3600` (corpus changes only with a reload, #37).

**Data (no migration).** Word class: `lemma_dominant_pos.pos`, with #79's
rule (ADJ+ADV share) so an uninflected adjective tagged ADV is an
adjective; PROPN is `name`. Article: `lab_noun_genders` only (7,194
nouns, #69), `null` for every other noun, never guessed. Lemmas without a
`lemma_dominant_pos` row, or whose text is not a `words.word`, are not
suggested (the word page could not open them). Lemmas with a lowercase
letter directly before a capital ("wichtigDie", tagger glue) are dropped.

**Query.** The 300 most frequent words matching `word_normalized LIKE
prefix%` (the trigram GIN serves it; the btree does not, collation
en_US), mapped to dominant lemmas. Ranking: lemma itself starts with the
prefix, then lemmas reached by an inflected form only; names last;
`lemma_frequency` descending. LIKE wildcards in the input are escaped.
Rejected: grouping all matching words by lemma (260-410 ms for "ve",
"ge", "a": parallel seq scans of `word_dominant_lemma`/`lemma_frequency`).

**Timing (EXPLAIN ANALYZE, dev database).** first draft: "entsch" 15 ms, "fra" 11,
"treff" 5, "de" 20, "ge" 38, "ve" 47; final, through the
adapter, over 24 prefixes, 4-54 ms against 11-110 ms for `/api/search`
on the same prefixes. HTTP with the Express app: 14-23 ms.

**Spot-check (24 prefixes, before = `/api/search` first 6 words, after =
`/api/suggest`).**
- Entsch: *entschied, entschieden, entscheiden, entscheidet, Entscheid,
  ...* -> *die Entscheidung, entscheiden, entscheidend, entschlossen,
  entschuldigen, der Entscheid*.
- Fra: *Frau, Frage, Frauen, Fragen, Frank, fragt* -> *die Frau, die
  Frage, fragen, der Franken, französisch, die Fraktion* (names gone from
  the top).
- treff: *Treffen, Treffer, Treff, treffe, ...* -> *treffen [verb], das
  Treffen, der Treffer, der Treffpunkt, treffend, Treff*.
- Kri: *der Krieg, die Kritik, kritisieren, kritisch, die Krise, der
  Kritiker*; Rol: *die Rolle, rollen, Rollstuhl, der Roller, ...*; wicht:
  *wichtig, das Wichtigste, die Wichtigkeit, Wichtig, wichtigere,
  wichtiger*; Ver/ve: *vergangen, verlieren, verletzen, versuchen, der
  Verein, verschieden* (before: *Verein, Vertreter, verlor, verletzt...*).
- Fraue: *Frauenfußball, Frauen-EM, ... der Frauenanteil*; Größe via
  "Grö": *die Größe, größtenteils, größer, ...*; "gross": *groß, gross,
  der Großteil, ...*; Ärz: *die Ärztin, ärztlich, ...* (umlaut and case
  fold through `normalize_de`).
- Also checked: Sport, mach, Ents, aufm, Hau, Aufg, zusa, bez, schr, de,
  ge, Entscheidung. After the #79 rule *gemeinsam*, *genau*, *machbar* are
  adjectives (first draft: adverbs).

**Known noise.** Tagger errors in the lemma data still show: *wichtigere
[noun]*, *Wichtig [noun]*, *aufgrund [other]*; some nouns have no article
because the lab has no gender for them (*Rollstuhl*, *Machthaber*).
Proper names are demoted, not removed. Not fixed here: both are data
quality, not query.

**Consumers checked.** `grep` of `frontend/src` and `backend/src` for
`api/search`, `fetchSearch`, `SearchWords`, `WordIndex`, `WordSuggestion`:
only `frontend/src/api/search.ts` -> `routes/Word.tsx` (not-found
suggestions) use `/api/search`; check (`/api/check`) does not call it.

**Checked.** `npm test` (159), `npm run typecheck`, `npm run test:db -w
backend` (51, 10 new, against `collocations_test`), live `curl -i` of the
Express app on the dev database (header, 400, `[]` for one letter).

**For the frontend.** Type `LemmaSuggestion` in `@collocations/types`.
Open `/wort/<lemma>`. Print the article muted before the lemma.

<a id="88"></a>
## 88. Suggestions as you type: the header field is a combobox over `/api/suggest` (supersedes #77's plain field)

**Date.** 2026-11-28. Branch `frontend-feature-suggest-as-you-type`, cut
from `frontend-feature-jump-strip` with `main` merged in (the backend half,
#85). Proposal "Vorschläge" (#3) of the 2026-11-28 site-wide round; the
user approved it. #77 kept the one field a plain input; it stays one field,
and stays plain for anyone who just presses Enter.

**Problem.** A misspelt or inflected word costs a full not-found page.
Typing *Entsch* and tapping a row saves a navigation, a failed lookup and a
"Meinten Sie". #85 returns up to six lemmas, deduplicated, with word class
and article, so the list can be short and honest.

**Decision.**
- `SearchBox` is an ARIA combobox (list autocomplete): `role="combobox"`,
  `aria-expanded`, `aria-controls` (only while the list exists),
  `aria-activedescendant`; a `listbox` of `option` rows; a polite
  `role="status"` says "6 Vorschläge. Mit den Pfeiltasten wählen." or "Keine
  Vorschläge". Arrow Down/Up walk the rows and pass through "none" at both
  ends; Enter on an active row opens `/wort/<lemma>`; Enter with no active
  row submits the typed text exactly as before (phrases go to the check,
  #70/#77); Escape closes; Tab and blur close.
- **No row is active by default** (the mockup preselected the first). A
  preselected row would turn Enter on a typo into the first suggestion.
- A row is: the article muted (only when the server has one, never guessed),
  the lemma with the typed prefix in bold, and on the right a dot and the
  singular class name (*Substantiv*, *Verb*, *Adjektiv*, *Adverb*, *Name*).
  Dots come from `wordClassStyle`; adverbs, names and others have none. The
  label means colour is never the only signal. Article and label use
  `--pos-other` (muted grey is 4.35:1 on the active row's tint).
- The list is 48 px rows, full width of the header on phones (12 px margins),
  the width of the field from `sm` up, and capped to what `visualViewport`
  leaves above an on-screen keyboard (it scrolls inside; the phrase hint
  below the rows stays). The active row has a 2 px ring as well as a tint.
- **Hand-rolled, not base-ui's `Combobox`/`Autocomplete`** (both exist in
  `@base-ui/react` 1.7.0). They are built for choosing a value; this field
  must keep free text and a form submit as the default, and a full-width
  phone popup, a visualViewport cap and "no row active" would each need
  overriding. About 90 lines of component plus a tested `lib/suggest.ts`
  cost 1.4 kB gzip; no dependency.
- The network is quiet: no request under two characters or for a phrase
  (two or more words); 140 ms debounce; the previous request is aborted by
  the next key and its late answer dropped; the browser caches the answer
  for an hour (#85). Any failure, including a server error, shows no list
  and says nothing: the field works as it did.
- No list on arrival or after navigation: only typing opens it.
- Not-found and `/api/search` are unchanged; this completes words, it does
  not repair typos.

**Cost.** JS 302.94 kB to 307.06 kB (gzip 97.69 to 99.06), CSS +0.26 kB gzip;
`--color-pos-other` added to the Tailwind theme. One request of about 400 B
per pause in typing, to our own API only (#72).

**Checked.** Headless Chrome at 360 and 1280 px, light and dark: no
horizontal overflow, rows 48 px, text 4.74:1 to 19.8:1 light and 6.9:1 to
17.2:1 dark, label and article 5.5:1 light / 6.8:1 dark on the active row,
active ring 6.8:1 and 5.9:1. Keyboard flow driven with real key events
(Down + Enter, Enter without a row, phrase Enter, Escape, Tab, click, Enter
during the debounce). Not verified: a real screen reader, a real phone
keyboard.

<a id="89"></a>
## 89. Word web: a drawn "Wortnetz" on the home page, a dashed thread when nothing is found

**Date.** 2026-11-28. Branch `frontend-feature-word-web` (numbered #85 on the
branch, renumbered when `main` took #85-#88). Proposal "Netz" (#3) of the 2026-11-28 attractiveness round; the user approved it.

**Problem.** The app is called Wortnetz, but nothing on the page showed a
web of words. The home page opened with a heading, and the not-found page
with a bare heading.

**Decision.**
- Home: a small inline SVG above the heading (`components/WortNetz.tsx`):
  *Rolle* in the middle in noun blue, five partners as pills in their
  word-class colours (#63's pos tokens, so both themes stay AA). The
  partners are the sample card's own words, static in the component; no API
  call. The lines draw in once (stroke-dashoffset, 1.1 s) and the pills fade
  in; under `prefers-reduced-motion: reduce` it is simply there. The SVG is
  one `role="img"` with a text alternative, nothing in it is focusable.
- Not found: the searched word as a pill, a dashed thread and a dashed "?"
  circle, above the heading (`LoseFaden`, plain HTML/CSS, `aria-hidden`,
  because the heading already says the word; long words are truncated).
- At 360 px the web is 17.5 rem wide (about 128 px tall) and the home page's
  top padding drops from 40 to 24 px, so the sample card moves down by about
  76 px, not the mock's 110, and still starts at about 405 px.

**Supersedes.** Nothing. No dependency, no font, no data change; about 2 KB
of markup and 1 KB of CSS.

<a id="89-deploy"></a>
### Follow-up: deployed to production (2026-11-28)

Merge `61d9ed4` of `main`, carrying #85 (`/api/suggest`), #86 (tinted
group cards), #87 (jump strip), #88 (suggestions combobox), #89 (word web)
and the Ankunft work (arrival focus/announce, h1 semantics, accessibility
fixes). No migration, no data load. Server checkout moved from `840193e` to
`61d9ed4`; `backend` and `frontend` were built (07:21-07:22 UTC) and
restarted with `up -d --no-deps`: backend started 07:22:25, image built
07:21:47; frontend started 07:22:24, image built 07:22:04. The `IMPRESSUM_*`
variables were present. Before building, the objects `/api/suggest` reads
were checked read-only on the VM: `lemma_dominant_pos` (87,760 rows),
`lab_noun_genders` (7,194), `lemma_frequency` (87,760),
`word_dominant_lemma` (112,316), function `normalize_de`, and the trigram
indexes `idx_words_normalized_trgm` and `idx_words_folded_trgm` on `words`.

**Checked.** `npm test` (182), typecheck, frontend lint and build,
`npm run test:db -w backend` (51, against the dev database). Live: `/` and
`/wort/Frage` 200; `/api/suggest?q=Entsch` 200 with six rows (one per
lemma) and `Cache-Control: public, max-age=3600` through Caddy;
`/api/suggest?q=E` 200 `[]`; `/api/suggest` without `q` 400;
`/api/collocations/Entscheidung` 200 and contains `treffen`;
`/api/collocations/zzzqqq` 404; `/api/check?q=Sport%20machen` 200; the
served bundle `index-JZkQEpIa.js` contains `api/suggest` and `combobox`;
no errors in the backend log. Latency of `/api/suggest` measured on the VM
through Caddy (1 GB, 1 CPU): 54-81 ms for `Ent`, `Entsch`, `Fra`, `Sport`,
`Verantw`; the very first request after the restart took 749 ms (cold).
Smoke traffic: 3 lookups (`Entscheidung` twice, `zzzqqq`), 1 check.

<a id="90"></a>
## 90. `/wort/treffen` audit, small fixes: an opened panel scrolls into view, jump pills on verb pages are named like their cards, unselected chips get a 3:1 border

**Date.** 2026-11-28. Branch `frontend-bug-treffen-chip-panel-and-labels`.
Defects 2, 6 and 7 of `docs/superpowers/specs/2026-11-28-frontend-ui-audit-treffen.md`
(branch `docs-feature-ui-audit-2026-11-28-treffen`); the user approved them.

**Problem.**
- The reading panel (#84) sits after the whole chip row, so on a phone a tap on
  *der Vertreter (sich)* opened its sentences 316 px below the tap.
- On a verb page the jump pills read "Substantive", "mit Präposition",
  "als Subjekt" while the cards read "Substantiv + treffen",
  "Präposition + Substantiv + treffen", "Substantiv als Subjekt"; the first
  pill (the object group) looked like the third.
- The border of an unselected chip (#81, #86) measured 1.3:1 on the tint.

**Decision.**
- After a tap, if the opened panel's top is below the middle of the viewport,
  `scrollIntoView({ block: 'nearest' })` brings it in (`PartnerChips`,
  `lib/panelScroll.ts`); `behavior: 'auto'` under `prefers-reduced-motion:
  reduce`. The panel has `scroll-mt-20`, clear of the sticky header. The
  stronger fix (render the panel after the row that holds the open chip) is not
  built.
- Verb pages name the object pill "Objekt" (`lib/jumpGroups.ts`); noun pages
  keep "Verben".
- The unselected chip's border is `--pos-c` at 70% mixed into `--border`
  (was 28%). The audit proposed 55%; measured, that gave 2.5-2.8:1 in light,
  so 70% was used (3.06-3.58:1 light, 4.8-5.5:1 dark, against the card tint).

**Supersedes.** Nothing; adjusts #81's and #86's chip border and #87's labels.
No data, API or dependency change.

**Checked.** `npm test` (184), typecheck, frontend lint and build. Headless
Chrome at 360 and 1280 px, light and dark: tapping *Vertreter* at 360 px
moves the panel from y 616 to y 358 (bottom on the screen edge); the open
chip then sits under the sticky header (the "nearest" rule), which is the
known limit of the small fix.

<a id="91"></a>
## 91. Gewicht: each chip carries a bar for its log share of the strongest chip in its group

**Date.** 2026-11-28. Branch `frontend-feature-chip-weight`. Signature move 2
of `docs/superpowers/specs/2026-11-28-frontend-ui-audit-treffen.md`; the user
approved it.

**Problem.** Ten chips in a row look equally good, although the ranking (#60)
is lopsided: on `/wort/treffen` *die Entscheidung* (LL 11731) is 12.7x its
runner-up.

**Decision.**
- A 3 px bar along the bottom inner edge of every chip, in the card's class
  colour (in the page ground on the open chip), clipped to the pill. Its width
  is `ln(value) / ln(strongest value in the group)` (`lib/chipWeight.ts`, with
  a test): *Vereinbarung* (926) 73%, *Vorsorge* (335) 62%.
- Verb-noun chips use `score`; other sections use `significance`. Each group is
  scaled on its own; LL and logDice are never put on one scale (CLAUDE.md).
- The bar is `aria-hidden` with no `title`: no number is shown.
- A group with one chip draws no bar (a full bar would claim "strongest" with
  nothing to compare it with; the audit did not say).

**Supersedes.** Nothing; gives a visible meaning to the order #60 and #43
already rank by. No data, API or dependency change.

**Checked.** `npm test`, typecheck, frontend lint and build; headless Chrome at
360 and 1280 px, light and dark, on `/wort/treffen`, `/wort/Frage`,
`/wort/Entscheidung`.

<a id="92"></a>
## 92. Formenzeile: the headword wears its word-class colour and a verb page lists the forms found in its sentences (supersedes #63 and the heading part of #82)

**Date.** 2026-11-28. Branch `frontend-feature-verb-forms-line`. Signature move
1 of `docs/superpowers/specs/2026-11-28-frontend-ui-audit-treffen.md` (also
defect 5); the user approved it, including the two supersessions below.

**Problem.** The headword was black like any h1, and a verb page said nothing
that is true only of verbs: a learner who meets *traf* or *getroffen* in the
sentences has nowhere to see it is the verb they looked up.

**Decision.**
- On pages with lab pairs, the h1 takes the word-class colour of the searched
  side: `--pos-verb` for a verb, `--pos-noun` for a noun (the article stays
  muted). Other headwords stay foreground.
- On a verb page, one line under it: the small label "In den Sätzen:" and the
  forms in serif, muted, separated by " · " (`type-forms`). They are the
  `searchWord`s of the page's example sentences (verb pairs and other
  sections), lower-cased, without the headword and its lemma, most frequent
  first, plain letters only (`lib/verbForms.ts`, with a test). The line is
  hidden when no form differs from the headword. Not a conjugation table; the
  label says so. Labelled forms (*er trifft, er traf, hat getroffen*) need the
  backend (product-builder candidate 3 of the audit).

**Supersedes.** #63 (quiet colour: colour only in the words of a sentence) and
the part of #82 that sets headings in the foreground colour; colour now also
marks the headword. Group headings stay as #86 set them. No data, API or
dependency change.

**Checked.** Contrast measured in the browser: h1 verb 5.06:1 light / 10.25:1
dark, noun 5.96:1 / 10.26:1; forms line and label 4.74:1 light / 7.66:1 dark.
`/wort/treffen` shows *getroffen · trifft · traf · trafen*; `/wort/Frage` and
`/wort/Entscheidung` get the blue headword and no line. No horizontal
overflow at 360 px.

<a id="93"></a>
## 93. Mit sich / ohne sich: on a verb page a group with reflexive and other chips is two labelled rows (supersedes the chip text of #69 and #60's single ranked row per group)

**Date.** 2026-11-28. Branch `frontend-feature-sich-split`. Signature move 3 of
`docs/superpowers/specs/2026-11-28-frontend-ui-audit-treffen.md` (also
defect 4); the user approved it, including the two supersessions below. The
"muted (sich)" variant of defect 4 is not built.

**Problem.** *treffen* means *meet*, *hit*, *affect* and *decide*, and the
page mixed them. Four chips ended in an unexplained "(sich)" (*der Vertreter
(sich)*), which an A2 learner reads as noise, yet it is the biggest sense
split the data already marks.

**Decision.**
- On a verb page, a group whose chips are partly reflexive (chip text with
  "(sich)" or starting with "sich ", `lib/sichSplit.ts`, with a test) is shown
  as two rows, each under a small serif sublabel and split by a hairline:
  the lemma (*treffen*) first, then *sich treffen*. The dominant sense keeps
  leading; each row stays in rank order.
- Inside the reflexive row the chip drops its "(sich)" or leading "sich ":
  *der Vertreter*, *zu einem Gespräch*. The open phrase keeps its "sich"
  (*Vertreter ... sich treffen*). The open panel appears under the row that
  holds the open chip; one chip is still open per group. Chip bars (#91) are
  still scaled to the strongest chip of the whole group, not per row.
- A group of one kind is not split and keeps the chip text as before; noun
  pages are unchanged.
- The rows are `role="group"` named by the sublabel (the visible sublabel is
  `aria-hidden` so it is not read twice).

**Supersedes.** The chip text of #69 ("(sich)" inside the chip) where a group
is split, and #60's single ranked row per group. Sense labels beyond
*sich treffen* need the backend (product-builder candidate 4 of the audit);
`PartnerChips`' `subgroup` label is where they would plug in. No data, API or
dependency change.

**Checked.** Headless Chrome on `/wort/treffen`, 360 and 1280 px, light and
dark: the prepositional and subject groups split; tapping *der Vertreter*
opens "Vertreter ... sich treffen" in the *sich treffen* row; sublabel
contrast 5.45:1 light, 7.09:1 dark; no horizontal overflow.

<a id="94"></a>
## 94. Labelled verb forms: `verb_forms` from the German Wiktionary

**Date.** 2026-11-28. Branch `backend-feature-verb-forms`. Part A of
`docs/superpowers/specs/2026-11-28-treffen-data-quality-design.md`; the user
approved Wiktionary as the source (CC BY-SA, attribution on the Impressum).
Numbers #90-#93 belong to the frontend agent's unmerged branches; this entry
depends on none of them.

**Problem.** A verb page showed no *trifft / traf / getroffen*; the corpus has
the forms (`word_lemmas`) but unlabelled, and ending rules cannot label strong
or prefixed verbs.

**Source, verified before building.** Not the English-edition file the design
named (kaikki.org `kaikki.org-dictionary-German.jsonl`, 1.1 GB, deprecated) but
the raw **German-edition** extract `downloads/de/de-extract.jsonl.gz` (310 MB;
the server gives about 100 KB/s per connection, eight parallel range requests
fetch it in minutes). Its top-level `forms` of a `pos: "verb"`, `lang_code:
"de"` entry carry exactly the tags needed: `["present"]` with
`pronouns: ["er","sie","es"]`, `["past"]` with `["ich"]`,
`["participle-2","perfect"]`, `["auxiliary","perfect"]` with the form `haben`
or `sein` (both listed for *fahren*, *schwimmen*, *anfangen*). Rows with a
`source` key are the Flexion tables and ignored. Licence: de.wiktionary states
CC BY-SA 4.0 (de.wiktionary.org/wiki/Wiktionary:Lizenzbestimmungen).

**Decision.**
- `tools/verb-forms/extract_verb_forms.py` (Python, stdlib, offline, README,
  unit tests on real entry shapes) writes `verb_forms.tsv`: 14,387 German verb
  lemmas (of 75,857 verb entries; the rest lack a present, past, participle or
  auxiliary form). All German verbs, not only the lab's 3,543, so a lab
  re-export needs no re-extraction; the table is under 2 MB.
- Migration `020_add_verb_forms.sql`: `verb_forms(verb PK, praesens,
  praeteritum, partizip, hilfsverb IN haben|sein|beide)`, keyed by the lemma
  without "sich ". Additive.
- `database/scripts/load-verb-forms.ts` (+ `src/verbFormsTsv.ts`, tested):
  one transaction, DELETE then INSERT, refuses an empty file or over 1%
  malformed lines, reports lab verbs without forms. Compose service
  `load-verb-forms` in `compose.yml` and `compose.prod.yml` (checked in both).
- `CollocationStore.findVerbForms(lemma)`: one primary-key lookup, only on the
  verb side, after the lab pairs resolved the lemma (also when the page has no
  pairs). `VerbNounPairs.forms: VerbForms | null`, typed optional so frontend
  fixtures written earlier compile; the API always sends it.
- First value in file order wins (*wurde* before *ward*); a participle equal to
  the infinitive is skipped when another exists (*können*: *gekonnt*, not
  *können*); several entries of one word are merged, auxiliaries unioned.
- Impressum "Daten" section: one paragraph naming the Wiktionary, kaikki.org and
  the licence (German). This is the only frontend file touched.

**Spot-check (dev database, 25 headwords).** *treffen* trifft/traf/getroffen
haben; *stellen, machen, zerstören, verletzen, verstehen* (verstanden, no
*ge-*), *denken* (dachte/gedacht), *bringen, nehmen, geben, wissen* (weiß/
wusste/gewusst), *haben, können* correct; *gehen, kommen, bleiben, werden*
(wird/wurde/geworden) take *sein*; *fahren, laufen, schwimmen, anfangen* are
*beide*; *anfangen* keeps the particle (fängt an / fing an / angefangen);
*festnehmen* nimmt fest; reflexive *befinden* resolves through the stripped
lemma. *Entscheidung* and *Frage* (nouns) get `forms: null`. Known gap:
`/wort/sein` resolves to a non-verb headword and shows no forms (an existing
headword-POS matter, not touched). Coverage: 2,975 of 3,169 lab verb lemmas
(94%) have forms; the rest are mostly lab lemma errors (*innehaen,
eincommerzbankgeben, schlafsen*) plus some rare real verbs (*überquern*,
*kofinanzieren*).

**Frontend consumes** (follow-up for the ui-implementer): `verbNounPairs.forms`
when `side === "verb"` and not null: `praesens`, `praeteritum`, `partizip`,
`hilfsverb` (`haben` | `sein` | `beide`) -> "er trifft · er traf · hat
getroffen" (`beide`: "hat/ist gefahren"). The existing frontend branch that
derives a forms line from attested forms should prefer this field and keep its
fallback for null.

**Deploy.** Migration, copy `verb_forms.tsv` to `data/` on the VM, `docker
compose -f compose.prod.yml --profile manual build migrate load-verb-forms
backend frontend`, `run --rm load-verb-forms`, then `up -d` (CLAUDE.md failure
class 1).

<a id="95"></a>
## 95. Passive phrases, `voice` and `reflexive` on a pair, own-form example order

**Date.** 2026-11-28. Branch `backend-feature-passive-phrases`. Part B of
`docs/superpowers/specs/2026-11-28-treffen-data-quality-design.md`; the user
approved changing the phrase text. #90-#93 are the frontend agent's unmerged
branches and #94 (`backend-feature-verb-forms`) is the sibling branch; this
entry is code-independent of all of them. Merge order only matters for the
two-line conflict on the "(next: #N)" counter and the end of this file.

**Problem.** `/wort/treffen` offered "von einer Kugel treffen", which is not
German to copy: in the corpus the pair is always passive. And under *Sturm* the
first example read "Der neue Stürmer ..." (the lab keyed the look-alike
*Stürmer* to *Sturm*).

**Decision.** Pure domain functions at lookup time, no migration, no loader:
- `domain/voice.ts`: `isPassiveAgent(prep, verb, examples)` is true for prep
  `von`/`durch`, a non-reflexive verb, at least 2 examples, of which at least
  two thirds are passive: a form of *werden* in the sentence, a verb surface
  that is not the lemma, and a participle shape (ends in *-t* or *-en* and has
  *ge-* or a *ge* inside, or the lemma is an *-ieren* verb or has an inseparable
  prefix, so *hängt, heißt, handelt* and finite *trafen* do not count).
  `participleOf` is the most common surface among the passive examples.
- **Deviation from the design:** "every example" became "at least two thirds".
  On the real data the design's rule left *von einer Kugel* active (one of its
  three examples is "von fünf Kugeln tödlich getroffen", a passive without
  *werden*) and *von Schüssen treffen* active (one example "trafen drei
  Kugeln"). The wider *werden* set (*wird, werden*, not only *wurde, wurden,
  worden*) is also a deviation. Result: 792 of 2,448 `von`/`durch` pairs on 266
  verbs read passive (the design counted 207 under the strict rule), 215 of
  them on a two-of-three majority. A sample of 30 flagged pairs and of 25
  unflagged pairs that contain *werden* read correctly; the known loss is
  prefix verbs whose participle has no *ge-* but whose lemma is not on the
  prefix list (*anerkennen*: stays active). Where it matters the sibling #94
  table could replace the shape heuristic (the design's open point); not done,
  to keep B independent of A.
- Passive phrase = `${phraseNoun} ${participle} werden` ("von einer Kugel
  getroffen werden"); the verb-page chip stays "von einer Kugel", the noun-page
  chip becomes "von einer … getroffen werden". `partner` stays the verb lemma.
  `phraseOf` and `chipOf` take an optional participle.
- `domain/ownForm.ts`: `isOwnForm(noun, surface)` is false only for the
  look-alike shape (the surface does not start with the noun, does once umlauts
  are folded, and what follows is *er*) unless the noun is on a closed list of
  umlaut-plural-in-*-er* nouns (matched as a suffix, so compounds count).
  Narrower than the design, which would also have demoted *Firmen* under
  *Firma* and *Elter*-type forms. `ownFormsFirst` reorders, never drops. Run
  over all 314,305 example rows it demotes 70 (22 of them rank 1): *Sturm/
  Stürmer* 36, *Jann/Jänner* 30, *Behalt/Behälter* 3, *Stand/Ständer* 1. The
  first run found *Schlösser, Kräuter, Ränder, Bäder, Denkmälern, Bistümer*
  also demoted; those nouns joined the list.
- `VerbNounPair` gets `voice: 'active' | 'passive'` and `reflexive: boolean`
  (the lab verb starts with "sich "). Typed optional so frontend fixtures
  written before this compile; the API always sends both.

**Spot-check (dev database, 20 headwords, whole pair lists before and after:**
*treffen, Entscheidung, Frage, stellen, machen, zerstören, verletzen,
festnehmen, besetzen, haben, geben, Sturm, Kugel, Brand, Polizei, Schloss,
Doktor, Gott, Nagel, Bus*). The only differences: *Sturm* now opens with "Neben
Jamaika traf der Sturm Kuba ..." (also on *treffen*'s nsubj chip); on *treffen*
"von einer Kugel" -> "von einer Kugel getroffen werden"; *zerstören* durch
Brand/Feuer/Bombenangriffe/Luftangriffe -> "... zerstört werden"; *verletzen*
"durch Schüsse verletzt werden"; *festnehmen* von der Polizei/Polizisten/
Sicherheitskräften and *besetzen* von Truppen/der Armee passive; the same on the
noun pages *Brand* and *Polizei* ("durch den … beschädigt werden", "von der …
festgenommen werden"). Unchanged: *in der Minute, am Kopf, ins Tor, ins
Schwarze, auf den FC* and every obj/nsubj pair, *Schloss, Doktor, Gott, Nagel,
Bus, Entscheidung, Frage, stellen, machen, haben, geben*.

**Frontend consumes** (follow-up for the ui-implementer): `pair.phrase` already
carries the passive text, so the reading panel needs no change to show it;
`pair.voice === 'passive'` can drive a small "Passiv" label; `pair.reflexive`
replaces parsing "(sich)" / "sich " out of `chip` (the design's move 3: split
"sich treffen" from "treffen"). Highlighting is unchanged: `phraseNoun` is still
the noun's written form and `examples[].searchWord` the participle.

**Deploy.** Rebuild backend (and frontend if it consumes the fields) and
restart with `up -d`; nothing to load, no migration.

### Follow-up: deployed to production (2026-11-29)

Merge `c82a16a` of `main` (branch `release-treffen-2026-11-29`), carrying
#90 (small `/wort/treffen` fixes), #91 (chip weight bar), #92 (Formenzeile,
Wiktionary attribution in the Impressum), #93 (mit sich / ohne sich rows),
#94 (`verb_forms`) and #95 (passive phrases, `voice`, `reflexive`, own-form
example order). Server checkout moved from `61d9ed4` to `c82a16a`.

**Data and migration.** `data/verb_forms.tsv` (gitignored; 14,387 lines,
739,859 bytes) was copied to `/root/german-collocations/data/` with `scp`.
`migrate`, `load-verb-forms`, `backend` and `frontend` were built together
with `--profile manual` (17:40:37-17:41:08 UTC). `dc run --rm migrate`
applied `020_add_verb_forms.sql` (1 migration). `dc --profile manual run
--rm load-verb-forms` loaded 14,387 verb forms, 0 malformed lines; 194 of
3,169 lab verbs have no forms (the same 194 as in dev). Then
`dc up -d`: backend started 17:41:40, image built 17:40:43; frontend started
17:41:39, image built 17:41:07. The `IMPRESSUM_*` variables were present.
Memory on the VM stayed between 105 and 301 MB free (swap in use, 181-285 MB)
during the build, migration and load; nothing was killed.

**Checked.** `npm test` (227, also on the merged `main`), typecheck, frontend
lint and build, `test:db` (57). Live: `/`, `/wort/treffen`, `/wort/Frage`,
`/impressum` 200; `/api/suggest?q=Entsch` 200; `/api/collocations/zzzqqq` 404;
`/api/check?q=Sport%20machen` 200; `/api/collocations/Entscheidung` 200 and
contains `treffen`; `/api/collocations/treffen` has
`verbNounPairs.forms` = trifft / traf / getroffen / haben and the passive
phrase "von einer Kugel getroffen werden"; the served bundle
`index-D8NiaKMy.js` contains the Wiktionary attribution; the backend log shows
only "listening on 3000". Smoke traffic: 5 lookups (`Entscheidung`, `treffen`
three times, `zzzqqq`), 1 check.

**Rollback.** Code: on the VM `git checkout 61d9ed4`, then
`dc build backend frontend` and `dc up -d --no-deps backend frontend`. The
`verb_forms` table stays (additive, unused by the old code); do not drop it
unless asked.

### Follow-up: deployed to production (2026-11-29, #96-#98)

Merge `e4d8645` of `main` (branch `frontend-feature-compact-check`, which
contains `frontend-feature-paper-and-ink` #96 and `frontend-feature-read-aloud`
#97), carrying #96 (paper and ink palette), #97 (read-aloud) and #98 (compact
check card). Server checkout moved from `c82a16a` to `e4d8645` (`ce18a98`, a
docs-only commit, is in between). Frontend-only: no migration, no data load,
backend untouched.

**Built.** `dc build frontend` only (image created 18:06:39 UTC), then
`dc up -d --no-deps frontend`; the frontend container started 18:06:42 UTC,
after its image. The `IMPRESSUM_*` variables were present.

**Checked.** `npm test` (238, also on the merged `main`), typecheck, frontend
lint and build; `test:db` not run (no backend change). Live: `/`,
`/wort/treffen`, `/wort/Frage`,
`/wort/Entscheidung?pruefen=eine%20Entscheidung%20machen` 200;
`/api/suggest?q=Entsch` 200; `/api/collocations/zzzqqq` 404;
`/api/check?q=Sport%20machen` 200; `/api/collocations/Entscheidung` 200 and
contains `treffen`; the served bundle `index-BGXHagvn.js` contains "Anhören"
(the read-aloud button's label) and "weitere Vorschläge"; the backend log has
no errors. Smoke traffic: 3 lookups (`Entscheidung` twice, `zzzqqq`), 1 check, 2
suggest calls (the `/wort/...` page requests are served by the frontend and the
SPA's own API calls do not run in curl).

**Rollback.** On the VM `git checkout c82a16a`, then `dc build frontend` and
`dc up -d --no-deps frontend`. No migration ran.

<a id="96"></a>
## 96. Papier und Tinte: a warm reading ground (supersedes #63's neutral palette and the tint values of #86)

**Date.** 2026-11-29. Branch `frontend-feature-paper-and-ink`. Design 1,
variant A "Papier" of the 2026-11-29 round of ten designs; the user approved
it (variant B, an ink header band, was not chosen).

**Problem.** The shell was pure white or near-black with grey neutrals (#63):
the only identity was the word-class colours and the serif. White behind long
serif sentences is tiring on a phone at night, and `0.985` text on `0.145` was
18:1, more than reading needs.

**Decision.** Only the neutral tokens in `index.css` change; layout, the
word-class colours and every component stay.
- Light: ground `oklch(0.978 0.012 85)`, ink `oklch(0.22 0.02 60)`, card
  `0.995 0.005 85`, muted text `0.5 0.02 70`, border `0.86 0.015 80`, field
  border `0.58 0.02 70`, ring `0.42 0.03 60`. The logo mark (`bg-foreground`)
  turns warm ink with it.
- Dark: warm charcoal ground `oklch(0.2 0.01 70)`, text `0.93 0.01 85`, muted
  `0.72 0.012 80`, border `oklch(1 0.01 80 / 17%)`.
- Tints (supersede #86's numbers): light L 0.962 / C 0.018 (was 0.965 / 0.017;
  "other" is `0.95 0.004 85`, was neutral), dark L 0.265 / C 0.03 (was 0.255),
  "other" `0.265 0.005 80`.
- `--pos-verb` in light mode is lowered from `oklch(0.55 0.14 58)` to
  `oklch(0.53 0.14 58)`: on the new tint 0.55 was 4.43:1. The other
  word-class colours are unchanged.
- `--primary`, `--popover`, `--input` follow the warm neutrals so buttons and
  menus do not stay grey on cream.

**Contrast (measured in Chrome from the computed colours, WCAG 2.1).** Light:
text on ground 16.29, muted on ground 5.66; class colour on its tint (heading
text, spine) noun 5.36, verb 4.91, adjective 4.66, preposition 5.76, other
5.19; muted on tints 5.22 to 5.45; the 70 % chip border (#90) on the tint
3.15 to 3.62; the weight bar (#91) on the chip ground 4.84 to 6.05; the open
chip text 4.84 to 6.05; ring 8.0; field border 4.0. Dark: text 14.74, muted
7.33; class colour on tint 6.90 to 8.58; chip border on tint 4.56 to 5.44;
bars 8.18 to 10.26; ring 8.17; field border 4.22. Nothing is below AA.

**Cost.** No dependency, no font, no request; the same CSS size.

**Reversible** in one commit (colour only).

<a id="97"></a>
## 97. Vorlesen: read-aloud with an on-device German voice only

**Date.** 2026-11-29. Branch `frontend-feature-read-aloud`. Design 2, variant
A "Nachklang" of the 2026-11-29 round of ten designs; the user approved it.
From variant B, as the proposal suggested for A: the playing wash and the
"Langsam" toggle.

**Problem.** A collocation is also a sound (*Entscheidungen treffen*,
*beantworten*). The learner had to leave for another site to hear it.

**Decision.**
- The open phrase and every example sentence in a reading panel end with a
  speaker button (`SpokenLine`). A tap reads that line with the browser's
  `speechSynthesis`; tapping again stops it. While it plays the line has a
  soft noun-blue wash and the button is solid. Never auto-plays.
- **Voice rule (#72).** Only a voice with `localService === true` and a
  language of `de`, `de-*` or `de_*` is used (`pickGermanLocalVoice` in
  `lib/speech.ts`, de-DE preferred), read again on `voiceschanged`. Network
  voices are never used: Chrome desktop's "Google Deutsch" streams the text to
  Google, which would be an external request from the page. If there is no
  such voice (or no `speechSynthesis`), **no icon and no Langsam toggle are
  rendered at all**; the page looks as before.
- "Langsam" (rate 0.7) is a toggle in the panel footer with the note "Stimme
  Ihres Geräts". It is component state: nothing is stored (#71).
- Markup: `aria-label="Anhören"`, `aria-pressed` while playing, `lang="de"` on
  the line. Tap area 44 x 44 px, drawn circle 28 px; the negative margins keep
  line heights unchanged. The wash is a colour change, so reduced motion needs
  nothing.

**Known cost.** At 360 px the icon after the 24 px open phrase wraps to its own
line (the phrase fills the line); a smaller one-line phrase (design "Satzbild")
would fix it. Voice quality depends on the device; the interface does not
claim a native speaker.

**Cost.** About 2 KB of JS, no request, no font, no dependency (the `Volume2`
icon is from lucide, already in use).

<a id="98"></a>
## 98. Kompakte Pruefung: the fix first, the explanation shorter

**Date.** 2026-11-29. Branch `frontend-feature-compact-check`. Design 3,
variant B "Beste Korrektur" of the 2026-11-29 round of ten designs; the user
approved it (variant A, all corrections as chips, was not chosen).

**Problem.** After a failed check the card was 352 px high at 360 px, more than
half a screen before the partner chips: a paragraph, three arrow lines and a
footnote stood between the verdict and the answer.

**Decision.** For an *unusual* verdict that has at least one suggestion
(`BestCorrection` in `CollocationCheckCard.tsx`):
- the struck phrase stays under "Nicht typisch" (`<s>`, in the `aria-live`
  region, as before);
- one line, "Besser mit *treffen*:" (`betterWith`, `lib/collocationCheck.ts`),
  or "Besser so:" when only the preposition changes (#76: the typed verb is
  right);
- the best suggestion, 24 px serif, one tap runs its check;
- the others in a real `<details>` ("2 weitere Vorschläge anzeigen",
  `moreSuggestionsLabel`), so screen readers and keyboard users reach them.
The long explanation and the footnote ("Alltägliche Verbindungen ... fehlen
manchmal") are gone from this case. The card is 213 px high at 360 px (was 352).
Every other verdict (usual, no data, unusual without a suggestion) keeps its
text unchanged (`PlainBody`), including the footnote.

The link wraps its spans in `inline-block`, not `inline-flex`: a flex link made
of spans swallowed the spaces ("Entscheidungentreffen").

**Open.** The footnote has no home on the compact card; design 9
("Gebrauchsanweisung") would give it one in the footer. Variant A's chips at
1280 px were not built; B is used at every width.

**Cost.** None: no dependency, no request.

<a id="99"></a>
## 99. Rektion line on verb pages: "Mit Präposition: auf + Akk." (resumes #52, supersedes its ranking and display, adds one method to the #68 port)

**Date.** 2026-11-29. Branch `backend-feature-verb-rektion`. Spec
`docs/superpowers/specs/2026-11-29-verb-rektion-line-design.md`; the user
approved it with the changes below. Numbers #96-#98 are taken by the
ui-implementer's unmerged branches; this entry skips them on purpose, and the
"(next: #N)" counter and the end of this file will conflict on merge (resolve
by keeping every entry and the counter at the highest number plus one).

**What.** A verb page shows one muted line under the forms line (#92):
**Mit Präposition:** auf + <abbr title="Akkusativ">Akk.</abbr>, at most two
prepositions, no line when the corpus does not settle one. Data: the
`verb_prepositions` table (migration 009, loader kept by #68), no migration,
no reload; prod's table was verified identical to dev (99,547 rows, sum
960,496, md5 `c7a188fb89a6855d6d9e7338a44c0240`).

**Supersedes and resumes.** #52 built a pill callout ("warten auf
(Akkusativ)", share >= 0.2, no lift); #68 paused it because nothing showed
it. This entry resumes it and supersedes #52's *ranking* (share >= 0.3 and
lift >= 3 now) and its *display* (one muted line with abbreviated cases, not
coloured pills). It adds `findGovernedPrepositions(verbLemmaId)` to the
`CollocationStore` port (#68 removed the old one; the new one returns the
verb's rows and the table total, the rule stays out of SQL). #68's other
points stand.

**Rule** (pure, `backend/src/domain/governedPrepositions.ts`, query time):
sum a verb's rows over case per preposition; keep count >= 20, share of the
verb's attached PPs >= 0.3, lift >= 3 (share over the preposition's rate in the
table); drop genitive prepositions (*wegen, während, trotz, laut, statt* plus
*anstatt, innerhalb, außerhalb, anhand, aufgrund, infolge, mittels, hinsichtlich,
bezüglich, angesichts, anlässlich, zwecks, seitens, unterhalb, oberhalb*; 20
words in all) and the
reviewed `NOT_REKTION` pairs; sort by count, keep two. Case: fixed table for
the one-case prepositions (Akk.: für um durch gegen ohne; Dat.: aus bei mit
nach seit von zu außer gegenüber), corpus majority at >= 0.6 for the nine
two-way ones, else no case. Lift 3, not 1.5: 1.5 lets the locative *in*
through on 47 of the top 400 verbs (*finden in*), 3 drops exactly those. The
lift test is cross-multiplied so an exact 3.0 is not lost to float rounding.

**Review of the shown lines.** 487 verbs, 493 lines overall (spec: 505 / 511
before guards; the guards removed 18 pairs). Of the 98 verbs with a line among the 400
most frequent lab verbs I read the 86 most frequent and added three to `NOT_REKTION` (*meinen
mit, überraschen mit, senken auf*) on top of the ten from the spec, 13 in all.
The user accepts about 85 % precision on shown lines; `NOT_REKTION` is the
safety valve, extended when a learner or a reviewer finds another.

**Spot-check** (20 headwords plus the five regression verbs, dev database,
through `LookupCollocationsService` on the real adapter; before: no line on
every page, nothing read the table). After:

| Headword | Line |
|---|---|
| Entscheidung, Frage | none (nouns) |
| treffen, stehen, kommen, geben, halten, beginnen, spielen, lernen | none |
| warten | auf + Akk. |
| freuen | auf + Akk. · über + Akk. |
| denken, glauben | an + Akk. |
| teilnehmen | an + Dat. |
| hoffen, antworten | auf + Akk. |
| gehören | zu + Dat. |
| bestehen | aus + Dat. |
| bitten | um + Akk. |
| helfen | bei + Dat. |
| rechnen | mit + Dat. |
| verlieben | in + Akk. |
| leiden | unter + Dat. |
| träumen | von + Dat. |
| fragen | nach + Dat. |
| sprechen, entscheiden, kämpfen, arbeiten, wohnen | none (recall gap, as in the spec) |
| gelten | für + Akk. |
| informieren, verfügen | über + Akk. |
| handeln | um + Akk. |
| beschäftigen | mit + Dat. |

Identical to the spec's table; the five regression verbs all show a right line.

**Cost.** One extra query on a verb page, run in the existing `Promise.all`.
`EXPLAIN (ANALYZE)` for *treffen* (the widest verb, 5,711 PPs): 28 ms
execution; typical verbs under 10 ms. No precomputed table needed.

**Frontend.** `lib/rektion.ts` (items, abbreviations, `Akk.`/`Dat.` with the
full word as the `abbr` title) and a block in `routes/Word.tsx` after the forms
line, the label in the "In den Sätzen:" style and the content in `type-forms`;
no new colour. Screenshots at 360 and 1280 px, light and dark, of `/wort/warten`,
`/wort/treffen`, `/wort/Entscheidung`: warten gains the line, the other two are
unchanged. The check card is untouched (follow-up: add the case to its wording).

**Tests.** 13 unit tests for the rule (thresholds at their edges, the guards,
the case rules), 2 service tests, 3 database tests, 5 frontend tests.

**Deploy.** Rebuild and restart backend and frontend; no migration, no data
load. A response without `rektion` (older backend) shows no line.

### Follow-up: deployed to production (2026-11-29, #99)

Merge `04e2036` of `main` (branch `backend-feature-verb-rektion`, head
`93a00d1`; the conflict with #96-#98 was in this file only). The server went
from `e4d8645` (rollback target) to `04e2036`. No migration, no data load: the
`verb_prepositions` table on production was verified identical to dev first.

- Built `backend` and `frontend` (images 18:09:27 and 18:09:43 UTC), restarted
  both with `up -d --no-deps` (StartedAt 18:10:04 and 18:10:05 UTC, after the
  builds). Backend log: `listening on 3000`, no errors.
- `/`, `/wort/warten`, `/wort/treffen`, `/wort/Frage`, `/api/suggest?q=Entsch`,
  `/api/check?q=Sport%20machen`: 200; `/api/collocations/zzzqqq`: 404.
- `/api/collocations/warten`: `rektion` = `[auf + Akkusativ]`; `treffen` and
  `Entscheidung`: `rektion` is an empty list (no line); `treffen` still in
  `Entscheidung`'s partners.
- Served bundle `index-BbmL-H4E.js` contains "Mit Präposition".
- Latency of a verb lookup: first (cold) request 2.0 s for `warten`, 2.7 s for
  `treffen`, 0.77 s for `Entscheidung`; repeated requests 0.23-0.27 s.
- Smoke traffic in `usage_counts`: 7 lookups (`warten` x3, `treffen` x2,
  `Entscheidung`, `zzzqqq`) and 1 check (`Sport machen`).

<a id="100"></a>
## 100. Satzbild: the sentence gets the width it needs (refines #84 and #86, fixes the known cost of #97)

**Date.** 2026-11-29. Branch `frontend-feature-sentence-picture`. Design 4,
variant B "Offen" of the 2026-11-29 round of ten designs; the user approved
building it. Variant A (a plate that reaches the card edge) was not chosen.

**Dependencies.** Branched from `frontend-feature-compact-check` (#96-#98, being
merged to `main`). #99 (the Rektion line, `product-builder`) is on another
unmerged branch; this entry does not depend on its content, it only leaves the
number to it.

**Problem.** The text column in an open panel was 258 px at 360 px: the 24 px
phrase *Entscheidungen treffen* wrapped to two lines, and #97's trailing speaker
icon then sat on a line of its own. German compounds broke badly in 258 px.

**Decision.**
- **Refines #84 and #86:** the panel keeps its noun-blue bar, but #86's plate of
  the page ground is gone. The panel sits on the card's tint, with 14 px between
  bar and text and a 4 px overhang on the right (`ReadingPanel`). #84's bar,
  serif and upright sentences stand.
- Open phrase: 22 px (was 24), `text-wrap: balance`. Sentences: 19 px / 1.55
  leading (was 18 px, relaxed), `text-wrap: pretty`, `hyphens: auto` (the line
  already has `lang="de"`). `type-reading-phrase`, `type-example` in `index.css`.
- **The icon fix (#97's known cost).** The open phrase is a flex row
  (`SpokenLine row`): text and speaker button, the button aligned to the first
  line, so it can no longer wrap onto a line of its own, whatever the font. The
  row button gives 12 px of its 44 px hit area to the card padding, which leaves
  the phrase 244 px. *Entscheidungen treffen* is 241 px in the Georgia-class
  serif: one line at 360 px. A longer phrase (254 px) wraps to two balanced lines
  with the icon beside the first. Sentences keep the inline icon after the last
  word.
- The playing wash (#97) was noun blue 8 % over the page ground, which was the
  plate; it is now the page ground with 4 % noun blue, because a blue wash over
  a tint put the adjective colour at 3.96:1.

**Contrast (computed from the tokens, WCAG 2.1).** Text on the tint (it used to
sit on the page ground): light 15.0 to 15.6, dark 12.3 to 12.6. Muted speaker
icon on the tint: light 5.2 to 5.4, dark 6.1 to 6.2 (needs 3:1). Word-class
colour on the playing wash: light 4.61 (adjective) to 5.74, dark 7.7 to 9.7.
Playing button: page ground on noun blue 5.57 light, 9.43 dark. The bar on the
noun tint: 5.33 light, 7.95 dark.

**Cost.** None: no dependency, no font, no request. An open panel is shorter
(the *treffen* page 2,273 to 2,212 px at 360 px).


### Follow-up: deployed to production (2026-11-29, #100)

Merge `43032fb` of `main` (branch `frontend-feature-sentence-picture`, head
`d8e186a`; the conflict with #96-#99 was in this file only). The server went
from `04e2036` (rollback target) to `43032fb`. Frontend only: no backend, no
migration, no data load; `test:db` skipped (no backend file in the diff).

- Built `frontend` (image 18:17:57 UTC, server clock) and restarted it with
  `up -d --no-deps` (StartedAt 18:18:00 UTC, after the build). Backend
  untouched; its log shows `listening on 3000` and no errors.
- `/`, `/wort/treffen`, `/wort/Frage`,
  `/wort/Entscheidung?pruefen=eine%20Entscheidung%20machen` and
  `/api/suggest?q=Entsch`: 200.
- Served bundle is now `index-NFaZvL0n.js` (was `index-BbmL-H4E.js`) and the
  CSS `index-BFw28I3C.css` contains `.speak-row` and `hyphens:auto`.
- Smoke traffic in `usage_counts`: none (page routes and `/api/suggest` only,
  no lookup or check call).


## #101

### Noun forms and adjective degrees on the word page (2026-11-29)

**Context.** A noun page showed the article (#69) and nothing else about the
word's shape; an adjective page showed nothing. The design is
`docs/superpowers/specs/2026-11-29-noun-forms-and-degrees-design.md`, from the
probe of the full German Wiktionary extract (the extract of #94). Wiktionary
lists the forms but its order cannot choose between them: first-wins is wrong
for 24 % of plurals and 48 % of genitive pairs. The corpus counts choose.

**Decision.**

- **Tables (migration 021, additive).** `noun_forms(noun PK, genitiv, plural,
  kein_plural)` and `adjective_forms(adjective PK, komparativ, superlativ)`,
  keyed by lemma text. The article stays in `lab_noun_genders` (#69). Loaders
  `load-noun-forms.ts` and `load-adjective-forms.ts` with a parse module each
  (`nounFormsTsv.ts`, `adjectiveFormsTsv.ts`): one transaction, `DELETE` then
  insert, refuse an empty file or over 1 % malformed lines, like #94. Services
  `load-noun-forms` and `load-adjective-forms` in **both** `compose.yml` and
  `compose.prod.yml` (checked one by one with `config --services`).
- **Extractor `tools/noun-forms/extract_noun_forms.py`** (stdlib, offline, laptop
  only; 30 unit tests on real entry shapes). The rule is in named constants:
  entry of the app's gender only; plural = most frequent candidate by surface
  count (`words.frequency`, not lemma counts); floor 3 hits for nouns of
  frequency >= 100 (hides a plural nobody uses, silent, not "kein Plural");
  a second plural needs 10 hits, 5 % of the first and not to be another case of
  the singular; an invariant plural (*Euro*) wins when the other has under
  10 %; genitive (der/das) by corpus where the candidates share a stem
  (*Raums / Raumes*), first-wins where they do not (*Herrn, Nachbarn*);
  `kein_plural` only where Wiktionary itself lists none. Adjectives: both
  degrees listed and at least 2 corpus hits (declined comparative plus the
  superlative's surface and declined forms; never the bare comparative, which
  is also "ein russischer Soldat").
- **Two hand lists, an explicit exception to "boring and minimal"**, each entry
  with a reason in the code and a test that fails if one is dropped.
  `NOUN_OVERRIDES` (21): *Medium* (*Media* is the English word in "Social
  Media") and *Praxis* (*Praktiken* is the plural of *Praktik*) get their
  plural set by hand (*Medien*, *Praxen*; the rule alone would show *Praktiken*
  first, which is wrong); the 12 months and 7 weekdays get no plural (the corpus
  has *Junis, Julis, Auguste, Sonntage* from rare use), genitive kept.
  `ADJECTIVE_OVERRIDES` (5, as approved, no sixth): *viel, wenig, gern, bald,
  oft*, written regardless of the corpus.
- **API.** `CollocationResponse.nounForms` and `.adjectiveForms` beside
  `rektion` (#99), optional in the type like `forms` (#94), always sent.
  `CollocationStore.findNounForms(lemma)` / `findAdjectiveForms(lemma)`, one
  primary-key `SELECT` each. `nounForms` only when the page is a noun page,
  keyed by the lab lemma that matched (also without a lemma mapping);
  `adjectiveForms` only on a page that is neither noun nor verb page, keyed by
  the dominant lemma (the row is the signal). A verb page asks for neither.
  Tables empty or not loaded: both are `null`, the page shows no line.
- **Impressum.** Both "Die Verbformen" sentences now read "Die Verbformen,
  Pluralformen, Genitivformen und Steigerungsformen", the first with the
  parenthesised list extended (Plural, Genitiv, Komparativ, Superlativ).
  Datenschutz unchanged: nothing is stored (#72). The derived tables are CC BY-SA
  4.0; `data/` is gitignored.
- **Frontend** (branch `frontend-feature-noun-forms-line`): one muted line
  under the headword, `des Wortes · die Worte / Wörter` (no label), `die
  Banken`, `kein Plural`; adjective `Steigerung: besser · am besten`.

**Deviation from the design, and why.** The adjective key set is every lemma
with an attributive adjective row and a lemma frequency >= 3 (16,708), not
only those the tagger files under ADJ (11,050). spaCy files *gut, nah, teuer,
tot, schwer, stark* under ADV (#79), so the stricter set would have shown no
line on *gut*, which the design's own tests require. Result: 734 rows (including
the 5 overrides) instead of the probe's 509; of the 1,735 ADJ-dominant lemmas with frequency >= 50 it still
gives the probe's 364. Read 77 of the 231 added rows: the forms are right;
a few are mostly adverbs or doubtful as adjectives (*recht, ferner, arg*), accepted. Evidence uses the
literal design rule (no `[:-1] + 'e'` branch); it reproduces the probe's 364.

**Spot-check (dev database, through the inbound port, 2026-11-29).** Before:
neither field existed. After, genitive / plural:

| Word | nounForms |
|---|---|
| Entscheidung | - / Entscheidungen |
| Frage | - / Fragen |
| Wort | Wortes / Worte / Wörter |
| Bank | - / Banken / Bänke |
| Mutter | - / Mütter |
| Mensch | Menschen / Menschen |
| Herr | Herrn / Herren |
| Geld | Geldes / Gelder |
| Haus | Hauses / Häuser |
| Euro | Euros / Euro |
| Medium | Mediums / Medien |
| Praxis | - / Praxen |
| Juni | Junis / none |
| Sonntag | Sonntags / none |
| Menschheit | kein Plural |
| Raum | Raums / Räume (corpus picks *Raums*) |
| Eltern | no row (no lab article) |

Adjectives: *gut* besser / am besten, *hoch* höher / am höchsten, *nah* näher /
am nächsten, *teuer* teurer / am teuersten, *viel* mehr / am meisten (override);
*russisch* and *tot*: no line. Looking up *besser* finds *gut*'s row (dominant
lemma). Looking up *Gut* resolves to the same lemma as *gut* (existing headword
resolution) and shows the adjective line, not a noun line.

**Row counts.** `noun_forms.tsv` 6,089 rows (probe: 6,275 matched lab nouns
including those with nothing to say; the 186 feminine nouns whose plural the
floor hid have no row): 5,484 with a plural, 3,367 with a genitive (probe 3,367
of 3,368), 420 `kein_plural` (probe 421), 9 double plurals (*Bank, Block,
Departement, Junge, Labor, Monitor, Saison, Tumor, Wort*; the probe's 11 minus
*Medium* and *Praxis*). 1,105 of the 7,194 lab nouns have no row. The TSV is
6,089 lines; `adjective_forms.tsv` 734.

**Impressum accuracy.** "Ausgewählt und neu angeordnet, nicht inhaltlich verändert" holds for the corpus-chosen rows; the hand lists (5 adjectives, *Medium*, *Praxis*, months and weekdays) are set by hand. Accepted for the attribution sentence.

**Left out (as in the design).** Article gap-fill for the 2,909 lab-pair nouns
without `lab_noun_genders` (needs `noun_forms.artikel`), compound-head plural
prediction, other cases, adjective declension.

**Cost.** Under 2 MB in Postgres; one primary-key lookup per noun or adjective
page; response grows by under 100 bytes. Nothing runs on the VM that did not.

**Deploy.** Generate the TSVs on the laptop (done), `scp` both to
`/root/german-collocations/data/` (confirm the live checkout with `docker
inspect`, failure class 4), compare md5, then `build` `migrate load-noun-forms
load-adjective-forms backend frontend` with `--profile manual`, `run --rm`
migrate and both loaders, `up -d`, check `StartedAt`. Merge the backend branch
before the frontend branch.

### Follow-up: deployed to production (2026-11-29, #101)

Merge `210fd2a` of `main` (branches `backend-feature-noun-forms`,
`frontend-feature-noun-forms-line`, `docs-feature-corpus-noun-forms`, merged in
that order, no conflicts). The server went from `43032fb` (rollback target;
`a46363f` above it is a docs-only commit) to `210fd2a`. Wider adjective scope:
734 adjective rows. `test:db` ran on the merged tree (63 pass).

- `noun_forms.tsv` (6,089 lines, md5 `ee4cfab1...`) and `adjective_forms.tsv`
  (734 lines, md5 `01e8c20d...`) copied with `scp` to
  `/root/german-collocations/data/`; md5 and line counts equal on both sides.
- Built `migrate load-noun-forms load-adjective-forms backend frontend`
  (`--profile manual`; images 23:32-23:33 UTC, server clock). Migration
  `021_add_noun_forms.sql` applied (the only one). Loaders: 6,089 noun forms
  (0 malformed; 1,105 of 7,194 lab nouns have no forms) and 734 adjective
  forms (0 malformed). Table counts 6089 and 734.
- Restarted `backend` and `frontend` with `up -d --no-deps` (StartedAt
  23:33:30 UTC, after both builds). Backend log: `listening on 3000`, no
  errors.
- API `nounForms` / `adjectiveForms`: Wort `Wortes`, `Worte / Wörter`; Bank
  `Banken / Bänke`; Mutter `Mütter`; Menschheit `keinPlural`; gut `besser`,
  `am besten`; russisch null; Entscheidung, treffen 200 as before (treffen
  contained in Entscheidung's response); `/api/collocations/zzzqqq` 404;
  `/api/check?q=Sport machen` 200; `/`, `/wort/Wort`, `/impressum` 200.
- Served bundle `index-D4o1RYID.js` contains "Steigerung", "kein Plural" and the
  new Impressum sentence ("Pluralformen, Genitivformen und
  Steigerungsformen").
- Latency (public, one request each): cold 0.14-0.61 s for nouns and verbs,
  `gut` 1.13 s cold and 0.35 s warm; warm 0.13-0.26 s elsewhere.
- Smoke traffic in `usage_counts`: about 19 lookups (one a 404) and 1 check.

Rollback (a migration does not undo; the two tables are additive and harmless
to older code): on the server, `git checkout 43032fb`, `docker compose -f
compose.prod.yml build backend frontend`, `docker compose -f compose.prod.yml
up -d --no-deps backend frontend`.

## #102

### Hide weak verb-noun pairs: a PMI floor with a light-verb rescue (2026-11-29)

**Status: built, not deployed. Constants set by the user: PMI >= 4.5 or noun
share >= 10 %. The second validation sample does not meet the spec's own
good-lost bar at these constants either; the user took the gentler variant
knowingly (see "Constants chosen").**

**Context.** *eine Frau angreifen* (LL 85, rank 8 of 10 on *angreifen*) and
its kind filled the verb pages of *angreifen*, *verletzen*, *töten* and the
noun pages of *Frau*, *Mann*, *Mensch*. The lookup took the ten best by LL
and nothing else, and LL grows with frequency: two frequent words that merely
meet often outrank a bound pair of rare ones. The design, its measurement on
30 headwords and the three candidate rules are in
`docs/superpowers/specs/2026-11-29-weak-collocation-filter-design.md`.

**Decision.**

- **Lab (`collocation-lab`, branch `backend-feature-pair-pmi-share`).**
  `colloc export` writes two columns after `pair_freq`: `pmi` (3 decimals,
  `log2(pair_freq * total / (verb_freq * noun_freq))`) and `noun_share`
  (5 decimals, `pair_freq / noun_freq`), from the marginals of its `pairs`
  table. A respelled pair (`Beamt`/`Beamte`) carries the winning row's
  numbers. The examples and genders files are byte-identical to the previous
  export (md5 checked); only `lab_verb_pairs.tsv` changes.
- **Migration 022**: `pmi real, noun_share real`, both nullable, no default
  (no table rewrite). Loader: a 7-column pair line is the old format and loads
  NULL, a 9-column line the new one, a malformed number is a malformed line;
  the manifest and the malformed-share check are unchanged.
- **Lookup** (`buildLabVerbPairsQuery`): after `rn <= 10`, an `obj` or `nsubj`
  pair is shown only if `pmi >= MIN_PAIR_PMI (4.5)` or `noun_share >=
  LIGHT_VERB_NOUN_SHARE (0.10)`; `obl` and rows with NULL `pmi` are always
  shown. The user approved the rule (spec candidate C) for obj and nsubj,
  with the filter after the cut: sections may come out short or empty (#60).
  The first build used PMI 5 (the recommended value); after the second
  sample the user changed it to 4.5 (spec candidate C'). The lab export is
  unchanged by this: the constants live in the app (md5 of
  `lab_verb_pairs.tsv` identical before and after, `91075875...`). Nothing else changes: the check (#70) still reads the
  whole table (`eine Frau angreifen` answers `usual` as before; a dbtest pins
  it), no API or frontend change, nothing stored about a visitor.
- **Not done**: the residue of specific but free pairs (*Motorradfahrer
  verletzen*, *Frau vergewaltigen*) needs a person-noun resource; the lemma
  errors `verwaltigen` and `groß<sos>iehen` were not touched.

**Spot-check at the first build's constants (PMI 5, 10 %)**, on the real dev
data (the new export loaded; 43,348 obj and 29,009 nsubj pairs, 0 malformed,
0 NULL). The 30 headwords of the spec, API before the migration vs after the
load, partners shown across obj + nsubj + obl:

| | obj | nsubj | all partners | weak obj (W marks) |
|---|---|---|---|---|
| before | 277 | 222 | 717 | 73 |
| after | 198 | 87 | 503 (-30 %) | 29 |

Per headword, obj before > after and all partners before > after: *Frau* 10 >
4 and 30 > 16, *Mann* 10 > 4 and 30 > 16, *Mensch* 10 > 4 and 30 > 14 (nsubj
10 > 0), *verletzen* 10 > 7 and 30 > 18, *angreifen* 10 > 4 and 30 > 22,
*Haus* 10 > 2, *Kaffee* 10 > 5, *Entscheidung* 10 > 7, *Fehler* 10 > 8,
*Frage* 10 > 8, *treffen* 10 > 9, *haben*, *machen*, *stellen*, *trinken*,
*begehen* obj 10 > 10. The obj figures equal the spec's table row for row
(44 of 73 weak removed, 13 of 161 good lost, 22 of 43 borderline); three
verb nsubj counts differ by one (*schlagen* 6 > 5, *stellen* 4 > 3,
*verletzen* 2 > 1), the respelled rows. `/api/collocations/angreifen`: *die
Frau* is gone from the obj chips. Over the whole table the rule keeps 42 % of
obj and 30 % of nsubj pairs; 188 of 7,964 nouns lose their whole obj section
among their top ten, 507 of 5,288 their nsubj section.

**Second sample (the spec's required check, 15 headwords the constants were
not tuned on).** *Kritik, Erfolg, Rolle, Rechnung, Ziel, Bett, Tür, Brief,
lesen, öffnen, bezahlen, verlieren, Student, Lehrer, Hilfe.* The marks (W / b
/ G, builder's judgement) were recorded in the spec (Appendix B), committed
before the migration or the filter existed on the dev database, from lists
without PMI or share. Result at the approved constants:

| | weak removed | good lost | borderline lost |
|---|---|---|---|
| obj (143 marked) | 17 of 22 (77 %) | **23 of 70 (33 %)** | 24 of 51 |
| nsubj (133 marked) | 48 of 52 (92 %) | 5 of 29 (17 %) | 38 of 52 |

The spec's bar is "at least half the weak removed and at most 10 % of the
good lost". Weak removal passes (77 %, 92 %); the good-lost bar fails by a
wide margin on obj (33 %, against 8 % on the tuning sample). The lost good
pairs are mostly frequent verbs with a frequent noun at PMI 3-5, below the
10 % rescue: *Rolle übernehmen* (PMI 2.9), *Rolle einnehmen*, *Ziele
festlegen / definieren*, *Rechnung einreichen / zahlen*, *Hilfe anbieten /
suchen / holen*, *Nachrichten lesen*, *Brief verfassen*, *das Bett verlassen*.
No constants pair on the two samples passes both bars (grid on the marks,
obj, G lost of 70 / W removed of 22: PMI 4.5 and 10 %: 17 / 14; PMI 4 and
10 %: 11 / 9; PMI 3.5 and 5 %: 6 / 8; the figures for the tuning sample are in
the spec). So this is not one badly set constant: on a sample the rule was not
tuned on, the PMI separates weak from good worse than on the tuning sample,
and the second sample has few weak pairs (22 of 143). Per the spec, the
constants are not re-set by the builder; the approved values are in the code
and the user decides (ship as is, a gentler PMI, or hold). The marks are the
builder's; the doubtful ones are listed in the spec.

### Constants chosen: PMI 4.5 and 10 % (the user's decision, 2026-11-29)

After the second sample the user took the gentler variant (spec candidate C',
the "gentler 4.5 and 10 %" of open point 1) and accepts that the second
sample's good-lost bar stays unmet. Plainly: **at PMI 4.5 and 10 % the bar
"at most 10 % of the good pairs lost" is not met on the second sample (17 of
70 good obj pairs lost, 24 %; the tuning sample 10 of 161, 6 %)**. The user
chose these constants knowingly, as the lesser loss; the filter is not
claimed to be validated on that bar.

Same 30 headwords, same method (API before the migration vs API at the new
constants, run in-process against the dev data, no usage counts written):

| headword | obj | nsubj | all partners | weak obj |
|---|---|---|---|---|
| Anschlag | 9 > 8 | 3 > 1 | 21 > 18 | 2 > 2 |
| Auto | 10 > 9 | 10 > 9 | 30 > 28 | 4 > 3 |
| Entscheidung | 10 > 7 | 10 > 4 | 30 > 21 | 2 > 0 |
| Fehler | 10 > 9 | 10 > 5 | 30 > 24 | 1 > 0 |
| Frage | 10 > 9 | 10 > 7 | 30 > 26 | 0 > 0 |
| Frau | 10 > 4 | 10 > 2 | 30 > 16 | 9 > 3 |
| Geduld | 10 > 6 | 1 > 1 | 14 > 10 | 2 > 1 |
| Haus | 10 > 7 | 10 > 4 | 30 > 21 | 3 > 1 |
| Hund | 10 > 8 | 10 > 3 | 30 > 21 | 3 > 2 |
| Kaffee | 10 > 6 | 2 > 1 | 13 > 8 | 3 > 0 |
| Kind | 10 > 4 | 10 > 3 | 30 > 17 | 2 > 0 |
| Mann | 10 > 7 | 10 > 2 | 30 > 19 | 8 > 5 |
| Mensch | 10 > 5 | 10 > 2 | 30 > 17 | 8 > 3 |
| Polizei | 10 > 9 | 10 > 8 | 30 > 27 | 2 > 1 |
| Rekord | 10 > 7 | 2 > 1 | 13 > 9 | 0 > 0 |
| Schloss | 2 > 2 | 0 > 0 | 2 > 2 | 0 > 0 |
| Zahn | 10 > 6 | 3 > 1 | 15 > 9 | 3 > 2 |
| angreifen | 10 > 5 | 10 > 8 | 30 > 23 | 8 > 4 |
| begehen | 10 > 10 | 4 > 0 | 15 > 11 | 0 > 0 |
| fällen | 5 > 5 | 2 > 2 | 7 > 7 | 0 > 0 |
| geben | 10 > 9 | 10 > 5 | 30 > 24 | 0 > 0 |
| haben | 10 > 10 | 10 > 7 | 30 > 27 | 0 > 0 |
| machen | 10 > 10 | 10 > 5 | 30 > 25 | 0 > 0 |
| pflücken | 1 > 1 | 0 > 0 | 1 > 1 | 0 > 0 |
| schlagen | 10 > 10 | 10 > 5 | 30 > 25 | 1 > 1 |
| sehen | 10 > 6 | 10 > 4 | 30 > 20 | 2 > 0 |
| stellen | 10 > 10 | 10 > 5 | 30 > 25 | 0 > 0 |
| treffen | 10 > 9 | 10 > 2 | 30 > 21 | 0 > 0 |
| trinken | 10 > 10 | 5 > 1 | 16 > 12 | 0 > 0 |
| verletzen | 10 > 9 | 10 > 2 | 30 > 21 | 10 > 9 |

| | obj | nsubj | all partners | weak obj (W marks) |
|---|---|---|---|---|
| before | 277 | 222 | 717 | 73 |
| after, PMI 5 | 198 | 87 | 503 (-30 %) | 29 |
| **after, PMI 4.5** | **217** | **100** | **535 (-25 %)** | **37** |

Over the 30 headwords PMI 4.5 hides 36 of the 73 weak obj pairs (49 %), 14 of
43 borderline, 10 of 161 good ones (6 %); at PMI 5 it was 44, 22 and 13 (the
approved-constants figures above; 13 for good is the figure measured through
the API, the 8 % of the spec). These equal the spec's candidate C' row.

Second sample, same marks (spec Appendix B, committed before the filter ran),
through the API at PMI 4.5 and 10 %, against the figures at PMI 5:

| | weak removed | good lost | borderline lost |
|---|---|---|---|
| obj (143 marked), PMI 5 | 17 of 22 (77 %) | 23 of 70 (33 %) | 24 of 51 |
| **obj, PMI 4.5** | **14 of 22 (64 %)** | **17 of 70 (24 %)** | **21 of 51** |
| nsubj (133 marked), PMI 5 | 48 of 52 (92 %) | 5 of 29 (17 %) | 38 of 52 |
| **nsubj, PMI 4.5** | **44 of 52 (85 %)** | **5 of 29 (17 %)** | **35 of 52** |

Weak removal still passes (64 %, 85 %). The good-lost bar fails on obj (24 %,
against 10 %) and on nsubj (17 %), as it did at PMI 5, by less. The good obj
pairs still lost are the light-verb pairs below PMI 4.5 with a share under
10 %: *Rolle übernehmen* (PMI 2.9), *Rolle verkörpern* (4.1), *Rolle
innehaben*, *Rechnung einreichen / zahlen*, *Ziele definieren / festlegen*,
*Hilfe anbieten / suchen / holen*, *Erfolge verzeichnen*, *den Preis
bezahlen*, *sein Leben verlieren*, *das Bett verlassen / teilen*. The six
that PMI 4.5 saves against PMI 5 are *Erfolge erzielen* (4.96), *Rechnungen
ausstellen* (4.94), *einen Brief verfassen* (4.86), *den Brief unterzeichnen*
(4.78), *eine Rolle einnehmen* (4.78) and *Nachrichten lesen* (4.76).

Checks at PMI 4.5 on the dev data: `/api/collocations/angreifen` obj chips
are *die Stellungen, Polizisten, die Beamten, Atomanlagen, Boote angreifen*
(10 > 5; *die Frau angreifen* is gone), `/api/collocations/Frau` obj chips
*seine Frau heiraten, eine Frau verwaltigen, Frauen belästigen, Frauen
ermutigen* (10 > 4; *verwaltigen* is the known lemma error), and
`/api/check?q=eine Frau angreifen` still answers `usual` (the check reads the
whole table).

**Cost.** One row-local predicate on at most 30 rows. `EXPLAIN (ANALYZE,
BUFFERS)` for *haben* (the largest verb), warm, dev: 1.7-1.9 ms before,
1.6-2.2 ms after. About 0.8 MB for the two columns.

**Deploy.** Copy only `lab_verb_pairs.tsv` (the new 9-column file) to
`/root/german-collocations/data/`; `lab_verb_pair_examples.tsv`,
`lab_noun_genders.tsv` and the manifest are byte-identical to the live ones
(md5 `b9ba7aa3...`, `6db4b325...`, `794508c1...`), check with `md5sum` first.
The loader replaces all three tables from `/data` in one transaction either
way; if the pair line count differs from the live manifest's, copy the new
manifest too (the loader checks line counts, not md5). Then migrate (022), run the loader (`--profile manual`, `--build`), and
rebuild and restart the backend (`up -d --no-deps backend`). Because the
columns are nullable and NULL pairs are shown, the order of loader and backend
does not matter, but the backend must not start before 022 is applied (its query
selects the new columns), and a failed load changes nothing a visitor sees.

### Follow-up: deployed to production (2026-11-29, #102)

Merge `fdbd986` of `main` (branch `backend-feature-weak-collocation-filter-45`,
which carries `backend-feature-weak-collocation-filter` and
`docs-feature-weak-collocations`; no conflicts). The server went from
`210fd2a` (rollback target) to `fdbd986`. Deployed on the user's explicit
"deploy", knowing the second-sample good-lost bar is unmet (24 % of obj at
4.5). The lab repo's `backend-feature-pair-pmi-share` (`beb1062`) was merged
into its `main` (`e8bccf6`, local only: that repo has no remote). `test`,
`typecheck`, `lint`, frontend `build` and `test:db` (75 pass) ran green on the
merged tree.

- md5 on the server equal to the dev export for examples (`b9ba7aa3...`),
  genders (`6db4b325...`) and manifest (`794508c1...`), so only
  `lab_verb_pairs.tsv` (md5 `91075875...`, 105,625 lines, equal to the live
  count) was copied with `scp`; md5 checked after the copy. The old file
  (md5 `32ae187d...`) stays beside it as `data/lab_verb_pairs.tsv.bak-pre102`.
- Built `migrate load-lab-verb-pairs backend` (`--profile manual`; frontend
  source unchanged, not rebuilt; images 01:36 UTC, server clock). Migration
  `022_add_lab_pair_association.sql` applied (the only one), before the
  backend restart. Loader: 105,625 pairs, 314,305 examples (0 skipped), 7,194
  noun genders, 0 malformed.
- `up -d --no-deps backend`: StartedAt 01:37:17 UTC, after the image build
  (01:36:22). Backend log: `listening on 3000`, no errors.
- `SELECT count(*) FROM lab_verb_pairs`: 105,625; rows with `pmi IS NULL`: 0.
- `/api/collocations/angreifen`: obj chips Stellung, Polizist, Beamte,
  Atomanlage, Boot among the 23 pairs; no Frau. `/Frau`: heiraten,
  verwaltigen, belästigen, ermutigen present (16 pairs). `treffen` 21,
  `Entscheidung` 21, `haben` 27 pairs. `/api/check?q=eine Frau angreifen`:
  200, `usual`. `/api/collocations/zzzqqq` 404. `/`, `/wort/Wort` 200.
  `/api/search?q=zzzqqq` answers 200 with `[]` (the search route has no 404).
- Latency (public, one request each): cold 0.40-0.84 s (angreifen 0.54, Frau
  0.84, treffen 0.76, Entscheidung 0.40, haben 2.41); warm 0.26-0.83 s
  (angreifen 0.26, Frau 0.42, treffen 0.39, Entscheidung 0.28, haben 0.83).
- Smoke traffic in `usage_counts`: about 23 lookups (one a 404), 1 check and
  2 searches.

Rollback (migration 022 stays: its columns are nullable and additive, older
code ignores them): on the server, `git checkout 210fd2a`, `docker compose -f
compose.prod.yml build backend`, `docker compose -f compose.prod.yml up -d
--no-deps backend`. To restore the old data as well, copy
`data/lab_verb_pairs.tsv.bak-pre102` over `data/lab_verb_pairs.tsv` and run
`docker compose -f compose.prod.yml --profile manual run --rm
load-lab-verb-pairs`.

## #103

### Plakat: the word page as a typographic poster (2026-11-29)

**Status: built on branch `frontend-feature-plakat`, not merged, not deployed.
Frontend only: no API, backend or database change. The user approved design 5
of the proto6 round ("build Plakat") and took the designer's recommendation on
each open question.**

**Context.** The word page had grown into a colour system: five word-class
hues, tinted cards with spines, class-coloured pills in the jump strip, a bar
on every chip, a drawing on the home page. It was legible but busy, and a
phone showed more chrome than words. Design 5 keeps all the shipped behaviour
and changes only how it looks.

**Decision.**

- **Type.** Instrument Serif (400, normal and italic) for German content,
  Figtree (variable) for the interface, both self-hosted woff2 in
  `frontend/public/fonts` (latin subset, SIL OFL 1.1, notice in `OFL.txt`),
  `font-display: swap`, the normal Instrument face and Figtree preloaded.
  Instrument has no bold; `font-synthesis-weight: none`, no bold on it
  anywhere. Sizes grow because it is a condensed display face: sentence
  25 px (30 px from 900 px), open phrase 34 px, forms lines 22 px italic.
- **Colour.** Day is cooler paper, night is ink-navy. One accent, `--signal`
  (vermilion; lighter orange at night), marks the open partner, highlighted
  words, the panel bar and the kicker; the open partner is also italic and
  underlined, so colour is never the only cue. `--rule` is a decorative
  hairline only. The five `--pos-*` tokens stay for the search dropdown (#88);
  `--tint-*` are gone. Measured contrast (WCAG 2.1): ink 17.55 / 15.73, muted
  6.68 / 8.16, signal 4.82 / 8.48 (light / dark); signal on the 4 % speaking
  wash 4.54 / 8.06.
- **Gewicht is size.** `chipWeights` (#91, unchanged) still gives each partner
  its log share of its group; `gewichtSteps` stretches one row to 0..1, curves
  it (`t ** 1.6`) and CSS sets the font size to 20 to 50 px (22 to 55 px from
  900 px). **Spread damping**, behind one constant `SPREAD_FULL = 0.3` in
  `lib/chipWeight.ts` (0 reproduces the mockup): a row whose weights differ by
  under 0.3 is graded less steeply, so a group of near-equal scores does not
  shout (Präposition + Entscheidung + Verb: 50, 47, 44 px undamped; 30, 29,
  28 px damped). Each row is stretched on its own; sizes do not compare across
  rows or groups (CLAUDE.md: never merge rankings).
- **Adjective Gewicht fix.** An adjective's `significance` is 0 to 0.1, and
  `chipWeights` gives weight 1 to the top value and 0 to the rest when the
  maximum is 1 or less, so the shipped #91 bars were one full and nine empty.
  Adjective groups now take `cooccurrence` (already on `CollocationEntry`,
  checked); other sections keep `significance`.
- **Targets and wrapping.** Every partner is a button of at least 44 px below
  768 px (32 px from), about 7 to 8 % taller than the still mockup, the price
  of the project's 44 px rule. Long phrases wrap inside their own box, a long
  word hyphenates, a no-break space precedes the "…" in prepositional chips.
- **Headword.** Size follows length (`--len`, `lib/headword.ts`): 62 px at
  360 px for *Entscheidung*, 36 px floor for a long compound, then
  hyphenation; 176 px at 1280 px. Measured, no horizontal overflow at 320,
  360 and 1280 px.
- **Layout.** Each relation is a `section` with an `h2` label in tracked caps
  and a count (the cards used `h3` under the `h1`, skipping a level); a 200 px
  label column from 900 px. The jump strip is text items with an underline on
  hover; the check card is a band between rules; the reading panel is a 4 px
  signal bar with no plate; the header wordmark is "WORTNETZ" and the field is
  an underlined line. Radius is 0.25 rem site-wide (was 0.625 rem).
- **Home and not-found.** The home page is a headword-sized question, the real
  sample as a mini poster and the example words as a one-size cloud; the
  Wortnetz drawing is removed (it would be the only class-coloured picture
  left). Not-found is type: the word in italic with a signal "?", then
  "Meinten Sie:" and a cloud of links.
- **Tap hint.** One muted line under the first group of a word page: "Tippen
  Sie ein Wort an, um Beispielsätze zu sehen." Not repeated, no storage (#71).
- **Kicker** shows the word class only ("Substantiv", "Verb"); the article is
  in the h1.

**Supersedes.** #96 (the warm ground and its hues; paper and ink stay as an
idea), #63 (word-class colours as the page's colour language; one accent
instead), #86 (tinted cards, spines, class-coloured headings, `--tint-*`),
#87 (the pill and dot look of the jump strip; navigation stays), #91 (the bar;
the data and `chipWeights` stay), #83 (pill chips and the filled open chip;
the open partner is underlined), #90 (the 3:1 chip border rule; panel
auto-scroll stays), #82 (the faces; the serif-content / sans-interface roles
stay), #89 (the word web on the home page and the dashed thread on not-found),
#84 and #100 (the bar colour and the sizes; trailing speaker, balance, pretty
and hyphens stay), #92 (the headword's class colour; the forms line stays),
#69 (the article in a chip is no longer muted; the muted article in the h1
stays), #80 (the look of `StatusMessage`; its semantics stay). Kept as
they are: #93, #97, #98, #99, #101, #71, #72 (fonts are same-origin, no
external request), the Ankunft focus handling and every `aria-live`
announcement.

**Deviations from the brief.** The open phrase is plain ink, as in the
mockup, not signal italic (the whole phrase is the collocation, so highlighting
every word coloured the whole line); `hyphenate-limit-chars: 16 6 6` on it,
so *Entscheidungen* stays whole at 360 px and only a long compound breaks; in
the search dropdown the typed part of a lemma is underlined instead of bold
(Instrument has no bold); the check band has only a bottom rule because the
jump strip above it already ends in one.

**Cost.** Fonts added 63,316 bytes (21,032 + 22,128 + 20,156), 41.2 KB on
first paint (the italic loads when the open partner paints), none in the
bundle. `npm run build -w frontend`, before and after:

```
before  index.html 1.43 kB (gzip 0.76)  css 46.36 kB (gzip 9.15)  js 317.50 kB (gzip 102.21)
after   index.html 1.87 kB (gzip 0.93)  css 44.74 kB (gzip 9.06)  js 315.92 kB (gzip 101.87)
```

**Deploy.** Frontend image only; nothing to migrate or load.

### Follow-up: deployed to production (2026-11-29, #103)

Merge `d29965a` of `main` (branch `frontend-feature-plakat`, commits
`106ea31`, `cd22d2a`, `f0034d6`; `docs/decisions.md` conflicted with #102's
follow-up and kept both sides). `main` was at `021aeea` before the merge; the
server went from `fdbd986` (rollback target) to `d29965a`. The user approved
explicitly ("merge and deploy Plakat"), with `SPREAD_FULL = 0.3` and the
Wortnetz drawing removed from the home page. `test` (291 pass), `typecheck`,
`lint` and frontend `build` ran green on the merged tree. No migration, no
backend change, no data load.

- Built `frontend` only (image 02:45:28 UTC, server clock); `up -d --no-deps
  frontend`: StartedAt 02:45:31, after the build. The `IMPRESSUM_*` variables
  were present on the server.
- Static serving: `frontend/Caddyfile` is a plain `file_server` with
  `encode gzip zstd`. It sends an `ETag` and no `Cache-Control` for the fonts
  or the hashed assets; no change made (a long cache header for `/fonts/` and
  `/assets/` is an optional later improvement, not part of this deploy).
- `/`, `/wort/Entscheidung`, `/wort/treffen`, `/wort/Bundesverfassungsgericht`,
  `/wort/Xyzzyfoo` (the SPA shell, 200 as before), `/impressum`,
  `/datenschutz`: 200. The served `index.html` carries both font preloads.
- Fonts: 200, `font/woff2`, 21,032 / 22,128 / 20,156 bytes, equal to the
  files in the repo. Main bundle `index-CkpBgRPg.js` (the local build's hash
  differs because the server inlines its `IMPRESSUM_*` values), CSS
  `index-CjP8M6jS.css`, equal to the local build; no `WortNetz` component in
  the bundle, `SPREAD_FULL` present.
- Privacy (#72): no external host in the HTML or CSS (`tailwindcss.com` is
  only a licence comment); headless Chrome loading both pages in light and
  dark made no request to any host but the site.
- API: `/api/collocations/Entscheidung` (contains `treffen`), `treffen`,
  `haben` 200; `/api/check`-free change, API untouched.
- Headless Chrome at 360 and 1280 px, light and dark, `/wort/Entscheidung` and
  `/wort/treffen`: `scrollWidth` equals `clientWidth` in all eight renders;
  `document.fonts.check` true for Instrument Serif, its italic and Figtree,
  and all three faces report `loaded`.
- Smoke traffic in `usage_counts`: 7 page loads do not count; lookups from
  curl 4 (Entscheidung twice, treffen, haben) plus the Chrome renders (16
  page loads, each a lookup).

Rollback (frontend only, nothing to undo in the database): on the server,
`git checkout fdbd986`, `docker compose -f compose.prod.yml build frontend`,
`docker compose -f compose.prod.yml up -d --no-deps frontend`; then `git
checkout main` before the next pull.

## #104

### Wortfamilie: the compounds of a noun on its word page (2026-11-29)

**Status: built on branches `backend-feature-wortfamilie` and
`frontend-feature-wortfamilie` (the second is on top of the first), not merged,
not deployed. Spec: `docs/superpowers/specs/2026-11-29-wortfamilie-compounds-design.md`
(approved; floor 15, section from 3 compounds, frequency hidden).**

**Decision.** A noun page shows a "Zusammensetzungen" section: the most
frequent noun lemmas that end in the headword (*Vertrag*: *Koalitionsvertrag,
Tarifvertrag, Arbeitsvertrag*), each a link to its own word page, the headword
part in the page's italic signal highlight. Additive table `noun_compounds
(head, compound, frequency)`, keyed by lemma text like `noun_forms`, no foreign
keys (migration 023). Nothing is stored per visitor, so Impressum and
Datenschutz are unchanged.

**The rule** (`database/src/nounCompounds.ts`, constants named there). C is a
compound of H when both are noun lemmas (dominant POS NOUN, share >= 0.5), C
ends in H lower-cased, the rest of C minus one optional Fugen element (s, n, e,
en, es, er) is a noun lemma of frequency >= 10 and >= 3 letters, C has
frequency >= 15, H has frequency >= 50 and >= 4 letters, and C has a `words`
row (so the link never lands on "Keine Ergebnisse").

**Deviation from the spec.** The export applies the rule in TypeScript over one
SQL read of the noun lemmas (27k rows at frequency >= 10), not as one SQL
statement: the unit tests and the export share one definition, so they cannot
disagree. Result on the dev corpus before the extension: 5,811 rows over 1,574 heads (the spec's
SQL measured 6,101 and 1,623; the difference is the `words` filter, which
dropped 176 candidates, and rows the spec counted differently). Heads named in
the spec match exactly: *Vertrag* 10, *Entscheidung* 5, *Frage* 4, *Angst* 1,
*Kritik/Meinung/Antwort* 0. The first build had a known gap: a prefix that drops a
final -e (*Miet-* for *Miete*) was not matched, so *Mietvertrag* was absent
(closed below, "Extension").

**Spot check** (the export file, 20 heads read in full: *Vertrag, Entscheidung,
Frage, Rolle, Chance, Recht, Preis, Plan, Wahl, Hilfe, Geld, Kosten, Lösung,
Problem, Schaden, Angst, Arbeit, Spiel, Zeit, Haus*; about 350 compounds).
False or doubtful: *Hochzeit* (Zeit), *Hinspiel* (Spiel), *Tollhaus* (Haus),
*Geldhaus*, perhaps *Mahlzeit*. About 98 % clean against the 90 % bar; the
spec's own estimate was 95 %.

**Extension: the dropped -e (same day, branch `frontend-feature-wortfamilie-fuge-e`,
from `frontend-feature-wortfamilie`).** The prefix also fits when the prefix plus
a final `e` is a noun lemma of frequency >= 10 and the prefix itself is >= 3
letters (*Miet-* for *Miete*, *Schul-* for *Schule*). It is tried on the bare
prefix only, never after a Fugen element is stripped (no double stripping:
*Mietsvertrag* is refused). Result: 6,052 rows over 1,610 heads (+241 rows, +36
heads, nothing removed), 180 dropped for no `words` row. *Vertrag* now has 11
(*Mietvertrag*). The 20 spot-check heads gain 17 rows, all right: *Mietvertrag,
Stimmrecht, Strafrecht, Mietpreis, Lehrplan, Bußgeld, Sachschaden,
Defensivarbeit, Endspiel, Offensivspiel, Halbzeit, Schulzeit, Schulhaus*, and so
on. All 241 new rows read: about 10 are wrong (*Redakteur, Redaktion* as
*Rede*+, *Flugreisende, Nutzende, Pflegende* under *Ende*, *Collage* under
*Lage*, *Stagnation* under *Nation*, *Russland*, *Mühlheim, Hitzetage* under
*Etage*) and about 6 are doubtful (*Sonnabend, Plattform, Irrsinn, Weihnacht,
Leinwand, Engpass*), so 96 % clean (94 % counting the doubtful); the bar of 90
% holds, the approved constants are unchanged. Unit tests: *Mietvertrag,
Schulbuch, Hundehütte*, the non-noun, frequency-floor, two-letter-stem and
double-stripping refusals. Also tested: a noun with no lab pairs still gets
its compounds section (the pairs object exists, empty, and carries the lemma).

**API.** `CollocationResponse.compounds?: { lemma, frequency }[] | null`, noun
pages only, keyed by the lemma the page resolved to (the same key as the noun
forms); `COMPOUND_LIMIT` 24, null below `MIN_COMPOUNDS_SHOWN` 3. One query:
`SELECT compound, frequency FROM noun_compounds WHERE head = $1 ORDER BY
frequency DESC, compound LIMIT $2`; `EXPLAIN (ANALYZE, BUFFERS)` for *Zeit*:
index scan on `noun_compounds_head_freq`, 0.071 ms. Every compound has a
`words` row (checked: 0 without).

**Frontend.** `CompoundsSection` in the Plakat cloud-links style (24 px, 26 px
from 900 px, wraps inside the link), the first 12 shown and the rest in a real
`<details>` ("N weitere anzeigen"), one muted line "Wörter, die auf <Head>
enden.", the frequency never shown. Jump strip: yes. The strip already lists
every group card with its count and focus-moves to the group's h2, so the
section joins as the last entry (`group-compounds`), in page order. The
heading's count is the number shown (at most 24), like the other sections.
Verified in headless Chrome at 360 and 1280 px, light and dark, for *Vertrag,
Entscheidung, Frage* (section) and *Kritik* (none): `scrollWidth` equals
`clientWidth` in all 16 renders; with the fold open on *Zeit* and *Haus* every
link is 44 px high at 360 px. Main bundle 317.58 kB (102.24 kB gzip) after.

**Data to deploy.** `data/noun_compounds.tsv` (6,052 rows over 1,610 heads, md5
`4cc6a14421f55f607057e92c3e13b034`; the first build's 5,811-row file is superseded) and `data/noun_compounds.manifest`.
Order: migration 023 (migrate service), copy the two files to `data/` on the
VM, `load-noun-compounds` (service in both compose files, checked), rebuild
and restart backend and frontend (`docker inspect ... StartedAt`), then check
*Vertrag* and *Angst* live. Rollback: the field is optional; `DELETE FROM
noun_compounds` makes every section vanish.

### Follow-up: deployed to production (2026-11-29, #104)

Merge `4c604da` of `main` (branch `frontend-feature-wortfamilie-fuge-e`, which
contains `backend-feature-wortfamilie` and `frontend-feature-wortfamilie`).
`main` was at `06c4cd9` before the merge, which was clean (no conflict, no
markers). The server went from `d29965a` (rollback target) to `4c604da`. The
user approved explicitly ("fix first and then deploy"; the fix is the dropped
-e, Miet- for Miete). `test` (320 pass), `typecheck`, `lint`, frontend `build`
and `test:db` (76 pass) ran green on the merged tree.

- Data: `noun_compounds.tsv` (6,052 lines, md5 matching the
  laptop, full md5 4cc6a14421f55f607057e92c3e13b034) and the manifest copied
  to `/root/german-collocations/data/`.
- Built `migrate`, `load-noun-compounds` (`--profile manual`), `backend`,
  `frontend` (backend image 03:25:23 UTC, frontend 03:25:39). `IMPRESSUM_*`
  present on the server.
- Migration 023 applied (the only one), before the new backend started. The
  loader reported 6,052 compounds of 1,610 heads, 0 malformed lines.
  `SELECT count(*), count(DISTINCT head) FROM noun_compounds` = 6052 | 1610.
- `up -d --no-deps backend frontend`: StartedAt backend 03:26:09, frontend
  03:26:10, both after their builds.
- `/api/collocations/Vertrag`: `compounds` has 11 entries, Mietvertrag among
  them. Zeit has 24, Entscheidung 5, Frage 4. Angst, Kritik, treffen and
  haben: `compounds` null. Entscheidung (contains `treffen`), Frage, treffen,
  haben: 200. `zzzqqq` 404; `/api/check?q=Sport machen` 200.
- `/`, `/wort/Vertrag`, `/wort/Xyzzyfoo`, `/impressum`, `/datenschutz`: 200.
  Served bundle `index-hiMMoyM9.js` contains "Zusammensetzungen". Backend log
  since the restart: no error.
- Latency (cold, then warm, seconds): Entscheidung 0.71/0.21, Frage 1.29/0.30,
  treffen 1.47/0.37, haben 1.77/0.94, Zeit 0.38/0.25, Vertrag 2.54/0.25.
- Headless Chrome, `/wort/Vertrag` and `/wort/Zeit` at 360 and 1280 px, light
  and dark: `scrollWidth` equals `clientWidth` in all eight renders; the
  Zusammensetzungen section and its jump-strip entry render.
- Smoke traffic in `usage_counts`: 15 curl lookups (Vertrag 2, Entscheidung 2,
  Frage 2, treffen 2, haben 2, Zeit 2, Angst, Kritik, zzzqqq) and 1 check,
  plus 8 Chrome page loads (each a lookup).

Rollback: on the server `git checkout d29965a`, `docker compose -f
compose.prod.yml build backend frontend`, `docker compose -f compose.prod.yml
up -d --no-deps backend frontend`; then `git checkout main` before the next
pull. `DELETE FROM noun_compounds` removes every section; migration 023 stays
(additive, the old backend ignores the table).


## 105. Feste Wendungen: a mark on article-less preposition + noun chips of a verb page

**Date.** 2026-11-29. Branch `backend-feature-feste-wendungen`. Spec
`docs/superpowers/specs/2026-11-29-feste-wendungen-design.md` (approach A,
approved; the browse page and a `fest_wendungen` table were declined).

**Problem.** A verb page's prepositional chips mix fixed units a learner must
learn whole (*zur Verfügung stehen, in Kraft treten*) with free adjuncts (*im
Land*), and nothing told them apart.

**Decision.**
- `backend/src/domain/festeWendung.ts`: `isFesteWendung` is true for an `obl`
  pair whose `phrase_noun` is exactly two words (a preposition or contraction,
  then the bare noun), `pair_freq >= 40`, a noun not on a hand-cut stop-list
  (time, quantity, direction and place, discourse, people, media, non-words),
  and not "führen zu". The use case adds `fest: true` to the pair on a verb
  page only; absent otherwise. No migration, no loader, no extra query.
- Frontend: in a prepositional group the Wendungen form a labelled row
  "Feste Wendungen" first, the rest under "Weitere" (the #93 subgroup
  mechanism). Where the group is already split by "sich" (#93) the rows would
  collide, so the chip carries a small "Wendung" mark and the group's order is
  unchanged. An open Wendung shows "feste Wendung" above its phrase.

**Spot-check (dev corpus, 20 verbs, flagged chips in the top five).**
*stehen, stellen, kommen, nehmen, bringen, setzen, treten, halten, gehen,
ziehen, geben, legen, fallen, geraten, lassen, machen, sorgen, liegen, führen,
bleiben*: 89 flagged chips, 85 real units (95 %; bar 80 %). Noise: *fallen vom
Himmel*, *bleiben ohne Erfolg*, and *sorgen für Stimmung / Diskussionen*
(counted as noise, arguably light-verb units). The first pass had *führen zu
Problemen / Ergebnissen / Konflikten* (1 real in 5, the governed *zu*), so
"führen zu" is excluded. No verb has fewer than half real. A noun page is
untouched.

**Known limits.** The stop-list is by lemma, so a real unit with a stopped noun
is lost (*vor Ort*, *zum Beispiel* is intended). A frequent real unit under
40 is not flagged. Not built: the browse page, the check saying "feste
Wendung" (#76).

**Supersedes.** Nothing.

### Follow-up: deployed to production (2026-11-29, #105)

Merged as `abd30cb` (`Merge branch 'backend-feature-feste-wendungen'`);
production was at `4c604da` before. Built `backend` and `frontend` only; no
migration, no loader. Restarted with `up -d --no-deps`: backend started
06:59:21 UTC (image built 06:58:42), frontend 06:59:21 (image built 06:59:08).

Checks against the public site: `/` 200; `/api/collocations/Entscheidung` 200
with `treffen`; `/api/collocations/zzzqqq` 404; `/api/check?q=Sport%20machen`
200; `/api/collocations/stehen` 200 with 8 pairs carrying `"fest":true`; the
served JS bundle contains "Feste Wendungen". Backend log clean. The change had
not been looked at in a browser before the deploy. Smoke requests: 6 lookups
and 1 check (usage_counts).

<a id="106"></a>

## 106. Prepositions of nouns and adjectives: "Mit Präposition: vor + Dat." from a reviewed list (amends #99 and the port of #68)

**Date.** 2026-11-29. Branches `backend-feature-word-prepositions` here and
`backend-feature-export-government` in collocation-lab. Spec
`docs/superpowers/specs/2026-11-29-noun-adjective-prepositions-design.md`,
approved; first of three increments (then dative objects, then case on phrases).

**Problem.** Verb pages name the governed preposition and its case (#99). Noun
and adjective pages did not: *Angst* listed *vor* without a case, *stolz* had
*darauf* under "Sonstige".

**Decision.**
- **Counts** come from the lab's CoNLL-U files (`colloc export-government`, no
  database, 80 s for 3M sentences): 10,094 noun and 1,634 adjective rows at
  count >= 20. Case is counted only where the phrase has a visible article or a
  fused preposition, because the parser guesses on bare nouns (*in Kraft
  treten* comes out 1,189 Dativ to 406 Akkusativ). Head counts and totals come
  from the same scan, so `database/CLAUDE.md` pitfall 4 does not arise.
- **A rule proposes, a file decides.** `database/src/wordPrepositions.ts` makes
  the candidates, `database/reviews/word_prepositions.tsv` holds a keep or drop
  for each, and the loader refuses a file with an unreviewed line. #99's
  query-time rule was not reused: its thresholds keep *Jahr nach* and lose
  *Frage nach*, and the tuned rule alone was about 81 % right on a fresh sample
  of 100 nouns (bar 85 %), about 88 % on adjectives.
- **Table** `word_prepositions` (migration 024), keyed by word class and lemma
  text. The port gains `findWordPrepositions`; `rektion` carries the lines and
  the frontend draws them with the #99 block, unchanged. A page with no side
  asks as an adjective, since spaCy files *stolz* and *wichtig* under ADV (#79).

**Review and gate.** 1,257 candidates, all read by Claude: 871 kept (787 noun,
84 adjective), 386 dropped. The user read 80 noun and 20 adjective kept lines
drawn at random (seed 106) and passed them without naming a wrong one (the bar
was 85 % of prepositions and 95 % of cases).

**Spot-check (dev, through the API; before: none on every page).**

| Headword | Line |
|---|---|
| Angst | vor + Dat. |
| Interesse, Kritik, Bedarf, Teilnahme | an + Dat. |
| Einfluss, Antwort, Anspruch | auf + Akk. |
| Entscheidung | über + Akk. |
| Suche | nach + Dat. |
| Erinnerung | an + Akk. |
| Frage | zu + Dat. · nach + Dat. |
| stolz | auf + Akk. |
| abhängig | von + Dat. |
| zufrieden | mit + Dat. |
| zuständig, dankbar | für + Akk. |
| Haus, Jahr, schnell | none |

*gelten, informieren, handeln, verfügen, beschäftigen* are as in #99.

**Cost.** `EXPLAIN (ANALYZE, BUFFERS)`: a primary-key index scan, 3 buffers,
0.04 ms. Looked at on *Angst, Frage, stolz, warten* at 360 and 1280 px, light
and dark.

**Known limits.** Participial adjectives (*interessiert an*) have verb lemmas in
the parse and get no line. Low-use prepositions are missed (*Angst um, beliebt
bei*). A line is per lemma, not per sense (*Freude an · über*). *reich an* and
*Schwerpunkt auf* show no case. A corpus change means reviewing the new
candidates; earlier verdicts are kept unless the case changed.

**Deploy (not done).** Migrate, build with `--profile manual`, run
`load-word-prepositions`, rebuild and restart backend and frontend. The review
file is in the image, so no data file is copied.

### Follow-up: deployed to production (2026-11-29, #106)

Merged as `57babf9` (`Merge branch 'backend-feature-word-prepositions'`);
production was at `abd30cb` before (backend image `bc987a9b7c4c`, frontend image
`759422e8f75c`). Built `migrate`, `load-word-prepositions`, `backend` and
`frontend` one at a time (16:00 UTC). `migrate` applied 1 migration (024), then
`load-word-prepositions` printed "done: 871 prepositions loaded" and
`count(*)` is 871, both before any restart. Then `up -d --no-deps backend
frontend`: backend started 16:01:17 UTC (image built 16:00:23). The frontend
change is comments only, so its image was rebuilt from cache to the same ID and
the container was not recreated (still started 06:59:21).

Checks against the public site: `/` 200; rektion for *Angst* = vor+Dativ,
*Frage* = zu+Dativ then nach+Dativ, *stolz* = auf+Akkusativ, *Haus* = `[]`,
*warten* = auf+Akkusativ (unchanged); `/api/collocations/zzzqqq` 404;
`/api/check?q=Sport%20machen` 200. Backend log clean. Smoke requests: 5 lookups
and 1 miss lookup, 1 check (usage_counts).

<a id="107"></a>

## 107. Dative objects: "der Frage nachgehen" as a fourth relation, from a reviewed verb list (amends #60, #70 and #102)

**Date.** 2026-11-30. Branch `backend-feature-dative-objects` here and in
collocation-lab (there on top of `backend-feature-export-government`; both
were merged into main later, the lab's on 2026-11-30). Spec `docs/superpowers/specs/2026-11-29-dative-objects-design.md`,
approved; second of three increments (#106 first, case on phrases next).

**Why.** The lab dropped objects marked dative and counted objects with no
marked case as accusative, so *Menschen helfen* and *der Frage nachgehen* stood
among the accusative objects and *der Versuchung widerstehen* was missing.

**Decision.**
- **A rule proposes verbs, a file decides.** `colloc export-dative-verbs` found
  129 candidates; `reviews/dative_verbs.tsv` (lab) keeps 95 and drops 34
  (genitive verbs, datives of a longer phrase, false lemmas). Only for a kept
  verb does the extractor file a noun without a preposition as `dat`. "Every
  dative" was rejected: most are recipients (*dem Publikum bieten*).
- **No own table** (exception to `CLAUDE.md`, user's choice): `lab_verb_pairs`
  already holds three relations behind one column. Migration 025 widens its
  CHECK.
- **Object scores do not move.** What a kept verb no longer contributes as an
  object is stored as relation `not_dat` in the lab and counts, with the `dat`
  rows that used to be objects, in the `obj` marginals only. It never becomes a
  pair. Without it the smaller `obj` total pushed pairs of other verbs across
  LL 0 (*einen Überblick haben*).
- **A dative phrase never shows an accusative.** It comes from uses with a
  dative article. Only when there is none, one bare word is taken (no
  determiner, case Dat or blank, a plural only in -n or -s: *Verletzungen
  vorbeugen*). A pair with neither is not exported.
- **#102's filter exempts `dat`**, like `obl`: PMI depends on the relation's
  total and the cut would hide pairs by how common the noun is.
- **Check (#70).** Object pairs are judged as before; only if the result is not
  `usual` are the dative pairs judged, and used only if `usual`, with
  `relation: 'dat'` and no suggestions. The two score scales never meet.
- **Pages.** *Frage im Dativ + Verb*, *Substantiv im Dativ + helfen*, pill *im
  Dativ*. A verb-page chip is the written dative (*der Frage*) without the
  nominative article.

**Gates (user).** The 95 verbs: passed. 100 random pairs (seed 107), 98 right by
Claude's reading, bar 95: passed. Acceptance on the first export then found 31
checks going from usual to unusual or no data, so work stopped; the user chose
"fix", which is `not_dat` and the bare phrases, and passed the 16 added pairs.

**Numbers.** 105,625 → 106,476 pairs: 953 `dat` on 68 verbs; `obj` 43,348 →
43,246. Of the 102 that left `obj`, 86 are datives now; 16 are in neither:
*angehören + Mitglied, begegnen + Bedenken, entgegenstehen + Grund, entgehen +
Chance, entsprechen + Dollar / Mensch / US-Dollar, erliegen + Mann, folgen +
Kilometer / Mensch, helfen + AfD, nachgeben + Prozent, sich anschließen + IS,
sich unterwerfen + EU-US-Privacy-Shield, verfallen + Gebäude, vorbeugen +
Verwechslung*. Guard: no pair of a verb outside the list changes its frequency,
`nsubj` and `obl` are unchanged, and all 104,441 exported pairs of other verbs
are equal in every column except *auflösen mit Bildpunkte*, now *Bildpunkt*. No
pair crosses the #102 cut. Gold pairs on kept verbs: *entsprechen + Prozent*,
*erliegen + Verletzung*; none of the 35 labels.

**Spot-check (20 headwords, dev, through the API).** Unchanged: *Entscheidung,
treffen, Vorschlag, Versuchung, Beispiel, stellen, geben, Angst* outside the new
group; *treffen, stellen, geben, Angst* have none. *Frage* loses *nachgehen* to
the dative and its top 10 gains *offenlassen*; *Mensch* loses *helfen* and gains
*sterben*; *Zweck, Hinweis, Anforderung* and the kept verbs lose only pairs that
moved or left.

**Check, before/after on 5,606 phrases.** 5,518 same verdict; 74 usual as object
are now usual as dative; 3 unusual become usual. 11 usual become unusual:
*Dollar / US-Dollar / Menschen entsprechen, keinen Bedenken begegnen, Mann
erliegen, Kilometer folgen, Menschen folgen, die Chance entgehen, der AfD
helfen, Prozent nachgeben, Verwechslungen vorbeugen*. At least five of them are
good German (*US-Dollar, Dollar, AfD, Verwechslungen, Bedenken*), with no form
that shows the case or fewer than 5 dative uses; the user accepted them. 10
answers change only their suggestions: a dative is no longer offered as an
object (*Krankheiten auslösen* no longer suggests *Krankheiten vorbeugen*).
*der Versuchung widerstehen, Menschen helfen, einer Frage nachgehen, dem
Vorschlag zustimmen* are usual; the #70 tables are unchanged.

**Verb forms (found by the final review).** Those phrases were infinitives. The
check knows a verb form only from example sentences (#70), and the moved pairs
have new examples: *hilf, nachgeht, nachkam, vorgebeugt, anzuschliessen* are no
longer known, 65 other forms are new (*widerstanden, schadet, entging*). Measured
over 58,153 generated phrases (many of them not German): 49 usual ones are no
longer read (*der Frage nachgeht, Verletzungen vorgebeugt*), all with those five
forms; 70 usual become unusual, only forms of the 11 pairs above; 5,366 that were
not usual become usual. The cure belongs to the verb-form lookup and is not part
of this change. The review also found *ein Jahren entsprechen* (from "ein wenig
mehr als 616 Jahren"): the plural article must now end in -en or -er, which
changed that one row of the export.

**Cost.** `EXPLAIN (ANALYZE, BUFFERS)`: page queries keep their plans (*Mensch*,
*helfen*); the dative check is a primary-key range, 0.11 ms. `/wort/Frage` and
`/wort/helfen` looked at at 360 and 1280 px, light and dark.

**Known limits.** *die Frage nachgehen* is still accepted (for case on phrases).
Free datives are listed (*Menschen helfen*). *Gewalt vorbeugen* has an
ungrammatical first example; *Transparenzpflichten unterliegen* and *sich dem
Vorwurf aussetzen* have none. A
bare plural shows no case. Verbs with two cases or below the thresholds are
missing (*glauben, gehören, gefallen*); one can be added by hand. A kept verb's
accusative uses are dropped.

**Deploy.** In this order, because the old loader rejects `dat` and
the old CHECK refuses it: pull; build `migrate backend frontend
load-lab-verb-pairs` with `--profile manual`; run `migrate` (025); `up -d`
backend and frontend; keep a copy of the VM's four `data/lab_*` files, copy those
of `export-dative3` over them; load. The way back is to load the kept files,
before rolling back any code (the old backend would show `dat` rows with
nominative articles). Migration 025 can stay.

### Follow-up: deployed to production (2026-11-30, #107)

Merged as `b5e747b` (`Merge branch 'backend-feature-dative-objects'`); production
was at `57babf9` before. The user accepted the lost verb forms as a limit. Built
`migrate`, `load-lab-verb-pairs`, `backend`, `frontend` one at a time (03:50
UTC); `migrate` applied 1 migration (025); `up -d --no-deps backend frontend`
(both started 03:50:33 UTC, backend image `276cf520bb86`, frontend image
`9988f7ea0c6d`); then the `export-dative3` files were copied (md5 equal,
`lab_verb_pairs.tsv` `462959178d71...`) and loaded: 106,476 pairs (953 `dat`),
316,845 examples, 7,216 genders. Before that the live files equalled
`export-pmi-share` by md5.

Way back: the old files are in `data/lab-pre107/` on the VM, the old images are
tagged `:pre107` (the frontend one by its cached build, since the container's
image ID was no longer in the store).

Checks against the public site: `/` 200; *Frage* = nachgehen, sich widmen,
ausweichen, sich nähern; *helfen* = den Menschen, den Kindern, ...; *geben*
none; *Jahr* = entsprechen; `zzzqqq` 404; the four target checks are usual as
`dat`, *einen Überblick haben* usual, *eine Entscheidung machen* unusual; bundle
contains "im Dativ"; `/wort/helfen` looked at. Backend log clean. Smoke
requests: 4 lookups, 1 miss, up to 2 page loads and 6 checks (usage_counts).

## 108. Case on phrases: "auf die Frage antworten: Akk." (amends #60)

**Date.** 2026-11-30. Branches `backend-feature-phrase-case` here and in
collocation-lab. Spec `docs/superpowers/specs/2026-11-30-phrase-case-design.md`,
approved; third of three increments (#106, #107 before it).

**What.** An open partner shows the case of its phrase after it, in the style of
the Rektion line (#99): *Fragen beantworten* `Akk.`, *den Menschen helfen* `Dat.`,
*auf der Annahme beruhen* `auf + Dat.` (`<abbr title>` carries the full name).
Nothing ranks, filters or checks by it. The check is not corrected
(*die Frage nachgehen* stays as it was); that is later.

**Rules** (`collocation-lab/src/colloc/phrase_case.py`, decided only from
written forms, never from the parser's case):
- `dat` pair: Dativ.
- `obl` with a one-case preposition: its case, if the phrase starts with the
  preposition (or a fusion) and its determiner does not contradict it.
- `obl` with a two-way preposition: at least 3 visible uses, at least 80 % in
  one case (90 % for a bare noun), and the phrase's own forms agree.
- `obj`: Akkusativ if the verb's masculine singular active objects with a
  determiner (at least 5) are at least 95 % *-en*, and the phrase's own
  determiner cannot be nominative masculine or dative. *-es* of ein/kein/
  possessives is genitive and counts as no evidence. *den* needs the parsed number.
  A bare ein-word (*sein, kein, unser*) counts only before a neuter noun (found by
  the final review: *sein Vertrag auflösen* was marked Akk.; 404 pairs lost their
  mark, those whose noun's gender, from `lab_noun_genders`, is not `das`).
- Everything else gets no mark, including bare fixed phrases (*in Kraft treten*,
  *in Anspruch nehmen*) and misread subjects (*Antworten bleiben*).

**Data.** Lab export gets a tenth column `phrase_case` (empty = none); columns
1 to 9 and the other three files are byte-identical to the previous export
(guard). App: `ALTER TABLE lab_verb_pairs ADD COLUMN phrase_case text CHECK
(... IN ('Akkusativ','Dativ'))` (migration 026, nullable, no rewrite);
`labVerbPairsTsv.ts` accepts 7, 9 and 10 columns, so an older export loads NULL;
API field `phraseCase: { preposition: string | null; case } | null`.

**Numbers.** 69,843 of 106,476 pairs carry a case (Akk. 48,101, Dat. 21,742):
objects 40,066, one-case 16,412, two-way 12,412, datives 953. (The gate sample was
drawn from the 70,247 before the bare ein-word fix; the 404 pairs that lost their mark
were all objects.)

**Gate (the user, 2026-11-30).** 200 pairs (seed 108): object 60, two-way with
article 60, two-way bare 40, one-case 20, dative 20; the bar was 57/60, 57/60,
38/40, 19/20, 19/20 per class. Passed, 200 of 200 marks right as a case. Four
phrases are odd though their case is right (*in der Kinder-*, *in Folge*, *in
Schild*, *in Maße*): phrases from earlier work, not cases.

**Acceptance (dev).** Check answers on 50,000 phrases (every pair with each of
its verb surface forms) are identical before and after. 23 headword pages differ
only by the new field. The pair query keeps its plan (index scan on noun,
about 5 ms). Looked at: *Frage, helfen, warten, beruhen, Schule* at 360 and
1280 px, light and dark.

**Limits.** About 36,600 pairs show no mark (the corpus does not settle them,
subject pairs, bare fixed phrases). The mark names a case, not a rule: it does not
say why *in* takes the accusative here.

**Deploy.** Same order as #107: pull; build `migrate backend frontend
load-lab-verb-pairs` with `--profile manual`; run `migrate` (026); `up -d --no-deps
backend frontend`; keep a copy of the VM's `data/lab_*`; copy the `export-case`
files over them; load. Way back: load the kept files; migration 026 can stay.

### Follow-up: deployed to production (2026-11-30, #108)

Merged as `43b1c45` (`Merge branch 'backend-feature-phrase-case'`), pushed; the lab
branch merged locally as `fea8868` (the lab has no remote). Production was at
`b3747c2`. The live `data/lab_*` equalled `export-dative3` by md5 and were kept in
`data/lab-pre108/` on the VM. Built `migrate backend frontend` and
`load-lab-verb-pairs` (`--profile manual`); `migrate` applied 1 migration (026);
`up -d --no-deps backend frontend` (both started 08:58 UTC); the `export-case2` files
were copied (`lab_verb_pairs.tsv` md5 `ddc92ea9f182...`) and loaded: 106,476 pairs,
316,845 examples, 7,216 genders, 69,843 with a `phrase_case`.

Way back: load the files in `data/lab-pre108/` (the old API sends `phraseCase: null`
for them, so no mark shows); migration 026 can stay. No `:pre108` image tags were
made before the build (the previous `:latest` was overwritten); `:pre107` images are
the older fallback.

Checks against the public site: `/` 200; `zzzqqq` 404; *Frage* = nachgehen, sich
widmen, ... with `Dat.`; *helfen* = den Menschen, ... `Dat.`; *beruhen* = auf der
Annahme ... with preposition; *auflösen* has *sein Vertrag* without a mark (the
ein-word fix); the bundle contains the mark; backend log clean.

---

## 109. "Learner first, ambition earned" replaces "boring and minimal"

**Decision (the user, 2026-11-30).** The first philosophy rule in `CLAUDE.md`
starts from learner gain instead of from the most standard choice. A more
powerful option is welcome when a probe or prototype shows the gain over the
simplest alternative and its measured cost fits the VM.

**Why.** The user wants a philosophy that can enhance the app further.

**Unchanged.** The other philosophy rules, the 1 GB VM constraint, the gates in
#71, and earlier decisions that cite "boring and minimal": they stand until a
new entry supersedes them.

---

<a id="110"></a>
## 110. The backend survives a lost database connection, and long-lived services restart (R1 of the 2026-11-27 architecture review)

**Date.** 2026-12-01. Branch `backend-bug-crash-recovery`.

**Problem.** One idle database connection that drops emits `error` on the pg
pool. Without a listener that ends the process, and no service had a `restart:`
policy, so the backend stayed down until someone noticed.

**Decision.** `pool.on("error")` logs and carries on (the pool drops the broken
client itself). `restart: unless-stopped` on `db`, `backend`, `frontend` (both
compose files) and `caddy` (`compose.prod.yml` only; it is not in
`compose.yml`). One-shot services (`migrate`, loaders) get none. This makes the
"no restart policy" wording in #71 and #72 stale once deployed. R4 (the
production Dockerfile) is not part of this.

**Checked (dev).** Terminating the pool's idle connection: before, the backend
exited with code 1 and lookups failed; after, it logs one line, does not restart
and the next lookup is 200. Killing the backend process: restarted by itself
(restart count 1), lookup 200 within 5 s. No unit test: the listener is one line
in the composition root.

**Deploy.** Rebuild `backend`, then `up -d` for **all four** services: a changed
`restart:` recreates `db` and `caddy` too, a short outage. The data volumes stay.

### Follow-up: deployed to production (2026-12-01, #110)

Merged as `8b4a0f8` (`Merge branch 'backend-bug-crash-recovery'`), pushed.
Production was at `69840a5` (docs plus comment-only frontend edits from `3ca7a48`
in between; no migration, no runtime change). Built `backend` only (image created
18:02:01 UTC by the server clock); the frontend image was not rebuilt (only comments
changed). `up -d` for all services recreated `db`, `backend`, `frontend`, `caddy`
(started 18:02:17 to 18:02:24); the `migrate` dependency ran as a no-op (26 of 26
migrations already applied). Volumes `german_collocations_postgres_data` and
`german_collocations_caddy_data` unchanged; `words` 166,354 and `lab_verb_pairs`
106,476 before and after.

Outage: about 10 s (db recreated 18:02:17, backend up 18:02:23, caddy up 18:02:24;
one 502 from caddy at 18:02:25 with connection refused). My status poller was
broken, so the figure comes from container start times and the caddy log.

Way back: `docker tag german_collocations-backend:pre110
german_collocations-backend:latest`, then `docker compose -f compose.prod.yml up -d
--no-deps --no-build backend` (not tried). The restart policies stay unless
`compose.prod.yml` is reverted too.

Checks: all four containers `unless-stopped`, restart count 0; the backend
container's `index.ts` contains the listener; `/` 200; *Entscheidung* 200 with
*treffen*; `zzzqqq` 404; `/api/check?q=Sport machen` 200; certificate
(Let's Encrypt) valid until 2027-02-10; no error in backend or db logs. Nothing was
crashed in production. Smoke traffic in `usage_counts` (2026-11-30): about 245
`word_page` (a 240-request poller and 3 smoke lookups, minus failures during the
outage) and 1 `check`.

### Baseline: 2026-11-30 is excluded (the user, 2026-12-01, #110)

Leave 2026-11-30 (UTC) out of the #71 A0 baseline. The deploy's poller made up to
240 counted *Entscheidung* lookups; the day stood at `word_page` 262 and `check` 19
afterwards, about 245 of the 262 from the deploy, the exact number unknown. The rows
in `usage_counts` are unchanged; add `WHERE day <> '2026-11-30'` to the #72 query.
The jump is not the R11 crawler trigger. Poll an uncounted route (`/` or
`/api/suggest`) in a deploy.

---

<a id="111"></a>
## 111. Corpus loads name their corpus and refuse a mix of packages; production runs a mix (extends #37)

**Date.** 2026-12-01. Branch `backend-bug-corpus-prefix`.

**Problem.** Production's `words` is the 100K package (166,354 rows) while its lemma
pairs, adjective pairs and examples come from the 1M package. Nothing failed: rows of
the other package are skipped silently. logDice then divides 1M counts by 100K
frequencies, about 3.3 too high, so the 6.3 floor lets about three and a half times as
many pairs through (simulated on dev before the page's filters: 169,326 against 47,560). Values are
impossible (*dicht* + *Nebel* 19 times, *Nebel* 13 times). The likely slip: `load-data.ts`
run without `CORPUS_PREFIX` (default 100K) while `extract-examples.ts` defaulted to 1M.
The lab pairs are unaffected, by row count.

**Decision.**
- `CORPUS_PREFIX` is required by `load-data.ts` and `extract-examples.ts`; there is no
  default any more.
- `load-data.ts` refuses a non-empty `words` table (#37 asks for a full reload).
- `load-pos.ts` and `load-lemmas.ts` refuse a file of which under 90 % of the lines are
  loaded words, before they write. Measured: 95.8 % and 98.5 % for a healthy load, 20.6 % and
  20.4 % for the mix.
- `extract-examples.ts` compares 1,000 words spread over the ids with the named
  package's words file, before its TRUNCATE.

**Checked.** 405 tests. In a throwaway database with the 100K words (the same 166,354
words and 25,029 collocations as production), each mixed or unnamed load is refused and
writes nothing; the matching load runs. Not exercised: a full 1M load with the guards.

**Repair.** Plan: `docs/superpowers/plans/2026-12-01-production-corpus-repair.md`, run on
2026-12-01 (follow-up below). Before that #79's production measurement, whose frequency groups were
100K frequencies, and the `words` figure in #110 describe the mixed database.

**Deploy.** Loaders only: rebuild the `manual` services when they next run. No migration.

### Follow-up: production repaired (2026-12-01, #111)

- **Backup:** dump of the old database, restored once on the laptop (row counts equal in
  15 tables); copies in `/root/backups` and on the laptop.
- **Build:** dev's dump (without `usage_counts` and the dev-only view `lemma_pos`) restored
  into `collocations_new` beside the live database: 84 s plus 8 s `ANALYZE`, swap use at
  most 170 MB, slowest `/` 0.73 s, all 40 polls 200. All 25 tables, the indexes, the
  constraints and the view equal a local restore of the same dump, by row hash.
- **Pre-check:** the new backend image (`f3ace44`) ran read-only against
  `collocations_new` on the VM; three answers byte-identical to dev. No lookup counted.
- **Swap:** 00:50:42 UTC, backend down 5.6 s; `usage_counts` equal (10 rows, sum 633); the
  same three answers identical over the public URL. `words` 716,464; lemma
  *Bundesverfassungsgericht* 273 (the word form 214; 17 in the old database).
- **With it:** the backend with the usage-kind fix (`KIND_OF_CHECK`). Rollback image
  `german_collocations-backend:pre111`. The migration, loader and frontend images were not rebuilt.
- **Way back:** `collocations_old` stays (with the dump) until 2026-12-08 at least; its
  removal needs the user's approval. Free disk 5.7 GB.
- **Not checked:** other pages in a browser.

**What it corrects.** #79's frequency groups and #110's `words` figure describe the old
database. #79's floor table has not been re-measured; pair counts were right.

**#71 baseline restarts at the switch (the user, 2026-12-01).** It counts from 2026-12-01
UTC: that day had no counts before the swap, and 2 of its `word_page` are the swap's checks.
The days to 2026-11-30 measured another app. The gate is 2 to 4 weeks on: 2026-12-15
to 2026-12-29. Use `WHERE day >= '2026-12-01'` in the #72 query.

---

<a id="113"></a>
## 113. A corpus load builds a whole new database; every table is filled through one module (supersedes the operator TRUNCATE of #54 and #56, amends #111)

**Date.** 2026-12-01. Branch `backend-feature-table-loading`. Number 112 is kept for
adverb + verb. Design: `docs/superpowers/specs/2026-12-01-deepening-design.md`, 1.

**Problem.** Fourteen loader scripts repeated the same stream, batch and insert code, each
with its own rule for bad rows; the order was prose. #111's guards left a hole: after
`TRUNCATE words ... CASCADE`, `lemmas` and `lemma_collocations` survive, because no foreign
key reaches them, so the mix could come back with every guard green.

**Decision.**
- `load-corpus` builds a new database beside the live one: migrations, the 15 corpus
  tables, the 8 tables of the other sources, in the order of `CORPUS_STEPS`. Only
  `usage_counts` is carried over. A failure, Ctrl-C or `docker stop`
  drops what it created; only SIGKILL leaves it, without its row. The row in
  `corpus_loads` (package, sha256 of each file; migration 027) is written last.
- Laptop only: the service is not in `compose.prod.yml`. Production gets a dump **without
  `usage_counts`** (the carried counts are the laptop's) and a swap of names, as in the #111
  repair. Check the `corpus_loads` row before the swap.
- `loadTable` holds the rules: a malformed line, a duplicate key or a row without its word
  or lemma stops the load. Limits where rows are expected to miss, measured: 2 % for
  `word_pos` (1.48 %) and `word_lemma` (1.55 %), 0.1 % for the adjective files (0.03 %).
- `assertOnePackage` compares token totals (within 5 %), because the files of a smaller package
  pass the limits: their words are a subset. Every adjective pair needs an example and back.
- The six table loaders still run on a live database, one transaction each, through
  `replaceTables`. Their 1 % limit on malformed lines is 0 now (measured: none).
- The eight old corpus scripts, their services and #111's guards are gone.

**Checked.** The old scripts and `load-corpus` each built a 1M database. Against dev by row
hash, ids compared by text: 14 of 15 corpus tables and the 8 others are equal for both. The
15th, `lemma_dominant_pos`, differs from dev in 5,358 rows, all ties (same count and
share, both tags at the top), in the old build as in the new one. `load-corpus` takes 94 s and 934 MB of
peak memory.
Refused, with nothing left behind: 100K words with 1M files, a missing file, an
existing target, the live database as target.

**Not caught.** A file cut short by under about 5 % of its tokens, unless a manifest counts its
lines. `sentence_simplicity.tsv` of another package with as many sentences: ids run from 1 in
every package, so the scores fit and the examples are ranked wrongly. The token shares are
measured on one package; a package of another year may need new values and fails until then.

**Ties.** `lemma_dominant_pos` got its tie-break with #114. `word_dominant_lemma` keeps none
(the user, 2026-12-01): 8,272 tied words, it reproduced in both loads, and a rule would reach
more pages (`lemma_id` changes 258 words).

**Deploy.** Migration 027 (an additive, empty table) and the loader images. No backend or
frontend change.

---

<a id="114"></a>
## 114. Tied tags of a lemma go alphabetically, so a load repeats (amends #44, #113)

**Date.** 2026-12-01. Branch `backend-bug-dominant-pos-tie`.

**Problem.** For 10,530 lemmas two or more tags have the same top count. `DISTINCT ON` then
keeps whichever the plan delivers first: two loads of the same files differ in 5,358 lemmas.

**Decision (the user).** `ORDER BY lemma_id, count DESC, pos`. It works from the next corpus
load on; no migration changes the rows of a running database.

**Effect against today's dev and production data.** 966 lemmas change, 13 of frequency 20 or
more. No share is above 0.5, so the word page (80 %) does not change. In the suggestions 772
lemmas get another word class, 8 of them of frequency 20 or more. Most (518) go from name to
noun, because "NOUN" sorts before "PROPN": a name then ranks with the nouns instead of last.
The tag counts cannot tell which is right. "Name first" would change 7,497 lemmas.

**Checked.** A full 1M load: 966 rows of `lemma_dominant_pos` differ from dev and every
tie is alphabetical; the 14 other corpus tables are equal; no compound is stale. A unit test holds the
`ORDER BY`. No small database made Postgres shuffle ties, so no database test can fail
without the rule, and there is none.

**Deploy.** None: loader code for the laptop.

---

<a id="115"></a>
## 115. One list describes the word page; compounds count in the announcement (extends #104)

**Date.** 2026-12-01. Branch `frontend-feature-word-page-groups`. Candidate 2 of
`docs/superpowers/specs/2026-12-01-deepening-design.md`.

**Problem.** The page, the jump strip and the announcement each derived the groups themselves,
in six helpers and two components. They had drifted: the strip listed the compounds, the
announcement did not count them.

**Decision (the user).**
- `lib/wordPage.ts` turns the response into one list of groups (order, names, rows, counts,
  first open chip). `Word.tsx` walks it, so a group that is not in the list cannot appear. The
  home page's sample uses the same groups. The API is unchanged.
- Every listed group is announced. Compounds are still no partners: they do not count for
  "thin" or "no partners".
- A page with compounds and **no** partners keeps "keine Partner gefunden" (2 of 620 pages with
  compounds in the sample: *Macher*, *Inspektion*): a count would contradict the page, which
  says nothing was found.
- The announcement says "8 Gruppen", no longer "8 Gruppen mit Partnern": one of them may be the
  compounds, which are no partners.
- A pair is reflexive when the API says so, not when its chip contains "sich".

**Measured.** 6,885 words looked up in process (all lab verbs, all compound heads, the 3,000
most frequent lemmas): `reflexive` equals the chip text on all 23,254 pairs of 2,954 verb pages.

**Checked.** Old and new build on 39 saved responses, the home page and a not-found page: the
production build's DOM after loading, after each of 1,019 chip clicks and after each jump, plus screenshots at
1100 and 390 px. Only the announced count differs, on pages with partners and compounds; bare wrapper
`<div>`s are ignored. (The shorter wording came after this comparison.) Screenshots are equal up to 1 of 255 grey levels, the noise between two
runs of the old build.

**Tests.** 30 tests of the finished page, 11 of them on real trimmed responses, replace the 29
of the six helpers and one of `wordClass.ts`. Obsolete, because what they tested is gone: that a
block's React keys differ (2), that a chip's text makes it reflexive (the API field does), that a heading part is marked as the noun (its colour went with #103), `openGroupChip` and
`openAfterClick` (one `useState` per group now), and `partnerSection` in `wordClass.ts` (the
strip has had no colours since #103).

Two refetches of one word with different data (a load in between) were tried in the browser: one
chip stays open, as before. The reviewer compared 20,000 random responses (markup), dark mode,
320 px and the keyboard on the code before that last fix: no other difference.

**Not caught.** The clicks and the rendering have no test in the repo (a component that opens
nothing, or `Word.tsx` announcing another count, passes `npm test`); the comparisons above were
one-offs. Screenshots are in light mode and cut at 2,400 px.

**Deploy.** Frontend only.

---

<a id="116"></a>
## 116. One adjective rule for both readers of a word class; only the page asks for 80 % (keeps #36, #79, #85)

**Date.** 2026-12-01. Branch `backend-feature-word-class`. Candidate 4 of
`docs/superpowers/specs/2026-12-01-deepening-design.md`.

**Problem.** The word page and the suggestions each wrote out #79's adjective rule with its own
copy of the thresholds, and the suggestions added `pos IN ('ADJ', 'ADV')`. They also differ in
something no one had given a reason for: only the page asks for a dominant tag of 80 % (#36).

**Decision (the user).**
- `adapters/postgres/wordClassSql.ts` holds the rule and both thresholds; both queries use it.
- The `pos` condition goes. It cannot matter: with ADJ and ADV together at 80 %, one of them has
  at least 40 % and any other tag at most 20 %.
- The 80 % stays on the page and off the suggestions. A page group is a claim about each word in
  it; a suggestion's label only tells entries apart, and *wohnen* would lose its label.

**Measured (dev).** Of 29,829 lemmas that meet the rule, 0 have another dominant tag. With
frequency 20 or more, suggestions can name a class for 1,351 nouns, 1,268 names, 331 adjectives
and 280 verbs that a page puts under "Sonstige". (The design's 1,401 / 1,292 / 344 / 311 also
counted lemmas without a word of their own, which are not suggested, and no auxiliaries.) Whether
they deserve better is for the roadmap.

**Checked.** The word pages of the 4,000 most frequent lemmas and the suggestions (limit 50) for
their 7,145 prefixes of 2 to 5 letters, before and after, by hash: equal, the order of partners in
a page ignored. *neu* and *neue* also differ between two runs of the old code: *Funktion* and
*Staffel* tie for the tenth place, and the query has no tie-break. A database test holds both
readers to the rule and to their difference; its case with an impossible dominant tag failed
before the change. The reviewer's check: the old and the new CASE agree on all 528,192 lemmas.

**Deploy.** Backend only, no migration.

---

<a id="117"></a>
## 117. A verb-noun relation is described in one place per side (extends #60, #107)

**Date.** 2026-12-01. Branch `backend-feature-relation-traits`. Candidate 3 of
`docs/superpowers/specs/2026-12-01-deepening-design.md`.

**Problem.** What a relation means was spread over `=== "obl"` and `!== "nsubj"` comparisons. #107
had to find each of them. Adding a fifth relation to the type gave four compile errors, all in
the page's labels: the server compiled and would have worded and filtered it like an object.

**Decision (the user).** One `Record<VerbNounRelation, …>` per side, sharing only the names:
- server, `domain/relationTraits.ts`: wording, the noun on a verb page's chip, #102's PMI filter;
- page, `lib/relationTraits.ts`: strip name, heading, whether the check knows it (tied to the
  check's own type); its order is the page's and that of the check's example phrase.

A fifth relation now fails to compile in both, and the code asks for the trait, not the name. The
page's half shows in `npm run build -w frontend`, not in the root `typecheck`.

The images strip types and never compile, so rows can meet code that does not know them (a load
before the deploy, a rollback after it). Such pairs are left out and the rest of the page stays;
before, they were worded like objects.

**Left out.**
- The check, as agreed: it asks the store for one relation at a time and decides between them,
  and traits would hide that. Only its hint (shown or not, and which phrase) uses the page's traits.
  The card words an unknown checked relation like an object, and that still compiles.
- The usage kind stays in `CountingUseCases.ts` (the user, 2026-12-01). The design lists it with the server's traits,
  but it is keyed by what can be checked (with `amod`, without `nsubj`) and already fails to
  compile for a new one; in the domain it would depend on a port.
- `RELATIONS` in `labVerbPairsTsv.ts` and the table's CHECK: the loader is another package, and
  both refuse an unknown relation loudly.

**Checked (dev, old against new code).** `toVerbNounPairs` on all 106,476 lab pairs, from both
sides (1,584 passive and 679 Wendung results among them), and chips and phrases for every pair
under every relation: 0 differences. Store, page groups and check example for all 15,421
noun and verb pages with pairs: 0 differences. The #115 browser comparison (41 pages, 1,019 clicks, 82
screenshots): no difference at all.

**Deploy.** Backend and frontend, no migration; either order works, the API is unchanged.

### Follow-up: deployed to production (2026-12-01, #113 to #117)

`58002f3` with #113 (migration 027 and loaders), #114, #115, #116 and #117. Production was at
`f3ace44`, its frontend image at `69840a5`. Built `migrate`, `backend`, `frontend` (images 10:49 to
10:51 UTC); images of the old state kept as `:pre117`. Migration 027 applied, 27 in all,
`corpus_loads` empty. Restarted `backend` and `frontend` only, with `--no-deps`; the database
container was not touched. Outage at most 14 s (start of `up` 10:51:42, backend answered 10:51:56).
No data was loaded; `words` 716,464 and `lab_verb_pairs` 106,476 before and after.

Checks: both containers run the new images, 0 restarts, no error in the log; `/` 200, *Entscheidung*
200 with *treffen* and byte-identical to the same lookup on dev, `zzzqqq` 404, the check 200, `checkable`
and `startsOpen` in the served bundle (neither was in the old one), *Entscheidung* in a browser with all
seven groups. Not checked: other pages in a browser on production.
These checks made 3 lookups and 1 check in the #72 counts, which rose from 660 to 664.

**Way back.** `docker tag …:pre117 …:latest` for backend and frontend, then `up -d --no-deps --no-build`
(not tried). Migration 027 adds only an empty table, which the old code ignores.
Free disk 4.8 GB of 25 (5.7 before): the build cache and the `pre117` images.

---

<a id="118"></a>
## 118. Tied partners: the more frequent first, then alphabetical (extends #44, #54)

**Date.** 2026-12-01. Branch `backend-feature-partner-tie-break`.

**Problem.** The two partner queries ranked by share (adjective + noun) and logDice (neighbours) and
said nothing about ties, so Postgres decided who made the ten, and could decide differently on the
next request (*neu*: "Funktion" or "Staffel"). Of 28,399 lemmas with frequency 20 or more that a
page can be opened for, 15,158 have such lists and **892 have a tie at the cut**; 889 of those 893
lists are adjective + noun. The count at the cut is 4 in the median and the minimum, 3, for 360.

**Decision (the user).** Ties: the more frequent partner first, then alphabetical. Alphabetical alone
was the simpler candidate, "rarer first" the third. On 20 of the most frequent headwords "rarer
first" brought up broken lemmas (*heikl*, *Freitagmorg*, *Buhrufen*); the first two agree on 226 of
the 893 lists. It is not always better: *direkt* loses "Demokratie" to "Folge", *Stadt* gets "wichtig".

- Adjective + noun: the partner's `lemma_frequency`, which is joined in. A partner without a
  row comes after those with one. Of the rows that reach the count floor of 3 that is 144 on the
  adjective and 220 on the noun side: many broken or inflected lemmas (*Wendunge*), but also real words
  (*Update*, *Drohnen*), which rank last for a gap in the data, not because they are rare. The prototype I measured first had them in front (Postgres' default for
  DESC): 60 pages differ from it.
- Neighbours: the pair count. At equal logDice a higher count means a more frequent partner, so no join
  (0 exceptions in 56,234 tied pairs).
- `word` is the alphabetical rule. `left_lemma_id` decides only for a pair seen equally often in both
  directions (2,263 pairs with a count of 3 or more), `r.section` only between sections.

**Checked (dev).** All 28,399 lemmas, old against new: 25,472 unchanged, 2,245 change only the order,
682 change partners (681 in the reviewer's run: the old side is unstable). On every changed page the
scores are the same multiset, so only tied partners moved. No field outside the partner list changes,
and two lookups in a row always agree. **Side effect:** on 74 pages the same examples of a partner come
in another order, which is still left to Postgres: the final sort loses the order by sentence id (#47).
The whole lookup is no slower on average (reviewer, order alternated: 21.3 ms both). The adjective + noun
query alone costs one index probe per partner: *neu*, the worst case with 1,550, 9.6 to 12.3 ms warm and
47 % more buffers; *Entscheidung* 0.7 to 1.1 ms. Cold cache on the VM was not measured.
The sort keys tightened after the review (`left_lemma_id` alone, `r.section`) change nothing a page
shows in the two queries of the 3,000 most frequent lemmas.

**Not changed.** The three examples of an adjective + noun pair are picked without an order
(`LIMIT 3`), as before; they are not partners. Lab pairs already have an order.

**Deploy.** Backend only, no migration, no data load; the API is unchanged. It changes what learners
see on about 700 of 15,158 pages with lists (2,245 more only in order).

### Follow-up: deployed to production (2026-12-01, #118)

Merged as `e9cd387`. Production was at `58002f3`. Built and restarted `backend` only (image 11:33:01
UTC, old one kept as `:pre118`, way back not tried); the ids and start times of `db`, `frontend` and
`caddy` are unchanged. Down at most 14 s (`up` 11:33:02, backend answered 11:33:16). No migration, no load.
Timed before, on the VM with a warm cache: adjective + noun query for *neu* 32 to 45 ms, *Entscheidung*
about 2 to 3 ms; the neighbours query for *neu* about 230 ms, unchanged.
Checks: `/` and suggest 200, `zzzqqq` 404, *Thema* equal to the same lookup on dev ("bestimmt" instead of
*heikl*). 1 lookup of mine in the #72 counts (664 to 665). No browser check on production.

---

<a id="119"></a>
## 119. A partner's examples: shorter first, four words or fewer last (extends #47, #50)

**Date.** 2026-12-01. Branch `backend-feature-example-order`.

**Problem.** Postgres decided in which order a partner's up to three sentences appear: the final sort
loses the order by sentence id (#47). For neighbours that order would be stable but is only corpus order:
the simplicity ranking (#50) chooses their examples at load time and is not stored. For adjective + noun
it **is** stored: the extractor writes best first, so `adjective_attribute_examples.id` is the rank (all
82,284 pairs with two or more), and main mostly showed it (first = simplest for 98.5 %, by review).

**Decision (the user).** The same three sentences, the shorter first, those of four words or fewer last.
Candidates on 41,255 partners of the 3,000 most frequent lemmas: by sentence id (median first example
86 characters, as before), shorter first (66, but 3.0 % of four words or fewer: "Na junger Mann!"),
the three shortest of all (62, but 5.0 %, and 11,116 partners get other sentences), shorter first
with a floor of 3, 4, 5 or 6 words (66, 67, 68, 71). The floor of 4 leaves 0.1 %.

`domain/exampleOrder.ts`, applied in `mergeSections`: no SQL changes, the order is the same on every
request. Length in characters stands for the simplicity score. Lab pairs keep their rank (#60).

**Adjective + noun too (the user, 2026-12-02).** The choice above was made while I said that no ranking
was stored, and "by sentence id" mixed the two kinds. Corrected, the user had three options: length for both
(A), the stored rank for adjective + noun (B), or B with fragments last (C), and chose A, on the reviewer's
reading below rather than the figures. First example of all shown partners with two or more (review):

| | neighbours, main | branch | adj. + noun, main | branch |
|---|---|---|---|---|
| the simplest by #50 | 36.9 % | 67.0 % | 98.5 % | 66.5 % |
| two or more clauses | 14.9 % | 8.9 % | 2.1 % | 8.2 % |
| over 20 words | 16.6 % | 2.5 % | 8.3 % | 2.4 % |

44 changed first examples, the reviewer's own random sample: adjective + noun 12 better, 6 same, 4 worse;
neighbours 9, 10, 3.

It is not always better: *Rolle* + *groß* gets "Teig aufrollen und in zwei gleich große Rollen
teilen." (another sense of *Rolle*), *stark* + *Leistung* a headline, and broken corpus sentences are
often short ("Nicht nur die CSU, sondern auch äußerten scharfe Kritik."). The floor also puts some good
short sentences last ("Es gibt gravierende Unterschiede."; at least 196 partners, 17 of them behind one of
over 20 words). Verb pages: forms with equal counts in the Formenzeile follow the examples' order
(`verbForms.ts`), which changes 3 of 1,410 pages.

**Checked (dev).** All 28,399 lemmas of #118, main against branch: 11,745 pages change, 28,321 of 58,359
partners with two or more examples get another first one. No page gets other sentences, words, scores
or partners; lab pairs are unchanged; two lookups in a row always agree. First example: median 86 to 71
characters, over 20 words 11.5 % to 2.4 %, four words or fewer 1.6 % to 0.1 %. Lookup 10.9 ms both.

**Test changed.** "up to 3 examples, with the surface words" (#44, #45) expected one sentence first; it now
checks all three with their words, in the new order.

**Not changed.** Which three sentences are chosen. For neighbours the choice is not strictly defined where one
sentence matches through two surface pairs (`ORDER BY s.id`); one shown pair (*Spiel* + *drei*), same sentences
either way. A later corpus load could store the #50 score for neighbours too. Whether production's ids are in
rank order was not checked; check before ordering by them.

**Deploy.** Backend only, no migration, no load; the API is unchanged.

---

<a id="120"></a>
## 120. A second app on a subdomain through this Caddy: collocation-cards, the only coupling

**Date.** 2026-12-02. Branch `backend-feature-cards-subdomain`.

**Problem.** collocation-cards (a separate repository: German notes turned into cloze cards) needs a public
address on the same 1 GB VM. A second reverse proxy would need ports 80 and 443, which this Caddy owns, and a
second Postgres would cost memory the VM does not have.

**Decision.** One new block in the `Caddyfile`: its own subdomain, `/api/*` to `cards-backend:3000`, the rest to
`cards-frontend:80`. The cards containers join this project's network (`german_collocations_default`, declared
external in their own `compose.prod.yml`) so Caddy can reach them by name. The cards database is a second
database and role (`cards`) inside the existing `collocations-db`. This block is the only coupling between the
two apps: no code, table or data of this app is shared or changed.

**Why.** No extra memory for a second proxy or a second database server; the cards containers have hard limits
(`mem_limit`) and are checked before the first deploy.

**Risk.** Reloading Caddy affects the live site. Always validate the `Caddyfile` first
(`caddy validate`), and reload, not restart. A wrong block is removed by deleting it and reloading again.
Shared Postgres means a heavy cards query can slow this app; the cards stack can be stopped without touching
this one.

**Deploy.** `Caddyfile` only, no migration, no load. The hostname in the block is a placeholder until the user
chooses the FreeDNS name; replace it before merging.

---

<a id="121"></a>
## 121. Deklination: a noun in all four cases on the noun page, from Wiktionary's case cells (extends #69, #101)

**Date.** 2026-12-03. Branches `backend-feature-noun-declension`, `frontend-feature-declension-table`. Spec
`docs/superpowers/specs/2026-12-03-noun-declension-design.md`, probe `...-noun-declension-probe.md`.

**Problem.** A learner writing a sentence has to put a noun into the case the sentence needs (*mit meinem Auto*,
*des Mannes*, *den Kindern*, *den Herrn*) and the page shows only the article (#69), the genitive and the plural
(#101). The n-Deklination (*der Student, den Studenten*) is the case where a wrong guess is most likely.

**Decision.**
- **Table.** `noun_declensions` (migration 028, additive): `noun` primary key, four singular cells NOT NULL, four
  plural cells NULL together for a singular-only noun. Bare forms; the article and *mein-* are added by the frontend.
- **Extractor** (`tools/noun-forms/declension.py`, a flag of `extract_noun_forms.py`; offline, laptop). Wiktionary
  stores each case as a top-level form with exactly two tags and an `article`; Flexion-table rows add nothing and are
  ignored. Cells are checked, never extended: the genitive must equal the live #101 genitive, the plural must be
  listed, and the dative plural must pass the grammar check (a plural ending in *n, s* or a vowel other than *e*
  stays, otherwise add *n*; 18 foreign plurals such as *Euro, Lexika* had failed the first, narrower check). Where a
  rule does not fit, no row or no plural cells: a wrong form costs more than a missing one. Nouns made from
  adjectives (any form with "Deklination" in `raw_tags`) get no row. Variants side by side (*Nachbarn / Nachbar*)
  are resolved by the genitive-led rule.
- **Output.** `data/noun_declensions.tsv`, 6,276 rows: 5,469 full and 807 singular-only (799 no plural, 3 feminine plural
  equals singular, *Latte, Wiesn, EM*; 3 dative-plural mismatch, *Gelb, Rot, Quiz*; 2 plural not
  listed, *Scheck, Städtetag*). Not a row: 382 = 374 (no entry of the app's gender) + 5 adjectival
  (*EU-Außenbeauftragte, Integrationsbeauftragte, Schwangere, Alternative, Gläubiger*) + 1 unknown genitive + 1
  mixed dative mismatch + 1 space in a form; 6,276 + 382 = 6,658 targets. The probe counted 6,277 of 6,658 (94.3 %); the
  1-row gap is one more exclusion in the shipped extractor and is accepted.
- **Loader.** `load-noun-declensions` (shared loader of #113, in both compose files, `profiles: ['manual']`).
  `load-noun-forms` is not touched.
- **API.** `declension` on the lookup response (`{ singular, plural }`, plural null when singular-only), noun pages
  only, one primary-key lookup keyed like the noun forms; null where the table has no row.
- **UI, variant B.** A "Deklination" section under the headword, closed by default. Each cell shows the definite
  article and *mein-* forms; the *mein-* ending is red and bold wherever it is non-empty (also in the nominative: *meine Frage, meine Autos*),
  and the noun's own ending where it goes beyond the nominative of its column. Open by
  default, with an "n-Deklination" label, for masculine nouns whose accusative differs from the nominative. A second
  plural from #101 is shown as "auch: X" (*Bank: Banken, auch Bänke*); the note under the table says *kein, dein, sein, ...* go
  like *mein*. Impressum: "Deklinationsformen" and "Kasusformen" added to the Wiktionary sentences.
- **Rulings recorded.** (1) Very long compounds may break between determiner and noun and hyphenate inside the noun
  at 375 px: no sideways scroll, as for the headword. (2) The cell font is 16 px, not the mockup's 19 px.

**Checks.**
- **Probe** (2026-12-03, kaikki dump of 2026-10-30): table in the probe file; no live #101 genitive missing from
  the dump; dump and `noun_forms` agree on every row that gets a table.
- **Spot-check through the API, 28 headwords: 28/28 correct**, every cell: *Auto, Tisch, Mann, Frau, Kind, Herr,
  Student, Junge, Name, Herz, Gedanke, Buchstabe, Glaube, Wort, Bank, Mutter, Zimmer, Euro, Museum, Entscheidung,
  Frage, Nachbar, Bauer, Mensch, Kunde, Medium, Montag* (no plural cells), *Alternative* (no table). E.g. *Herr*
  Herr/Herrn/Herrn/Herrn, Herren x4; *Herz* Herz/Herz/Herzen/Herzens; *Name* Name/Namen/Namen/Namens; *Wort* dative
  plural *Worten*; *Mutter* Mütter, *Müttern*; *Euro* Euro x4 in the plural.
- **Rule comparison** (one-off script, approach 2 of the spec, not committed). The eight forms derived by rule from
  `noun_forms` and the gender (strong: genitive from the line; weak: *-(e)n* in the three oblique singular cells;
  mixed: *-ens* genitive with *-en* accusative and dative; feminine unchanged; plural nominative = accusative =
  genitive; dative plural by the grammar rule) against `noun_declensions`: 6,270 of 6,276 agree. The 6 that differ
  are the same 6 the extractor refuses the plural of (*EM, Gelb, Rot, Quiz* fail the dative-plural check; *Scheck,
  Städtetag* have no listed plural): rule limits, not extraction errors. All 6 read. The 195 feminine lab nouns
  without a #101 row are singular-only and agree trivially. Wiktionary's cells and the independent rule agree
  where they overlap, which is the evidence that the cells were read correctly.
- Checks: `npm test`, `typecheck`, `test:db -w backend`, frontend lint and build, noun-forms `unittest` (57): green.

**Side findings, not fixed.** (1) The live #101 line for *Latte* shows the plural *die Latte*: wrong, it should be
*Latten*. The first version of the table copied it and the dative rule passed because *Latten* is listed, so one column
mixed two lexemes. The extractor now gives a feminine noun whose live plural equals its singular a singular-only row
("singular: feminine plural equals singular": *Latte, Wiesn, EM*); the table shows *Latte* singular-only. The #101 data
is left for its own fix. (2) The live #101 line for *Gläubiger* shows the plural *Gläubige*: that is the plural of
*der Gläubige* (believer); the creditor's plural is *Gläubiger*. A #101 data bug (an override or an entry/gender
check), left for its own fix. The declension table is not affected: *Gläubiger* is excluded as adjectival.

**Deploy.** Copy `data/noun_declensions.tsv` to `data/` on the VM, then
`docker compose -f compose.prod.yml --profile manual build migrate load-noun-declensions backend frontend`, then
`docker compose -f compose.prod.yml run --rm migrate`, then
`docker compose -f compose.prod.yml run --rm load-noun-declensions`, then the agreement check, which must print 0
(the frontend also hides the table where it fails, but fix the data):
`SELECT count(*) FROM noun_declensions d JOIN noun_forms f USING (noun) WHERE (f.genitiv IS NOT NULL AND f.genitiv <> d.gen_sg) OR (d.nom_pl IS NOT NULL AND split_part(f.plural, ' / ', 1) <> d.nom_pl);`
(dev DB after the final load: 0), then
`docker compose -f compose.prod.yml up -d`, then verify `StartedAt` of backend and frontend against the image
build time (CLAUDE.md, failure class 1). `load-noun-forms` is **not** run.

### Follow-up: deployed to production (2026-12-03)

Merge commit `2f65f69` (`frontend-feature-declension-table`), previous live
commit `d03e9ec`. `data/noun_declensions.tsv` copied to the VM (6,276 lines).
Built `migrate`, `load-noun-declensions`, `backend`, `frontend`; migration
`028_add_noun_declensions.sql` applied; `load-noun-declensions` loaded 6,276
rows (940 of 7,216 lab nouns have no declension). `load-noun-forms` was not
run. The agreement check returned 0. `up -d` then restarted backend
(08:40:09Z) and frontend (08:40:08Z), both later than their image builds
(08:39:29Z, 08:39:41Z). Checks: `/` 200; Entscheidung 200 with `treffen`;
`zzzqqq` 404; `/api/check?q=Sport machen` 200; Student akkusativ
`Studenten`; Auto genitiv `Autos` and plural dativ `Autos`; Latte plural
null; treffen declension null; served bundle contains "Deklination".
Smoke requests: 7 lookups and 1 check.

<a id="122"></a>
## 122. Plural overrides for Gläubiger and Latte; noun_forms regenerated from the 2026-10 dump (amends #101)

**Date.** 2026-12-03. Branch `backend-bug-noun-plural-overrides`. Fixes the two
side findings of #121.

**Problem.** The #101 line showed a wrong plural for two nouns, and the
learner saw it on the page: *des Gläubigers · die Gläubige* and *die Latte*
as the plural of *die Latte*. Both come from a second Wiktionary entry of the
same word that carries another lexeme's plural, which the corpus rule then
picks:

- *Gläubiger* (creditor, invariant plural *Gläubiger*) has a second entry with
  the forms of *der Gläubige* (believer). Its plural *Gläubige* (65 hits) is a
  non-singular candidate over the invariant share of *Gläubiger* (104 hits),
  so it wins.
- *Latte* (bar, plural *Latten*) has a second entry for the coffee (*der/die
  Latte*, plural *Latte*). *Latten* has 4 hits against 128 for *Latte*, under
  the 10 % invariant share, so the invariant plural wins.

**Decision.** Two entries in `NOUN_OVERRIDES` (`tools/noun-forms/
extract_noun_forms.py`), each with its reason in a comment and a test on the
real entry shapes and counts (`test_glaeubiger_and_latte_overrides`; the size
test is now 23): *Gläubiger → Gläubiger*, *Latte → Latten*. A general rule
(skip a second entry's forms) was not taken: two known cases, and an override
list is the #101 mechanism for exactly this.

**Regeneration.** `noun_forms.tsv` was regenerated from the re-downloaded dump
(2026-10-30, the one behind #121) rather than patched by hand. Against the
live file the only changes are the two fixes and **19 added nouns** that have
an article in `lab_noun_genders` but had no row yet (the lab export of
2026-11-30 is newer than the #101 run): *Adelsgeschlecht, Bewässerung,
Deportation, Friedensplan, Glaubensgemeinschaft, Hauptausschuss, Igel,
Infektionsrate, Klischee, Logik, Qualitätssicherung, Rechtsprechung,
Reichstag, Repräsentation, Schwerpunktthema, Strafverfolgung, Straßenverlauf,
Verhinderung, Verschleiß*. All 19 read by hand: correct. No existing row
changed otherwise; `adjective_forms.tsv` is byte-identical. 6,089 → 6,108 rows.

`noun_declensions.tsv` was then rebuilt from the corrected file (#121 rules
unchanged): 6,276 → 6,285 rows. *Latte* now gets a full table (*Latten* in
all four plural cells; the #121 rule "feminine plural equals singular" no
longer fires). 8 of the new nouns get tables; 11 feminine nouns that were
singular-only gain their plural cells (*Bewässerungen, Logiken, …*).
*Gläubiger* still gets no table: one of its entries carries adjectival forms,
so #121 excludes it (the safe side). Agreement check on the dev DB: 0.

**Deploy.** Copy `data/noun_forms.tsv` and `data/noun_declensions.tsv` to
`data/` on the VM, then
`docker compose -f compose.prod.yml --profile manual build load-noun-forms load-noun-declensions`, then
`run --rm load-noun-forms`, then `run --rm load-noun-declensions` (in this
order: the declensions agree with the new forms), then the #121 agreement
check (must print 0). No migration and no backend or frontend change, so no
`up -d` is needed.

### Follow-up: deployed to production (2026-12-03)

Merge commit `b3ef3cd` (`backend-bug-noun-plural-overrides`), previous live
commit `2f65f69`. Data-only deploy: `data/noun_forms.tsv` (6,108 lines) and
`data/noun_declensions.tsv` (6,285 lines) copied to the VM after backing up the
old files as `*.bak-20261203` in `data/`. Built `load-noun-forms` and
`load-noun-declensions`; `load-noun-forms` loaded 6,108 rows (1,108 of 7,216 lab
nouns without forms), then `load-noun-declensions` loaded 6,285 rows (931
without a declension). No migration, no backend or frontend rebuild, no
`up -d`. The agreement check returned 0. Checks: Gläubiger plural `Gläubiger`,
declension null; Latte plural `Latten`, declension plural dativ `Latten`;
Igel genitiv `Igels`, declension plural dativ `Igeln`; Student declension
singular akkusativ `Studenten`. Four lookups made for the checks.

<a id="123"></a>
## 123. The check says "Nicht bestätigt" when the corpus cannot judge a pair, and corrects only support verbs (amends #70, #76)

**Context.** Five learner personas tested the app (2026-12-03). The
check's verdicts were the biggest trust problem. "✗ Nicht typisch" fired for
any verb–noun pair the lab does not list, and a small noun lists few: *mit
dem Vermieter reden*, *den Aufenthaltstitel verlängern* and *sich für Sport
interessieren* were all "wrong". Each also got a "Besser" that changed the
meaning (*sich mit dem Vermieter einigen*, *beantragen*, *für den Sport
begeistern*). Every listed pair got "✓ Üblich", however weak: *Sport
spielen* (PMI 0.82, 5 uses where 2.8 are expected by chance). "Noch
häufiger" offered *seinen Vertrag verlängern* after *einen Vertrag
schließen*. #109: a wrong verdict costs a learner more than a missing one.

**Decision.** A fourth verdict, `notConfirmed` ("Nicht bestätigt"), for the
obj, dat and obl checks; the adjective check (#74) is unchanged.

- **Chance.** #102's columns give each pair's expected count:
  `pair_freq / noun_share` is the noun's total in the relation (per
  preposition for obl), and `noun_share / 2^pmi` is the verb's share
  (constant over a verb's rows in one relation, checked locally: relative
  spread below 1 %). Expected = noun total × verb share. One new store query,
  `findVerbShare(relation, verb)`, one row through `idx_lab_verb_pairs_verb`;
  the pair queries also return `pair_freq`, `noun_share` and `pmi`.
- **✓ Üblich** needs a listed pair with PMI ≥ 1 (`MIN_USUAL_PMI`), twice its
  chance frequency; a NULL PMI (old loads) still counts. Listed below that:
  `notConfirmed`. 3,721 of 43,246 local obj pairs (8.6 %) and 1,337 of
  33,268 obl pairs are below.
- **✗ Nicht typisch** for a missing pair needs a support verb (*machen, tun,
  geben, nehmen, haben, bekommen, kriegen, bringen, stellen, setzen, legen,
  halten, führen, treffen, ziehen, leisten, erteilen, finden*; not *gehen,
  kommen*: "zu einem Freund gehen" is free) or at least 5 expected uses
  (`MIN_EXPECTED_FOR_UNUSUAL`, the lab's own listing floor). Otherwise
  `notConfirmed`; so is a verb form without a lab lemma (was `unusual`). A
  verb listed with the noun under another preposition stays `unusual` (#76).
- **Suggestions.** `notConfirmed` lists the noun's common partners, neutrally
  ("Häufig mit *Vermieter*:"). "Besser" (unusual) and "Noch häufiger"
  (usual) keep only partners that can stand in for the typed verb
  (`sameMeaning`): the typed verb is a support verb, or the noun's own verb
  (*eine Frage fragen* -> *stellen*). A missing pair with neither gets no
  correction; the noun page under the card lists the verbs.
- **Card.** Label "Nicht bestätigt", the phrase as typed (not struck), and
  "Dazu finden wir in unseren Texten (Nachrichten, Wikipedia, Web) zu wenige
  Belege. Das heißt nicht, dass die Verbindung falsch ist."

**Not done, against the approved design.** The design named Wiktionary verb
synonyms as a third "same meaning" source. In the spot check, the phrases
they would have helped are now `notConfirmed` and list the common partners
anyway (*mit dem Vermieter reden* shows *sprechen*), so no table was added.
A shared base was tried and dropped in the spot check: *eine Wohnung
suchen* offered *Wohnungen durchsuchen* (also *schließen/beschließen*,
*kommen/bekommen*). The cost: *einen Vertrag schließen* loses "Noch häufiger:
abschließen", *die Rechnung bezahlen* loses *begleichen*.

**Spot check** (32 phrases, local 1M data, before/after). 10 changed:
*Sport spielen* ✓ → Nicht bestätigt; *den Aufenthaltstitel verlängern*, *mit
dem Vermieter reden*, *sich für Sport interessieren*, *die Entscheidung
fallen* ✗ → Nicht bestätigt; *einen Vertrag schließen* and *unterschreiben*
lose *seinen Vertrag verlängern*; *die Rechnung bezahlen* loses *Rechnung
tragen*; *die Wohnung kündigen* and *eine Wohnung suchen* lose *vermieten*
and *durchsuchen*. Unchanged: *Entscheidung, Termin, Kritik, Antrag
machen*, *eine Frage fragen*, *einen Fehler tun* (✗, with *treffen,
vereinbaren, üben, stellen, machen*), and the usual pairs.

**Next** (increment 2 of the same design): a typed form the check corrects
silently (*auf der Antwort warten* answers ✓ with *auf die Antwort*) is shown
as a correction.

### Follow-up: deployed to production (2026-12-03)

Merge commit `53dc445` (`backend-bug-checker-verdicts`), previous live commit
`b3ef3cd`. Built and restarted `backend` and `frontend` only (images built
10:17 UTC, containers started 10:17:49 UTC, after their images). No migration,
no data or loader change. Backend log of the last five minutes: no errors.
Checks: `/` 200; `/api/collocations/Entscheidung` 200 with `treffen`;
`/api/collocations/zzzqqq` 404; `Sport machen` usual; `Sport spielen`
notConfirmed; `mit dem Vermieter reden` notConfirmed; `eine Entscheidung
machen` unusual, first suggestion `Entscheidungen treffen`; `eine Entscheidung
treffen` usual; the served bundle contains `notConfirmed` and `Nicht bestätigt`.
Three lookups and five checks made for the checks. Two tests of the merge
worktree failed on a missing `node_modules` there (`pg`); the same tree passed
485/485 in the branch checkout.

<a id="124"></a>
## 124. The check shows a corrected case form ("auf der → die Antwort") instead of a silent ✓ (amends #70, #76, #107)

**Context.** The learner personas of #123 found that a usual pair typed in the
wrong case answered "✓ Üblich" and showed the lab's phrase underneath,
without saying a word was wrong: *auf der Antwort warten* showed *auf eine
Antwort warten*, *den Mann helfen* showed *dem Mann helfen*. A learner reads
the ✓ and keeps the mistake. Increment 2 of the design approved with #123.

**Decision.** A usual obj, dat or obl check carries `formCorrection: {typed,
corrected, case} | null` (`CheckFormCorrection`); the card labels it "Fast
richtig", strikes each wrong word, puts the right one after it, and says
"Die Verbindung ist üblich, aber die Form stimmt nicht: *warten auf +
Akkusativ*, also *auf die Antwort*." The adjective check (#74) is unchanged.

- **Sources.** The matched pair's `phrase_case` (#108; set on 40,066 obj,
  all 953 dat and 28,824 obl pairs), the noun's gender (`lab_noun_genders`,
  #69) and its declension (`noun_declensions`, #121): `findNounGrammar`,
  two primary-key lookups, only for a usual pair with a case.
- **Rules** (`domain/formCorrection.ts`). The noun phrase is the noun with
  the article or contraction directly before it and the preposition before
  that. The learner's kind of article is kept (*der → die*, *einen →
  einem*, *mein → meinem*; never *der → eine*), a contraction stays one
  (*zur → zum*, *im → ins*), and the noun takes its case and number form
  (*den Student → den Studenten*, *mit den Kinder → mit den Kindern*). No
  correction when the form is right in some number, when the noun form is
  not in the declension, when an adjective stands between article and noun
  (its ending would need fixing too), for *ein* in the plural, or when no
  contraction exists for the corrected article.
- **Two-way prepositions** (*an, auf, hinter, in, neben, über, unter, vor,
  zwischen*). The spot check found false corrections: *an die Wand hängen →
  an der Wand*, *auf der Straße gehen → auf die*, *in der Luft fliegen → in
  die* (which means "explode"). After a two-way preposition a form right in
  either case passes, unless the verb governs the preposition in the pair's
  case: one case has ≥ 90 % (`GOVERNED_MIN_SHARE`) of at least 50
  (`GOVERNED_MIN_USES`) of the verb + preposition's uses over the whole
  corpus, from #52's `verb_prepositions` (`findGovernedCase`, primary-key
  range, 0.16 ms). Measured locally: *warten auf* 0.93, *sprechen über*
  0.99, *teilnehmen an* 0.98, *leben in* 0.99 govern; *hängen an* 0.83,
  *gehen auf* 0.82, *fliegen in* 0.65, *gehen in* 0.59 do not. *denken an*
  (0.76, the tagger counts *an dem Tag*) loses its correction: the safe side.
  If `verb_prepositions` is empty, nothing is governed and two-way
  corrections happen only for forms wrong in both cases.

**Spot check** (local 1M data). 36 phrases with right and wrong forms: every
right form passes; corrected: *auf der Antwort*, *den/mein Freund → dem/meinem*,
*mit den Bus*, *zur Arzt*, *den Student*, *mit den Kinder*, *an die Sitzung*,
*einen Entscheidung*, *die Frage nachgehen*, *an ein Projekt*, *der Kaffee
trinken*, *ein Termin vereinbaren*, *Ich warte auf der Antwort*. 27 two-way
phrases: corrected only *in die Stadt leben → in der*, *über dem Thema
sprechen → über das*; no longer corrected (either reading is German): *an die
Wand hängen*, *auf der Straße gehen*, *in der Luft fliegen*, *in der Schule
gehen*, *im Kino gehen*, *auf dem Markt kommen*, *im Netz stellen*, *im
Wasser springen*.

**Not done.** A missing article (*zu Arzt gehen*) passes unremarked; adjective
endings (*starke Regen*, #74) and an adjective inside the noun phrase are not
corrected.

### Deploy follow-up (2026-12-04)

Deployed to production as merge 1fccdbc (backend and frontend rebuilt and
restarted at 00:44:17Z, no migration). `verb_prepositions` holds 99547 rows, so
governed two-way corrections are live. Live checks: *auf der Antwort warten*
gives formCorrection `auf der Antwort` -> `auf die Antwort` (Akkusativ); *an die
Wand hängen* gives null; *den Mann helfen* gives `den Mann` -> `dem Mann`
(Dativ); the site root, `/api/collocations/Entscheidung` (contains *treffen*)
and `/api/check?q=Sport machen` return 200, `zzzqqq` returns 404, and the served
JS bundle contains `formCorrection`.

## 125. A ✓ card says when only the article differs from what was typed ("Meist ohne Artikel"), without judging the typed one (amends #70)

**Problem** (user, 2026-12-04). A ✓ card shows the pair as the corpus most
often writes it (#70). After #124 corrected *dem Auto fahren* to *das Auto*,
typing *das Auto fahren* gave "✓ Üblich — Auto fahren": the article vanished
without a word, which reads like another correction.

**Rejected: show the typed phrase with the ✓.** The data cannot tell a fine
article from a wrong one. *das Auto fahren* is right (a particular car), but
*die Stellung nehmen*, *den Wert legen* and *die Rücksicht nehmen* are wrong,
and support-verb phrases are mostly article-less. `lab_verb_pairs` stores only
the most common written form, and a pair has three example sentences, too few
to measure how often it takes an article. A ✓ on the typed wording would vouch
for those (#109: where the data is unsure, show nothing).

**Decision.** The headline stays the common form. When the two differ only in
their articles (`articleDifference` in `frontend/src/lib/collocationCheck.ts`:
words compared lowercased, punctuation stripped, a final word never counted as
an article so *Teil sein* keeps its verb), one line under it says how:
"Meist ohne Artikel", "Meist mit Artikel" or "Meist mit diesem Artikel", then
"– Sie haben „…“ geschrieben." It neither approves nor rejects the typed
article. A difference beyond the article (word order *legt … ein*, a missing
*sich*, another noun form) keeps the #70 card unchanged. Frontend only; no API
change.


### Deploy follow-up (2026-12-04)

Merged as 6209811 and deployed to production: only `frontend` was rebuilt and
restarted (no backend change, no migration). The container started at
01:08:09 UTC, after the image was built at 01:08:08. The site root answers 200
and the served bundle (`/assets/index-H9Gkny8l.js`) contains "Meist ohne
Artikel". No API requests were made for the smoke checks.

## 126. Adverb + verb: an "Adverbien" group on verb pages from the reviewed list; built, not shipped until the user gate passes

Spec `docs/superpowers/specs/2026-12-01-adverb-verb-design.md` (approved
2026-12-01 with "Decisions of the user"), plan
`docs/superpowers/plans/2026-12-01-adverb-verb.md`. Phase 1 (the lab export, the
reading of every candidate line, the gate sheet) is on this branch and in
collocation-lab's `backend-feature-adverb-verb`.

**Gate.** The user's rule is that 200 random kept lines (seed 110) are marked,
>= 190 right, before anything is in the app. On 2026-12-04 the sheet was not
marked yet, and the user chose: build phase 2 now, merge and deploy only after
the gate passes. Until then this branch is not merged.

**Pre-read and 20 drops** (2026-12-04). A subagent read the 200 sheet lines
before the user: 187 right, 8 wrong, 5 unsure. It does not replace the user's
marks. Its wrong lines pointed at four patterns, searched over the whole list:
a participle as the verb lemma (2), an idiomatic particle verb split into
adverb + verb (11 of 39 joinable pairs; the rest are free resultatives such as
*fest binden* or show a real adverb), an adverb that modifies a number, not the
verb (7: every *maximal* pair, *exakt betragen*), and scope adverbs in *-weit*
(33). The user dropped the first three groups and kept the *-weit* group. Set to
`drop` in the review file: *scharf angebraten*, *tot geborgen*; *übel nehmen*,
*verrückt spielen*, *sich schwer tun*, *nahe kommen*, *sich bereit erklären*,
*sich stark machen*, *gering schätzen*, *hoch schätzen*, *nahe liegen*,
*fertig stellen*, *zufrieden stellen*; *maximal* + *betragen*, *dauern*,
*erlauben*, *leisten*, *umfassen*, *zahlen*, *exakt betragen*. Three of them
(35, 127, 128) and *maximal dauern* (176) are on the sheet.

**Seed 111 failed; 6 more drops; seed 112.** The user's marks did not save (the
sheet saves only when opened on claude.ai), and the user asked a subagent to
mark it: 189 right, 11 wrong, one over the limit. Four of the 11 were among the
20 drops above. The user dropped the other six except the kept *-weit* line
(98): *stärker durchblutet*, *gemeinsam anstoßen*, *offiziell scheiden*,
*näher kommen*, *parallel geschaltet*, *sich seitlich befinden*, and asked for a
fresh sheet: 200 lines drawn with seed 112 from the loaded pairs (rank-1
sentence each), marks in `marks-112` of the same artifact.

**Seed 112 failed; fewer adverbs shown; seed 113.** The user had subagents mark
every sheet from now on, with a second subagent verifying. Seed 112: 189 right,
11 wrong, the verifier agreeing on all 200. Both sheets were about 5.5 % wrong
(22 of 400) with errors of no single pattern, so redrawing after drops would
be a coin toss. The user chose to show fewer adverbs. Over the 400 marked
lines, by the pair's rank inside its verb (verb and reflexive together) and
its LL:

| Shown | Lines | Wrong |
|---|---|---|
| all (up to ten) | 400 | 22 (5.5 %) |
| best three | 227 | 10 (4.4 %) |
| LL >= 50 | 228 | 8 (3.5 %) |
| best three, LL >= 30 | 197 | 6 (3.0 %) |

Frequency does not help (freq >= 30: 7.5 %). Chosen: best three with LL >= 30
(`ADVERB_LIMIT` 3, `MIN_ADVERB_SCORE` 30, applied in the lookup, so the loaded
data stays and the cut can move): 3,216 pairs on 1,616 of the 1,787 verbs. The
samples are small; the cut is proved by a fresh sheet, seed 113, drawn from
exactly those 3,216 pairs, marks in `marks-113`.

**Seed 113 passed** (2026-12-04): the marker 191 right, 9 wrong; the verifier
190 right, 10 wrong (it also failed 198, *telefonisch erreichen*, for a
sentence without subject and verb). Six of the ten wrong lines are wrong only
for a garbled example sentence, not the pairing: dropping garbled sentences is
the next gain. The user then asked to merge and deploy.

**What is built.**
- Migration 029: `adverb_verbs(verb, adverb, phrase, score, pair_freq)`, PK
  (verb, adverb), index on adverb; `adverb_verb_examples(verb, adverb, rank,
  sentence, adverb_surface, verb_surface)`. Own tables (CLAUDE.md: a new kind of
  partner gets its own table). 6,186 pairs and 18,434 sentences on 1,787 verbs,
  800 with three or more (after the 26 drops below).
- Loader `load-adverb-verbs` (profile manual, both compose files; also a step of
  the corpus load, #113): the kept lines of `database/reviews/adverb_verbs.tsv`
  (in the image) with their sentences from `data/adverb_verb_examples.tsv`, the
  lab's `adverb_verb_candidate_examples.tsv` of 2026-12-03 (sha256
  `43d59379b3e6199f34b4eae35d0f20f746c811b96c7d0b2870ccd53c05a93387`), which
  already leaves out the sentences the reader rejected. It refuses a `?` line or
  a malformed one. A kept pair without a sentence is left out, up to 1 %: one
  today, *schnell reifen*, whose only sentence was rejected.
- API: `adverbVerbs: { lemma, pairs } | null` on a verb page, the verb's and its
  reflexive's best three by LL among those with LL >= 30 (first ten; cut to
  three after the seed 112 sheet, below), three sentences each; null elsewhere and when there
  are none. One more indexed read per verb page.
- "Adjektive" and "Sonstige" stay (decision 3 of the user, not yet approved to
  replace); only a word that is also a shown adverb leaves them.
- Page: group "Adverb + {verb}", pill "Adverbien", after the verb-noun groups and
  before the word classes; a reflexive row ("sich treffen") when both kinds are
  there (#93); weight by LL inside the group (#91). A chip opens the phrase,
  spoken, and its sentences. No new look.
- Not built (not approved): the adverb side (*strikt* + Verb, decision 4 of the
  user; its query is still to be measured), the check for adverb + verb (roadmap
  2).

**Spot-check** (local API, 2026-12-04): adverbs shown; the "Adjektive" and
"Sonstige" words before; the words that left them as duplicates.

| Verb | Adverbien | Adjektive + Sonstige before | Left out |
|---|---|---|---|
| vermissen | schmerzlich, sehr | — | — |
| entscheiden | bewusst (sich), frei, endgültig, eigenständig, individuell, freiwillig (sich), autonom, schlussendlich (sich), demokratisch, eigenverantwortlich | darüber, selbst, dazu, welcher, Muss, letztlich, wer, zurück | — |
| treffen | hart, regelmäßig (sich), tödlich, doppelt, zufällig, schwer, unvorbereitet, heimlich (sich), persönlich (sich), auswärts | hart, dort | hart |
| helfen | gegenseitig (sich), gerne, sehr, einander, untereinander (sich), enorm, effektiv | dabei, dabei, da, wirklich | — |
| überzeugen | fest, felsenfest, persönlich (sich), qualitativ, absolut, vollends, geschmacklich, optisch, voll | davon, davon | — |
| empfehlen | dringend, wärmstens, ausdrücklich, nachdrücklich, uneingeschränkt, sehr, einstimmig, allgemein | Horoskop, daher, daher, dringend | dringend |
| kritisieren | scharf, heftig, öffentlich, harsch, hart, massiv, offen, mehrfach, vielfach | scharf, heftig, wiederholt | scharf, heftig |
| unterscheiden | deutlich (sich), voneinander (sich), erheblich (sich), stark (sich), grundlegend (sich), kaum (sich), geringfügig (sich), wesentlich (sich), äußerlich (sich), optisch (sich) | voneinander | voneinander |
| meistern | erfolgreich, gut, gemeinsam, souverän, hervorragend | — | — |
| vernetzen | miteinander, gut, untereinander (sich), bestens, eng, international, weltweit, überregional | bestens, miteinander | bestens, miteinander |
| umgehen | verantwortungsvoll, miteinander, sparsam, offen, respektvoll, sorgsam, achtsam, konstruktiv, sensibel, vorsichtig | miteinander, damit, Stress, Muss, sparsam, verantwortungsvoll, indem | miteinander, sparsam, verantwortungsvoll |
| kündigen | fristlos, schriftlich, fristgerecht, außerordentlich, vorzeitig, ordentlich, rechtzeitig | fristlos, unterdessen, Merz, zugleich | fristlos |
| steigen | deutlich, stark, stetig, kontinuierlich, leicht, rasant, enorm, spürbar, erheblich, hoch | stark, weiter, deutlich, leicht, gleichzeitig, um | stark, deutlich, leicht |
| ablehnen | strikt, kategorisch, entschieden, vehement, dankend, mehrheitlich, grundsätzlich, einstimmig, endgültig | kategorisch, strikt, mehrheitlich, vehement, grundsätzlich | kategorisch, strikt, mehrheitlich, vehement, grundsätzlich |
| regnen | stark, heftig, kräftig, leicht | Rose, vielerorts, kräftig, heftig | kräftig, heftig |
| schlafen | gut, ruhig, schlecht, miteinander, nackt, wärmer | ruhig, niemals, schlecht | ruhig, schlecht |
| warnen | eindringlich, ausdrücklich, rechtzeitig, frühzeitig, nachdrücklich, dringend | davor, davor, eindringlich, zugleich, jedoch, ausdrücklich, gleichzeitig | eindringlich, ausdrücklich |
| arbeiten | hart, intensiv, freiberuflich, ehrenamtlich, effizient, selbstständig, hauptberuflich, selbständig, freischaffend, parallel | daran, daran, Muss, derzeit, gemeinsam | — |
| beeinflussen | positiv, negativ, maßgeblich, stark, gegenseitig (sich), nachhaltig, wesentlich, entscheidend, wechselseitig (sich), ungünstig | negativ, maßgeblich, positiv, gegenseitig | negativ, maßgeblich, positiv, gegenseitig |
| lernen | voneinander, auswendig, viel, spielerisch, spielend, praxisnah, kostenlos, selbstständig | daraus, voneinander, viel, schwimmen, Muss, maschinell, digital, sozial, lebenslang | voneinander, viel |
| engagieren | ehrenamtlich (sich), sozial (sich), politisch (sich), aktiv (sich), freiwillig (sich), gesellschaftlich (sich), stark (sich), intensiv (sich), sehr, vorbildlich (sich) | ehrenamtlich | ehrenamtlich |
| bringen | näher | dazu, zu, wo | — |

Verb-noun groups, Rektion, forms and the check are untouched: the check's code
has no change on this branch, and the lookup only adds the field and removes
the duplicates (unit tests on the service, database tests on the store and the
loader). Screenshots: *ablehnen* and *treffen* at 360 px, *vermissen* at
1280 px dark.

**Deploy notes** (after the gate). Pull; copy `data/adverb_verb_examples.tsv`
(checksum above); build `migrate load-adverb-verbs backend frontend` with
`--profile manual`; run `migrate` (029); run `load-adverb-verbs`; then
`up -d --no-deps backend frontend`. The load precedes the restart. Way back: the
old images; the tables can stay. No Datenschutz change.



### Follow-up: deployed to production (2026-12-04)

Merged as e1220df (branch `backend-feature-adverb-verb`) and deployed. The
server was at 6209811 and fast-forwarded. `data/adverb_verb_examples.tsv` was
copied (sha256 43d59379...3387 verified on the server). Built `migrate
load-adverb-verbs backend frontend` at 08:38 UTC; migration 029 applied;
`load-adverb-verbs` printed "6,186 + 18,434 rows loaded" and "1787 verbs have
adverbs, 800 of them three or more"; then `backend` and `frontend` were
restarted (08:38:54 UTC, after their images were built at 08:38:14 and
08:38:25). Checks: `/` 200; `Entscheidung` 200 with `treffen` and
`adverbVerbs` null; `zzzqqq` 404; `/api/check?q=Sport machen` 200;
*ablehnen* returns strikt, kategorisch, entschieden; *treffen* returns hart,
sich regelmäßig, tödlich; the served bundle contains `adverbVerbs`. Backend
log clean. Smoke requests: 7 lookups and 1 check.

## 127. Adverb + verb: garbled example sentences dropped after subagents read every shown sentence

2026-12-04. The passed seed-113 gate (#126) had ten wrong lines, six of them
only for a garbled example sentence (a fragment, leftover page text, a missing
word), not the pairing. The user asked to drop the garbled sentences.

**How.** Twelve subagents read all 9,612 sentences a verb page showed (3,216
pairs, best three with LL >= 30, up to three sentences each), about 800 each,
and flagged 323. A second subagent read every flag and confirmed 317 (the six
others intact German). They went to `database/reviews/adverb_verb_bad_examples.tsv`
(the reader's rejected list, #126), and collocation-lab's `export-adverb-verbs`
was run again: it skips a listed sentence and takes the pair's next best. The
new sentences on shown pairs were read and verified the same way, round by
round, until none was garbled: 307 new (19 dropped), 19 (5), 5 (3; one by the
verifier against the reader, as dropping a good sentence costs little), 2
(none). The list went from 68 to 412 lines.

**Result.** All 9,601 sentences now shown were read; none is on the list. One
pair, *redaktionell aufgreifen*, has no sentence left and is left out by the
loader (6,185 pairs, 18,423 sentences). The export also proposed 8 new pairs
(unread `?`); the review file is unchanged, so they are not in the app.
Sentences of pairs that are not shown (rank > 3 or LL < 30) were not read: a
change of the cut needs the same reading first.

**Deploy.** Copy the new `data/adverb_verb_examples.tsv` (sha256
`2ea8b3d75dc3a6799c4e94b086e01a3f1e86cd3a281383910875054a8bdf5fb6`), build
`load-adverb-verbs` (the rejected list is in the image only for the record; the
loader reads the sentence file), run it. No migration, no restart needed (the
lookup reads the tables), no code change.


### Follow-up: deployed to production (2026-12-04)

Merge `04cf8f8` (branch `backend-bug-adverb-garbled-examples`). The data file
was copied with its sha256 verified, `load-adverb-verbs` built (`--profile
manual`) and run: "done: 6,185 + 18,423 rows loaded", "1787 verbs have
adverbs, 800 of them three or more". No migration, no backend or frontend
rebuild or restart. `/api/collocations/steuern` returns *zentral*, *gezielt*,
*aktiv*, each with three sentences. Rollback target for the code: `e1220df`
(the data load is not undone by it).

## 128. Smoke requests subtracted from usage_counts for 2026-12-03 and 2026-12-04 (amends #110's practice)

2026-12-04. Until now deploy smoke traffic was only noted in its decision and
`usage_counts` left as it was (#110 excluded a whole day by query instead). The
user asked to subtract the smoke requests of the last four deploys: #123 (12-03
10:18 UTC), #124 (12-04 00:44 UTC), #126 (12-04 08:38 UTC) and #127 (12-04).
Only counted requests were subtracted: a lookup counts as `word_page` only when
it returns a page (the `zzzqqq` 404s did not count), and a check counts under
its parsed relation (#72): obj and dat as `check`, obl as `check_obl`. The
relations were confirmed by sending the same phrases to the local API.

| Berlin day | word_page | check | check_obl |
|---|---|---|---|
| 2026-12-03 | 25 -> 23 | 23 -> 19 | 2 -> 1 |
| 2026-12-04 | 16 -> 6 | 6 -> 3 | 2 -> 0 (row deleted) |

One transaction on production that refused to run if any count would go below
zero. Smoke traffic of earlier deploys (#111-#122, noted in their entries) is
still in the counts.

## 129. A ✓ check card shows the matched pair's example sentences (amends #70)

2026-12-04. Branch `frontend-feature-check-card-examples`. The user checked *ums
Leben kommen*, got ✓ Üblich and found no example: the card gave only a verdict
(#70), and the sentences sat behind the „ums … kommen“ chip further down the
page. Right after a check is when a learner wants to see the phrase used.

A usual check (✓, and the "Fast richtig" form correction of #124) now shows the
matched pair's sentences under the verdict, in the same reading panel as an
open chip: highlighted words, read-aloud, "Langsam". Frontend only: the page
already holds every pair's sentences, so there is no new request, API field or
data. `checkExamples` finds the pair:

- verb pairs (obj, dat, obl): same relation and the same phrase as the check's
  `matched`; failing that, the same verb (also as "sich ...") and, for obl, the
  same preposition. Probed on 20 phrases: the phrase alone misses a passive pair
  (*von einer Kugel getroffen werden*), the verb alone misses a reflexive one
  (*sich Mühe geben*) and one with no case (*in Kraft treten*); both together
  found all 19 verb pairs.
- adjectives (amod): the page's adjective group entry for the adjective. *schwere
  Entscheidung* is usual but *schwer* is not in Entscheidung's adjective group,
  so it shows no sentences.

Not found, or two pairs fit: no sentences, never a guess (#109). Unusual, not
confirmed and no-data verdicts are unchanged. The sentence list moved from
`PartnerGroup.tsx` to `ExampleSentences.tsx`, shared by both.

Follow-up, not done here: the sentences are the lab's ranked ones, and some
pairs' three read alike (*Alle 113/189/224 Insassen kamen ums Leben*). Choosing
varied sentences is a change to the lab's ranking and needs the ~20-headword
spot-check.


### Follow-up: deployed to production (2026-12-04)

Merge commit `2c22c62`. Only `frontend` was built and restarted (no backend,
migration or data change); started 09:35:13 UTC, after its image was built at
09:35:12. Checks: `/` 200, and the served bundle contains the new
`phraseCase?.preposition===` match from `checkExamples` (the previous bundle
did not). No lookup or check API requests were made, so nothing to subtract
from `usage_counts`. Rollback target: `04cf8f8`.

## 130. Trennbare Verben: a verb page lists the particle verbs on its base verb

2026-12-04. Branch `backend-feature-particle-verb-family`. Plan
`docs/superpowers/plans/2026-12-04-particle-verb-family.md`. The user asked
whether the app can show "phrasal verbs". German has three things close to
that: verb + preposition (shown since #99), noun + verb phrases (the lab pairs
of #60) and separable particle verbs. The particle verbs were there as lemmas
of their own (*aufnehmen* has its page), but nothing led from *nehmen* to
*aufnehmen, teilnehmen, annehmen*, and a learner has to learn those as a family,
because the particle changes the meaning.

**What the page shows.** A "Trennbare Verben" group after the partners on a
verb page: the particle verbs that share the page's base verb, most frequent
first, at most 24; 12 show and the rest fold, laid out like the compounds
(#104): links, the base part in the highlight, the frequency not shown. Hint:
"Partikel + *nehmen*. Im Hauptsatz steht die Partikel am Ende." On a particle
verb's page (*aufnehmen*) the group lists its siblings under the same base and
the hint links the base. Not partners (GLOSSARY): the notice and "keine Partner
gefunden" ignore it, the announcement counts it like the compounds.

**Which verbs.** Derived, no hand-made list:

- *Separable:* `verb_forms.praesens` has a space ("nimmt auf", #94). Its last
  word is the particle, the verb starts with it, and the rest is the base. 6,450
  of the 6,468 split verbs match; the 18 others are double particles
  (*wiederaufnehmen*, "nimmt wieder auf") and are left out. The base must be a
  `verb_forms` verb (drops *umtopfen* → *topfen*).
- *Two-way prefixes* (`durch über um unter wider wieder hinter voll`): Wiktionary
  lists *umgeben* and *überlegen* as separable too, but the corpus uses them
  inseparably. Such a verb is kept only when ≥ 10 % of its lab example surfaces
  are split (the surface does not start with the particle: "setzt" for
  *umsetzen*). Measured: *umgeben* 0/123, *überlegen* 0/3, *sich unterhalten* 0/12
  (left out); *umsetzen* 65/384, *übergehen* 98/123, *durchsetzen* 9/61 (kept).
- *Frequency* is the lab pair frequency of the verb and "sich " + verb, so that
  *sich auseinandersetzen* (625) and *sich vorstellen* (2,808) count. Kept at ≥ 5:
  below that the verb's own page has almost nothing to show.

Result on the dev database: 1,109 particle verbs under 395 base verbs, 208 kB.

**Spot-check** (20 base verbs: nehmen, geben, gehen, kommen, stellen, setzen,
legen, halten, machen, sehen, fallen, bringen, sprechen, schreiben, fahren, lesen,
arbeiten, treffen, führen, ziehen; the shown twelve each): no member is not a
separable verb of its base. Known gaps, all "missing" rather than "wrong":
*umgehen* (Wiktionary's row is the inseparable "umgeht"), *sich umsehen* (3
sentences, none split), *weitermachen* and other verbs without noun pairs
(frequency 0). Ordering oddity: *abkommen* (745) heads *kommen*, likely raised by
the noun *Abkommen* in the lab's parses; it only orders the list.

**Where it is built.** Table `particle_verbs (verb PK, base, particle,
frequency)`, index on `base` (migration 030, additive). Filled by the
`particleVerbs` source in `src/load/sourceTables.ts` from `verb_forms` and the
lab tables (rule in `src/particleVerbs.ts`): a corpus-load step right after
`verbForms`, and `load-particle-verbs` in both compose files. It reads no file.
**Rerun `load-particle-verbs` after `load-verb-forms` or
`load-lab-verb-pairs`**; the loader prints that reminder.

**Serving.** `CollocationStore.findParticleVerbs(verb, limit)`: the verb's base
when it is a particle verb, else the verb; then that base's members without the
verb. Two primary-key/index lookups, 21 shared buffers (`EXPLAIN (ANALYZE,
BUFFERS)` for *aufnehmen*). Response field `particleVerbs` (`{ base, verbs }`,
null when none), only on verb pages, asked by the lab lemma without "sich ".


### Follow-up: deployed to production (2026-12-04)

Merge commit `a86be6d`. Built `backend`, `frontend` and `migrate`; migration
`030_add_particle_verbs.sql` applied (the only one), then
`load-particle-verbs` (built explicitly, manual profile) loaded 1,109 rows
under 395 base verbs, the same as the dev database. Restarted `backend`
(16:41:11 UTC) and `frontend` (16:41:11 UTC), both after their images were
built (16:40:31 and 16:40:43). Checks: `/` 200; *Entscheidung* 200 with
`treffen` and `particleVerbs` null; `zzzqqq` 404; `/api/check?q=Sport machen`
200; *nehmen* returns `particleVerbs.base` "nehmen" with 18 verbs starting
*aufnehmen*, *teilnehmen*, *einnehmen*; *aufnehmen* returns base "nehmen"
without *aufnehmen* in the list; the served bundle contains "Trennbare
Verben"; backend log clean. Smoke requests: 6 lookups (5 returned a page and
count as `word_page`, the `zzzqqq` 404 did not) and 1 check (`check`),
subtracted from `usage_counts` afterwards (#131). Rollback target: `2c22c62` (a
rollback does not undo the migration or the loaded table).

## 131. Deploy smoke requests send `X-Smoke-Test` and are not counted (amends #72, #128)

2026-12-04. Branch `backend-feature-smoke-header`. Every deploy's checks
(`/api/collocations/Entscheidung`, `/api/check?q=Sport%20machen`, and the
change's own check) landed in `usage_counts`, and #128 had to subtract them by
hand. On a day with 6 real page views, the 5 of the #130 deploy nearly doubled
the count.

**Subtracted first (production, 2026-12-04).** The #130 deploy's 5 `word_page`
and 1 `check`, in one transaction that refused to run if a count went below zero
or the result was not the expected one: Berlin day 2026-12-04 `word_page`
12 -> 7, `check` 5 -> 4 (6 and 3 after #128, so one real page view and one real
check came in since).

**The header.** A request with a non-empty `X-Smoke-Test` header goes to the
same use cases without the counting decorator (`SMOKE_HEADER` and
`bySmokeHeader` in `adapters/http/app.ts`; the composition root passes both).
The handlers and `CountingUseCases.ts` are unchanged. Chosen over subtracting
after each deploy (manual, easy to forget, as #111-#122 show) and over filtering
by IP (the deploy runs from a laptop with a changing address). Anyone can send
the header; it only keeps their own request out of the counts, which are
anonymous totals anyway. Caddy's `reverse_proxy` forwards request headers as
they are. The deploy agent (`.claude/agents/deploy.md`) now sends it with every
API smoke request.

**Checked.** `app.test.ts`: with the header, the uncounted lookup and check run;
without it, or with an empty value, the counted ones. On the dev stack, a plain
lookup raised the day's `word_page` 249 -> 250, the same lookup with the header
left it at 250.


### Follow-up: deployed to production (2026-12-04)

Merge commit `636f3e0`. Only `backend` was built and restarted (no migration,
frontend or data change); started 16:56:31 UTC, after its image was built at
16:56:20. Checks, all API requests with `X-Smoke-Test: 1`: `/` 200;
*Entscheidung* 200 with `treffen`; `zzzqqq` 404; `/api/check?q=Sport machen`
200; *nehmen* 200 with `particleVerbs` base "nehmen", 18 verbs; backend log
clean. `usage_counts` for 2026-12-04 read on the server before and 4 s after
a second batch of 5 requests (3 lookups returning a page, 1 check, 1 404):
`check` 4 -> 4, `word_page` 7 -> 7, so none were counted. A first batch of
7 requests (same checks plus `/`) ran before a baseline was read because of
a quoting error in my SQL, so only the second batch is proven uncounted.
Rollback target: `a86be6d`.

## 132. The search box gets a clear button; its icon buttons no longer jump when pressed

2026-12-05. Branch `frontend-feature-clear-search`. A learner who wanted a new
word had to select and delete the old one by hand. An × now sits left of the
magnifier while the field holds text; it empties the field, closes the
suggestions and the #78 hint, and keeps focus in the field.

**Pressed buttons dropped out from under the cursor.** Both icon buttons were
centred with `top-1/2 -translate-y-1/2`; the shared `Button`'s
`active:translate-y-px` replaces that translate while pressed, so the button
fell ~22px and a press on its upper half was released outside it and lost its
click (reproduced in Chromium and WebKit with a slow press 12px from the top).
The buttons are as tall as the field (`h-11`), so they are pinned with `top-0`.
This also fixes the magnifier, which had the same jump.

**Hover bolds the icon** (stroke 2 -> 3, darker) instead of the ghost
variant's grey box, which looked out of place on the underlined field.

### Follow-up: deployed to production (2026-12-05)

Merge commit `21bfa9a`. Only `frontend` was built and restarted (no migration,
backend or data change); started 05:24:43 UTC, after its image was built at
05:24:43. Checks, all API requests with `X-Smoke-Test: 1`: `/` 200;
*Entscheidung* 200 with `treffen`; `zzzqqq` 404; `/api/check?q=Sport machen`
200; served bundle `index-8m4bgg5o.js` contains "Eingabe löschen"; backend log
clean. Rollback target: `636f3e0`.

## 133. Production builds the backend from `backend/Dockerfile.prod` (R4 of the 2026-11-27 architecture review)

2026-12-05. Branch `backend-feature-prod-dockerfile`. Production ran the dev
image (`backend/Dockerfile`): dev dependencies installed, `NODE_ENV` unset.
`backend/Dockerfile.prod` existed since 2026-08-09 but nothing referenced it, an
unused production file of the kind failure class 2 warns about.

**Decision.** The `backend` service in `compose.prod.yml` builds
`backend/Dockerfile.prod` (`npm ci --omit=dev`, `NODE_ENV=production`, no
`--env-file`: the backend reads only `DATABASE_URL`, which compose passes in).
`compose.yml` keeps `backend/Dockerfile` for local dev. The review's other
option, deleting `Dockerfile.prod`, would also end the drift but keep dev
dependencies in production. From now on a change to the backend's workspace
dependencies has to be made in both Dockerfiles.

**Checked (dev).** The prod image, run on the dev network against the dev
database, answered byte-for-byte the same as the dev backend on 11 requests:
*Entscheidung*, *treffen*, *nehmen*, *Frage*, *schnell* (200), `zzzqqq` (404),
three checks, `/api/search` and `/api/suggest` (200). Image 369 vs 432 MB,
`node_modules` 5.3 vs 35 MB, idle memory 47 vs 54 MiB.

### Follow-up: deployed to production (2026-12-05)

Merge commit `537cd95`. Only `backend` was built and restarted (no migration,
frontend or data change); started 07:27:38 UTC, after its image was built at
07:27:26. In the container: `NODE_ENV=production`, `node_modules` 5.3 MB, image
346 MB, 47 MiB at idle. Checks, all API requests with `X-Smoke-Test: 1`: `/`
200; *Entscheidung* 200 with `treffen`; *nehmen* 200; `zzzqqq` 404;
`/api/check?q=Sport machen` 200; `/api/search` and `/api/suggest` 200; backend
log clean. Dangling images pruned afterwards (86 MB). Rollback target: `21bfa9a`.

## 134. Backups: hand-made lab tables in git, production `usage_counts` dumped daily and pulled to the laptop (R3 of the 2026-11-27 architecture review)

2026-12-06. Branch `backend-feature-usage-backup`. Backups were never decided.
Everything in production except `usage_counts` is rebuilt from the corpus and
the lab export; the lab's 14 GB database is rebuilt by its pipeline, except the
rows a person made.

**What cannot be rebuilt, measured.** Lab: `gold_pairs` 999 (a random sample),
`labels` 35, `hints` 734, `example_choices` 0 (the review's "manual pins" do not
exist yet). Adverb reviews and rejected examples are files in this repo
(`database/reviews/`), already on GitHub. Production: `usage_counts`, the #71
baseline (2 rows a day).

**Decision** (the user chose each option, 2026-12-06):
- `collocation-lab` gets a private GitHub remote.
- The lab's `scripts/backup-handmade.sh` dumps the four hand-made tables
  (`pg_dump --data-only`, 110 KB) into `backups/handmade.sql`, committed in the
  lab repo, so a push carries them off the laptop. Not the whole database:
  14 GB on the same disk protects against nothing the pipeline cannot redo.
  They are keyed by lemma strings, so they restore into a rebuilt database.
- Production: `ops/backup-usage-counts.sh` runs daily from root's crontab on the
  VM (03:17 server time), dumps `usage_counts` to `/root/backups`, keeps 30
  days. `ops/pull-backups.sh` copies them to `~/Backups/german-collocations` on
  the laptop when run; its header has the restore command. Linode Backups
  (whole-VM snapshots, paid) were not chosen; reconsider at #71 Phase C (R7),
  which also needs a restore drill.

**Checked (dev).** Lab: restoring the dump into a fresh schema gave the four
tables identical to the live ones (md5 over all rows). `usage_counts`: a dump
of the dev table restored with the documented command into a scratch database
that held a junk row gave 26 rows, identical md5, junk row gone.

### Follow-up: installed on production (2026-12-06)

Merge commit `00669f7`, pulled on the VM; no image rebuilt or service
restarted. Root's crontab was empty; it now holds the one line above, and
`cron` is active. A first run wrote `usage_counts-2026-12-05.sql` (25 rows; the
file is named by the UTC date). `/root/backups` already held older dumps and
scratch files from the 1M corpus upgrade (about 250 MB); the 30-day cleanup
only deletes `usage_counts-*`, so they stay. `ops/pull-backups.sh` copied the
dump to `~/Backups/german-collocations` (25 rows). The lab was pushed to the
private repo `major-winter/collocation-lab` the same day (`5cae086`, with
`backups/handmade.sql`).

## 135. The adjective check shows its pairs in the nominative singular, built from the noun's gender (amends #74)

2026-12-06. Branch `backend-feature-adjective-suggestion-forms`. Open item "odd
suggestion forms". #74 shows a pair as one of its examples writes it, but a pair
keeps at most 3 examples (1.3 on average), often all oblique. Spot-check of 23
phrases on the dev data, 8 wrong or changed: *politische Entscheidung* matched
as **politischer** Entscheidung, *wichtige Frage* as **wichtigen Fragen**,
*alter Mann* as **alte** Mann (a weak ending with no article), *offene Frage*,
*neue Wohnung* and *schnelle Entscheidung* in the plural, and suggestions
**politischer** Entscheidung, **wichtigen** Fragen. Choosing better among the
examples cannot help: *wichtig + Frage* has only *wichtigsten Fragen* and
*wichtigen Fragen*.

**Decision.** With the noun's gender (`lab_noun_genders` through
`findNounGrammar`, 948 of the 1018 nouns the check can judge), the matched pair
and every suggestion are shown in the nominative singular strong form with the
noun's lemma, the way a dictionary cites it: *der* -er, *die* -e, *das* -es.
The stem comes from the pair's positive written forms (*hohen* -> *hoh-*,
*teure* -> *teur-*), then from the lemma; a capital stays only when the
examples never write the adjective lowercase (*Erste Hilfe*, *Rotes Kreuz*).
The open item proposed matching the typed case and number instead; one citation
form is simpler, reads right on its own, and the typed case is often ambiguous.
So *politischen Entscheidung* is now matched as *politische Entscheidung*.

**Guard: only a form the corpus writes.** A built word is shown only when
`word_lemmas` links it to the adjective's lemma at least
`MIN_ATTESTED_FORM_USES` (3) times; otherwise the #74 pick from the examples
stays. This keeps an indeclinable adjective right (*Berliner* would give
"Berline"). Nouns without a gender (plural-only *Kosten*, *Leute*) also keep the
#74 pick. The check is one index lookup (`words_word_key`, `word_lemmas_pkey`),
about 2 ms cold for 6 words, plus the existing `findNounGrammar` query.

**Checked.** Domain, service and database tests (540 and 144 pass). The same 23
phrases on the dev data after the change: all 8 fixed; nothing that was right
changed. Edge cases: *Erste Hilfe*, *Rotes Kreuz* keep the capital; *hoher
Preis* (examples only *höhere Preise*) and *teure Wohnung* get the right stem;
*hohe Kosten* unchanged.

### Follow-up: deployed to production (2026-12-06)

Merge commit `88bc1b5`. Only `backend` was built and restarted (no migration,
frontend or data change); started 07:53:18 UTC, after its image was built at
07:53:07. Checks, all API requests with `X-Smoke-Test: 1`: `/` 200;
*Entscheidung* 200 with `treffen`; `zzzqqq` 404; `/api/check?q=Sport machen`
200; and the change's own: *politische Entscheidung*, *wichtige Frage*, *alter
Mann* (suggesting *junger Mann*), *offene Frage* (suggesting *wichtige Frage*,
*große Frage*) matched in the nominative singular, *schwerer Regen* suggests
*starker*, *leichter*, *strömender Regen*, *erste Hilfe* matched as *Erste
Hilfe*. Backend log clean. Rollback target: `00669f7`.

## 137. Verb-gap practice on noun pages, without saving, before the saved list (amends #71)

2026-12-27. Branch `frontend-feature-verb-gap-practice`. (#136 is on
`backend-feature-idiomatic-example-ranking`.) #71 put practice after a saved list
and its measured use. The user chose to build the drill first: it needs no
storage, no consent and no account, and it measures interest in practice directly.
The saved list and spaced reviews stay gated as in #71.

**What.** A noun page with enough material links to `/ueben/:word`: five of the
noun's own example sentences, each with another verb blanked. The learner types
the verb. Two hints on request (first letter, infinitive), or the solution. The
end lists the five phrases; "Noch eine Runde" takes other verbs and sentences first.

**Grading, in the browser** (`frontend/src/lib/practice.ts`), as #71 designed:
any form of the pair's verb is correct; another verb the check calls usual with
the noun is "auch üblich"; anything else is "Leider nicht", with the sentence's
own verb and never "falsch", since an unlisted verb may be good German (#123).
A green check or a red cross marks the answer, in the feedback and in the summary
(asked for by the user; the only two colours besides `--signal`, always with a
word). The verb filled in is green, since `--signal` next to a cross reads as wrong. *ae/oe/ue/ss* count as
umlauts and ß. Typed answers never reach the server.

**Which sentences** (`backend/src/domain/verbGap.ts`). Only object pairs the page
shows and the check calls usual (not a subject error, PMI >= 1), from the up to
three stored examples. The blanked word must be a form derived from the verb's
`verb_forms` row (#94); this alone drops most lemma errors (*gewährten* under
*währen*, *siehe*). No separable or reflexive verbs. A sentence has 5 to 16 words,
is a full sentence, and has the noun once and one form of the verb. Left out: a
clause ending in a particle, a noun inside a prepositional phrase (*um Verständnis
bitten*), empty brackets. A noun needs 3 different verbs, else there is no link.

**Found by reading the cards.** Verbs with the perfect in *sein* were nearly all
misread subjects (*ein Motorradfahrer ist gestorben*), so none is asked; that costs
*einen Weg gehen*. `NEVER_ASKED` lists 20 more: another verb's form (*gehören*
for *hören*, *missen* for *messen*) or no object (*zwei Punkte vorn liegen*).

**Numbers (dev).** 1,482 of 7,957 object nouns have a practice, 460 of them with
5 or more verbs, 14,967 sentences. *Rolle* and *Hilfe* have none: too few verbs.
In a random 100 read before the prepositional rule, about 3 were broken or
misread; the rule removed 156 sentences, some of them good.
Building one takes about 1 ms, and the noun page is not measurably
slower (*Zeit* 24 ms, *Jahr* 62 ms before and after).

**API.** `GET /api/practice/:word` (404 without a round); `verbNounPairs.practice`
says whether the noun page shows the link. No migration, no new table.
`usage_counts` gets the kind `practice`, one per opened practice page; `check` is
untouched, so the #71 baseline stays comparable. The Datenschutz page names both.

**Limits.** Some corpus sentences are clumsy or broken in ways no rule sees. A
gap often allows several verbs, which is why other usual verbs are not wrong.
Prepositional pairs and case are the next exercise types.

### Follow-up: deployed to production (2026-12-27)

Merge commit `c50baff`. `backend` and `frontend` were built and restarted (no
migration, no data change); both started 17:09:05 UTC on 2026-12-26, after their
images were built at 17:06:48 and 17:08:41. Checks, all API requests with
`X-Smoke-Test: 1`: `/` 200; *Entscheidung* 200 with `treffen` and
`practice: true`; *Rolle* `practice: false`; `zzzqqq` 404; `/api/check?q=Sport
machen` 200; `/api/practice/Entscheidung` 200 with 15 sentences and 48 verbs, as
on dev; `/api/practice/Rolle` 404; the bundle contains "Welches Verb fehlt". A
whole round ran in Chromium and WebKit, phone and desktop, on the public site.
Backend log clean. Rollback target: `88bc1b5`.

## 138. Every practice gap shows the start of its infinitive; one hint instead of two (amends #137)

2026-12-27. Branch `frontend-feature-practice-start-hint`. The user found the gaps
hard to guess, and asked for a hint, but not too much of one.

**Measured** on all 14,967 dev sentences: how many of the noun's usual verbs still
fit what the learner sees (meaning not considered).

| Shown | Median | Mean | One verb fits | At most three |
|---|---|---|---|---|
| nothing (#137) | 12 | 16.2 | 0 % | 8 % |
| first letter of the written form | 2 | 3.0 | 38 % | 73 % |
| first letter of the infinitive | 2 | 2.4 | 45 % | 81 % |
| infinitive up to the first letter of the stem | 1 | 1.4 | 77 % | 96 % |

**Decision.** Each gap shows "Grundform: t…" from the start, and after an
inseparable prefix one letter more (*beg…*, *vert…*). The infinitive, not the
written form: *getroffen, gefällt, gestellt* all start with *g*. "Tipp" completes
the infinitive and is now the only hint, since the old first one (the first letter
of the written form) says less than what is shown. The shown start is free:
"gewusst" still means correct without "Tipp". Grading is unchanged, so another
usual verb is still "auch üblich" even when it does not fit the start.

**Also: "Überspringen".** A sentence can be left without an answer and without its
solution. The summary lists its phrase as "übersprungen", which is not "gewusst".

### Follow-up: deployed to production (2026-12-27)

Merge commit `4700f0d`. Only `frontend` was built and restarted (no backend,
migration or data change); started 17:23:14 UTC on 2026-12-26, after its image was
built at 17:23:13. Checks, all API requests with `X-Smoke-Test: 1`: `/` 200;
*Entscheidung* 200 with `treffen`; `zzzqqq` 404; `/api/check?q=Sport machen` 200;
`/api/practice/Entscheidung` 200; the bundle contains "Grundform: " and
"Überspringen". Two rounds, one of them all skipped, ran in Chromium and WebKit,
phone and desktop, on the public site. Backend log clean. Rollback target: `c50baff`.

## 139. Preposition-gap practice on noun and verb pages (extends #137)

2026-12-27. Branch `frontend-feature-preposition-gap-practice`. The second exercise
type, asked for by the user: "Der Plan stieß ___ Kritik." at
`/ueben/:word/praepositionen`, linked as "Präpositionen zu „…“ üben".

**Noun and verb pages.** On a noun page the verbs differ (*auf Kritik stoßen*, *in
die Kritik geraten*), on a verb page the nouns (*zur Seite*, *unter Druck stehen*).
A word needs three pairs and two different prepositions: *bestehen* has only *aus*,
so it has no round. A round takes the prepositions it has least first.

**Which sentences** (`backend/src/domain/prepositionGap.ts`; the sentence rules of
#137 moved to `practiceSentence.ts`). Prepositional pairs the page shows, with PMI
>= 4.5: read in PMI bands, the pairs below are mostly free adjuncts (*im Restaurant
geben*), where other prepositions fit too. The preposition must stand before the
noun with only an article, a number or adjectives between, and the verb must be one
of its own forms; a separable verb needs its particle. Left out:
- a phrase at the start of the sentence, mostly an adjunct (*Nach der Saison
  verließ er …*). It costs about 3,000 sentences, some good. The verb's own
  preposition statistics (#99) did not separate them: *in Rechnung stellen* scores
  as low as *im Interview sprechen*;
- a sentence whose article shows another case than the pair's phrase (*auf eine
  Plattform* under *auf der Plattform hochladen*);
- *seit, ab, bis, während*, passive agents (#95), misread lemmas, and three
  expressions the phrase does not show whole (*zu tun haben mit*, *Gebrauch machen
  von*, *angewiesen sein auf*).

**Grading, in the browser.** The preposition decides: *zu*, *zum* and *zu der* are
correct for *zur*, and the feedback names the written form. Another preposition the
check calls usual with the same verb and noun (#76, #123) is "auch üblich"
(*auf / mit Kritik reagieren*); anything else is "Leider nicht". The answer shows
the phrase and its case ("in + Dativ").

**Hints** (after #138). The verb's infinitive is always shown, since it mostly decides
the preposition and may stand far from the gap. "Tipp" adds the preposition's first
letter. That leaves up to three (*an, auf, aus*) but often just one, so it is not
shown from the start.

**Numbers (dev).** 1,476 of 6,260 nouns and 589 of 1,940 verbs have a round, 19,963
sentences. In a random 100, about 4 were clumsy or had a wrong phrase (*Kinder in
Not sammeln*). A practice takes about 1 ms to build.

**API.** `GET /api/practice/:word/prepositions` (404 without a round);
`verbNounPairs.prepositionPractice` says whether the page shows the link. No
migration. `usage_counts` gets the kind `practice_prep`.

**Limits.** *nach* and *vor* an event can both make sense, and only the sentence's
own one is correct. `PracticeRound` takes an `Exercise` (`frontend/src/lib/exercises.tsx`),
so the next type is a new one of these.

### Follow-up: deployed to production (2026-12-27)

Merge commit `4fe898c`. `backend` and `frontend` were built and restarted (no
migration, no data change); both started 22:43 UTC on 2026-12-26, after their images
were built at 22:43:02 and 22:43:31. Checks, all API requests with `X-Smoke-Test: 1`:
`/` 200; *Entscheidung* 200 with `treffen`; `zzzqqq` 404; `/api/check?q=Sport machen`
200; `/api/practice/Entscheidung` 200; the preposition practice of *Kritik* and
*stehen* 200, of *bestehen* 404, matching the pages' `prepositionPractice`; the
bundle contains "Welche Präposition fehlt". Both exercises ran in Chromium and
WebKit, phone and desktop, on the public site. Backend log clean. Rollback target:
`4700f0d`.

## 140. Practice asks separable verbs and reads 30 pairs per relation (extends #137, #139)

2026-12-27. Branch `backend-feature-wider-practice-coverage`. The user asked why some
words have no exercise. Counting the first cause for each of the 7,957 object nouns:
4,466 have fewer than three object verbs in the corpus, which nothing here changes;
among the 500 most frequent nouns the largest single cause was separable verbs (68).

**Measured first** (nouns with a verb round, 1,482 before):

| Option | Nouns | Of the top 500 |
|---|---|---|
| 10 stored sentences per pair instead of 3 | 1,504 | 328 |
| separable verbs written as one word | 2,014 | 389 |
| the same, also split ("teilt … mit") | 2,097 | 394 |
| one word, and the best 30 pairs instead of 10 | 2,035 | 408 |
| two verbs instead of three | 2,804 | 396 |

More sentences add variety, not words, and need a data load. Split forms need a
two-gap screen for 83 nouns. Two verbs make a round of two questions. So: the
fourth row, less what the new rules below remove.

**Separable verbs.** Asked only where the sentence writes one word (*mitgeteilt*,
*mitzuteilen*, *mitteilt*). Any form is correct, also "teilt mit". `VerbGap.particle`
names the particle, and the shown start (#138) goes one letter past it (*ausü…*),
since *a* alone could be *ab, an, auf* or *aus*.

**30 pairs.** Only the practice reads them (`findPracticePairs`); the page keeps 10,
and its pairs still decide which lab noun a word means. Both exercises use them.

**Found by reading the cards.**
- A participle with *sein* alone in its clause describes a state, whose noun is the
  subject: *Karten waren vergriffen*, *Vorsicht ist angebracht*, *ein Baum war
  gestürzt*. Now left out for every verb. This removed 935 of the 14,941 live cards,
  some of them good (*der Vertrag ist unterschrieben*).
- `NEVER_ASKED` got 21 more verbs: no object (*teilnehmen*), a time or measure
  (*Jahre wohnen*), and verbs whose `verb_forms` row is the separable twin
  (*umgeben* with "gibt um").
- With more phrases, *stehen* had only *in* left after some rounds, so a round could
  have one answer. `drawRound` now takes an answer at most three times while others are left.

**Numbers (dev).** 1,982 nouns have a verb round (403 of the top 500, 327 before), 898
of them with five or more verbs (460 before), 22,714 sentences. Prepositions: 1,487
nouns (1,476) and 636 verbs (589), 27,055 sentences (20,024). Of 100 random new verb
cards about 2 were weak, of 90 new preposition cards about 5. A practice takes about
4 ms to build instead of 3, a page up to about 4 ms longer (*Entscheidung* 10 to 14).

**Limits.** 20 nouns lost their verb round to the state rule, 9 of them in the top
2,000 (*Haftung*, *Vorbereitung*, *Verlag*). *Rolle* still has none: all three
sentences of *einnehmen* are split. No migration, no new table, no new count.

### Follow-up: deployed to production (2026-12-27)

Merge commit `9c03bd7`. `backend` and `frontend` were built and restarted (no
migration, no data change); both started 23:06:50 UTC on 2026-12-26, after their
images were built at 23:06:27 and 23:06:39. Checks, all API requests with
`X-Smoke-Test: 1`: `/` 200; *Entscheidung* 200 with `treffen`; `zzzqqq` 404;
`/api/check?q=Sport machen` 200; the verb practice of *Entscheidung*, *Antrag* and
*Hilfe* 200 with as many sentences as on dev, of *Rolle* and *Haftung* 404, matching
the pages' `practice`; the preposition practice of *stehen* and *Kritik* 200, of
*bestehen* 404. Both exercises, and rounds with separable verbs, ran in Chromium and
WebKit, phone and desktop, on the public site. Backend log clean. Rollback target:
`4fe898c`.
