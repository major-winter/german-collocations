# Weak verb–noun pairs: hide what is frequent but not bound (design)

Status: approved; built as #102. Constants set by the user after the second sample: PMI >= 4.5 or noun share >= 10 % (candidate C'); the second sample's good-lost bar stays unmet at them, knowingly accepted
Date: 2026-11-29
Author: product-builder (propose mode)
Builds on: #60 (lab pairs), #64 (lab extraction), #69 (articles), #95
(passive phrases), #70 (the check, which must not change)

## Why

The user reports that *eine Frau angreifen* is shown as a collocation and
that there are many like it. They are right, and the cause is in the
ranking, not in a bug. This is the data-quality complaint a learner meets
first: the verb page of *angreifen*, *verletzen*, *töten* and the noun page
of *Frau*, *Mann*, *Mensch* read like a news ticker (*Frauen verletzen,
Frauen töten, Männer festnehmen*), which teaches nothing a learner could
not build from the two words. It costs trust in every other chip.

### The case, with numbers (dev database, dataset `news-wiki-web-3M`)

`lab_verb_pairs` row `obj | angreifen | Frau`: LL 85.2, pair_freq 32. From
the lab's `pairs` table (the marginals the app does not keep): *angreifen*
as a verb with an object 1,569 times, *Frau* as an object 4,110 times, all
obj pairs 1,839,124.

| measure | value | where that puts it |
|---|---|---|
| LL (the app's ranking) | 85.2 | rank **8 of 10** on the verb page of *angreifen*; rank 15 on the noun page of *Frau* (not shown there) |
| PMI (log2 observed/expected) | 3.19 (9x chance) | below the median of all obj pairs (4.0) |
| logDice | 7.5 | above the median (6.35): logDice does not catch it |
| share of *angreifen*'s objects | 2.0 % | |
| share of *Frau*'s objects | 0.8 % (the highest verb for *Frau* has 2.4 %) | |
| examples | "griff der Hai die Frau an"; "Eine Frau soll von zwei Männern angegriffen worden sein"; "Eine obdachlose Frau ist in Dortmund angegriffen und tödlich verletzt worden" | news events |

Why it passes: the export keeps every pair with pair_freq >= 5 and a
positive LL (`export.py` `PAIRS_SQL`), and the page takes the ten best by
LL. LL grows with frequency: a pair of two frequent words that merely meet
32 times in a news corpus scores 85, and a perfectly bound pair of rare
words (*Hund anleinen*, 11 times, PMI 11.4) scores 169. LL answers "is
there an association at all", not "is it a bond". *Frau* is the most
frequent person noun in the news and *angreifen* takes any person or place
as its object, so all the frequent combinations of the two land in the
top ten. The same holds for *Mann angreifen*, *Polizist angreifen*,
*Frauen verletzen*, *Mensch töten*.

No other filter runs on these pairs (`PgCollocationStore.ts`,
`buildLabVerbPairsQuery`: only the LL order and `rn <= 10`). The adjacency
`MIN_LOG_DICE` of the other sections is not applied to lab pairs.

## Measurement: how widespread is it

30 headwords with lab pairs (17 nouns, 13 verbs; *schultern* has none, which
is itself a finding about rare verbs), the top ten per relation as the page
shows them (`/api/collocations/<word>` returns the same rows). I marked
every obj pair of all 30 lists (277 pairs) and nsubj and obl for nine of
them (90 + 90 pairs) by my own German judgement:

- **W (weak)**: a free combination; the verb fits any noun of the class and
  the noun any verb of the class (*Frau angreifen, Mensch töten, Auto
  verkaufen*), a corpus or parser artefact (*Auto zusammenstoßen, Frau
  verwaltigen* for *vergewaltigen*), or an event verb of news reports.
- **b (borderline)**: natural and typical, but a learner would not miss it
  (*Haus bauen, Frage haben, Weblink sehen*).
- **G (good)**: the verb is the one a learner has to know (*Entscheidung
  treffen, Fehler begehen, Alarm schlagen, Kaffee trinken*).

The marks are my judgement, not data. The user should veto any of them;
the appendix lists them in rank order so they can be redone.

### Weak share per headword, obj (what the page shows today)

| headword | shown | W | b | G | weak share |
|---|---|---|---|---|---|
| *verletzen* | 10 | 10 | 0 | 0 | 100 % |
| *Frau* | 10 | 9 | 1 | 0 | 90 % |
| *angreifen* | 10 | 8 | 2 | 0 | 80 % |
| *Mann* | 10 | 8 | 2 | 0 | 80 % |
| *Mensch* | 10 | 8 | 2 | 0 | 80 % |
| *Auto* | 10 | 4 | 2 | 4 | 40 % |
| *Haus*, *Hund*, *Kaffee*, *Zahn* | 10 each | 3 | 1-3 | 4-6 | 30 % |
| *Anschlag* | 9 | 2 | 2 | 5 | 22 % |
| *Entscheidung*, *Geduld*, *Kind*, *Polizei*, *sehen* | 10 each | 2 | 1-3 | 5-7 | 20 % |
| *Fehler*, *schlagen* | 10 each | 1 | 0-2 | 7-9 | 10 % |
| *begehen*, *fällen*, *Frage*, *geben*, *haben*, *machen*, *Rekord*, *stellen*, *treffen*, *trinken* | 5-10 | 0 | 0-3 | 5-10 | 0 % |
| *Schloss* (2 pairs), *pflücken* (1) | | 0 | all b | | 0 % |
| **all 30** | **277** | **73 (26 %)** | **43 (16 %)** | **161 (58 %)** | **26 %** |

nsubj (nine headwords, 90 pairs): 49 W (54 %), 19 b, 22 G; *Frau sterben,
sitzen, arbeiten, verlassen*, *Hund haben, leben*, *Mann kommen, fahren*.
obl (nine headwords, 90 pairs): 13 W (14 %), 23 b, 54 G; the prepositional
frames (*in Frage stellen, zur Verfügung stellen, sich in … verlieben*) are
mostly sound. So the problem is **obj and nsubj of person nouns and of event
verbs**; obl is not part of this increment.

### What separates weak from good (obj, 277 pairs; AUC = chance that a
random weak pair scores below a random good pair, 0.5 = no signal)

| signal | obj | nsubj | obl |
|---|---|---|---|
| LL (today's ranking) | 0.67 | 0.75 | 0.82 |
| logDice | 0.71 | 0.83 | 0.86 |
| PMI | 0.74 | 0.92 | 0.85 |
| noun share f/noun_freq | 0.75 | 0.80 | 0.84 |
| max(noun share, verb share) | 0.78 | 0.83 | 0.85 |
| pair_freq | 0.57 | 0.51 | 0.74 |
| passive share of the 3 examples | 0.54 | 0.52 | 0.45 |

Means, obj: PMI 4.9 (W), 4.5 (b), 6.7 (G); share of the noun's uses 4.7 %
(W), 18.6 % (G). Findings:

1. Today's ranking (LL) is among the weakest signals. Association strength
   relative to frequency (PMI) and the share the verb has of the noun's uses
   both beat it.
2. PMI alone fails on **light verbs**: *Kind bekommen* (PMI 2.2), *Frage
   haben* (1.7), *Geduld haben* (2.1), *Fehler machen* (4.1), *Möglichkeit
   haben* (2.6). The verb is frequent, so PMI is low, yet the noun is
   defined by that verb (*Fehler machen* is 25 % of all of *Fehler*'s object
   uses). The noun-share rescue (the verb carries >= 10 % of the noun's uses)
   restores these.
3. A **sentence-evidence rule** (examples that are passive news events,
   "wurde ... verletzt") does not separate at all: 14 % passive among the
   good pairs, 13 % among the weak ones (AUC 0.54). Dropped. (Heuristic of
   #95's `voice.ts`, over the stored 3 examples per pair.)
4. Noun breadth (how many verbs a noun has: *Mensch* 222, *Frau* 166, *Kind*
   160, *Mann* 153, against *Entscheidung* 65, *Rekord* 13) flags the
   person nouns but also *Haus* (89) and *Auto* (72) poorly; as an extra rule
   it removed 5 more weak and 2 more good pairs on top of the recommendation.
   Not recommended (see candidate C).
5. What no statistic removes: pairs that are both specific and free, i.e.
   *Motorradfahrer verletzen* (PMI 7.6, 32 % of the noun's uses),
   *Frau vergewaltigen*, *Frau belästigen*. They are news-event frames. The
   *verletzen* page keeps 7 of 10 such pairs after the recommended filter.
   That needs a lexical resource (is the noun a person?) and stays open.

## Candidates, tested on the same 277 judged obj pairs

All three are applied to the page's top ten (see "Cut first or filter
first" below). "Weak removed" is of 73; "good lost" is of 161; "b lost" of 43.

| | rule | weak removed | good lost | b lost | pairs kept of 277 |
|---|---|---|---|---|---|
| A | PMI >= 5 | 44 (60 %) | 36 (22 %) | 28 | 169 |
| A' | PMI >= 4 | 25 (34 %) | 18 (11 %) | 15 | 219 |
| B | logDice >= 8.5 | 42 (58 %) | 50 (31 %) | 28 | 157 |
| **C (recommended)** | **PMI >= 5, or the verb carries >= 10 % of the noun's uses** | **44 (60 %)** | **13 (8 %)** | **22** | **198** |
| C' | PMI >= 4.5, or share >= 10 % | 36 (49 %) | 10 (6 %) | 14 | 217 |
| C+ | C, plus person nouns with >= 150 verbs need PMI >= 6 | 49 (67 %) | 15 (9 %) | | 186 |
| D | passive share of the examples < 0.5 | 9 (12 %) | 15 (9 %) | 4 | 249 |

Grid over the two constants (PMI floor 4-6, share 5-20 %): the recommended
corner (5, 10 %) is the knee: raising the floor to 5.5 removes 6 more weak
and loses 6 more good; lowering the share rescue from 10 % to 5 % keeps 3
more weak pairs and saves 3 good ones. The constants come from my 30 headwords, so treat them as
tuned on a sample (see "left to the builder": a second sample).

**Recommended: C.** It is the only rule that removes weak pairs without
killing the light-verb collocations (*Fehler machen, Kind haben, Geduld
haben*), it needs two numbers the lab already has, and it is one `WHERE`.

### Cut first or filter first

A filter inside the ranking (before the ten best are taken) pulls pairs from
rank 11-30 into the list. I tried it on *verletzen, angreifen, Frau, Mann,
Mensch*: of the 26 pairs that moved in, about one was good (*Luftraum
verletzen*), about nine borderline, the rest weak or parse errors
(*gerasen, alkoholisieren, erkranken, fliehen, ertrunken*: intransitive
verbs and participles read as objects). So the filter runs **after** the cut:
the ten best by LL are taken as today, then the weak ones are hidden. Lists
get shorter; they do not get worse. This matches #60's "a word with no
pairs shows nothing in that section".

### False losses of C (13 of 161 good pairs, all of them judged)

*Geduld verlieren* (PMI 4.3, 7.3 %), *Haus abreißen* (4.7), *Haus sanieren*
(4.8), *Hund halten* (2.8), *Kind bekommen* (2.2, 234 uses), *Kind anmelden*
(4.2), *Rekord verzeichnen* (4.8), *Rekord verbessern* (4.2), *Rekord
einstellen* (3.3), *sehen Chance* (3.0), *sehen Grund* (3.4), *treffen
Maßnahme* (3.8), *Zahn ziehen* (3.6). The two that hurt are *Kind bekommen*
and *Chance sehen*: frequent verbs with a normal object. They stay findable
in the check (below).

### Weak pairs that survive C (29 of 73)

*verletzen*: Person, Fahrer, Motorradfahrer, Insasse, Polizist, Fahrerin,
Radfahrer; *angreifen*: Polizist, Beamte, Atomanlage, Boot; *Mensch töten,
helfen*; *Frau verwaltigen, belästigen, ermutigen*; *Mann anklagen,
auffallen*; *Auto beschädigen, zusammenstoßen, kollidieren*, and a few
others. The weak share of the 30 lists falls from 26 % to 15 %, not to 0.

### Before and after for the 30 headwords

Partners shown across obj + nsubj + obl (obl unchanged), and the weak count
in the obj list. Counts are computed from the lab's full export (the page
reads the same rows; the builder repeats this on the API, see Tests).

| headword | obj shown before | obj after | nsubj before | nsubj after | all partners before | after | obj weak before | obj weak after |
|---|---|---|---|---|---|---|---|---|
| Anschlag | 9 | 7 | 3 | 1 | 21 | 17 | 2 | 2 |
| Auto | 10 | 8 | 10 | 9 | 30 | 27 | 4 | 3 |
| Entscheidung | 10 | 7 | 10 | 4 | 30 | 21 | 2 | 0 |
| Fehler | 10 | 8 | 10 | 4 | 30 | 22 | 1 | 0 |
| Frage | 10 | 8 | 10 | 7 | 30 | 25 | 0 | 0 |
| Frau | 10 | 4 | 10 | 2 | 30 | 16 | 9 | 3 |
| Geduld | 10 | 6 | 1 | 1 | 14 | 10 | 2 | 1 |
| Haus | 10 | 2 | 10 | 4 | 30 | 16 | 3 | 0 |
| Hund | 10 | 7 | 10 | 3 | 30 | 20 | 3 | 1 |
| Kaffee | 10 | 5 | 2 | 1 | 13 | 7 | 3 | 0 |
| Kind | 10 | 4 | 10 | 2 | 30 | 16 | 2 | 0 |
| Mann | 10 | 4 | 10 | 2 | 30 | 16 | 8 | 2 |
| Mensch | 10 | 4 | 10 | 0 | 30 | 14 | 8 | 2 |
| Polizei | 10 | 9 | 10 | 7 | 30 | 26 | 2 | 1 |
| Rekord | 10 | 6 | 2 | 1 | 13 | 8 | 0 | 0 |
| Schloss | 2 | 2 | 0 | 0 | 2 | 2 | 0 | 0 |
| Zahn | 10 | 6 | 3 | 1 | 15 | 9 | 3 | 2 |
| angreifen | 10 | 4 | 10 | 8 | 30 | 22 | 8 | 4 |
| begehen | 10 | 10 | 4 | 0 | 15 | 11 | 0 | 0 |
| fällen | 5 | 5 | 2 | 1 | 7 | 6 | 0 | 0 |
| geben | 10 | 9 | 10 | 5 | 30 | 24 | 0 | 0 |
| haben | 10 | 10 | 10 | 7 | 30 | 27 | 0 | 0 |
| machen | 10 | 10 | 10 | 5 | 30 | 25 | 0 | 0 |
| pflücken | 1 | 1 | 0 | 0 | 1 | 1 | 0 | 0 |
| schlagen | 10 | 10 | 10 | 6 | 30 | 26 | 1 | 1 |
| sehen | 10 | 6 | 10 | 1 | 30 | 17 | 2 | 0 |
| stellen | 10 | 10 | 10 | 4 | 30 | 24 | 0 | 0 |
| treffen | 10 | 9 | 10 | 2 | 30 | 21 | 0 | 0 |
| trinken | 10 | 10 | 5 | 0 | 16 | 11 | 0 | 0 |
| verletzen | 10 | 7 | 10 | 2 | 30 | 19 | 10 | 7 |
| **total** | **277** | **198** | | | **717** | **506** (-29 %) | **73** | **29** |

Of the nsubj pairs in the nine judged lists the rule hides 40 of 49 weak
and 6 of 22 good (27 %): *Entscheidung anstehen, abhängen*, *treffen Zoll,
Sturm, Corona-Pandemie*. nsubj loses more good pairs than obj, but its weak
share is 54 %, so the net is positive (weak share 54 % to 26 %).

Whole table, not only the 30: of all 43,348 obj and 29,009 nsubj pairs the
rule keeps 43 % and 32 %. Of the pairs on noun pages (top ten per noun) it
keeps 66 % of obj and 50 % of nsubj. 186 of 7,964 nouns lose their whole obj
section (28 of them had five or more pairs) and 495 of 5,288 their nsubj
section. The user decided in #60 that a section may be empty.

## Goals

- *eine Frau angreifen*, *Frauen verletzen*, *Auto verkaufen* and their kind
  no longer show on the noun and verb pages as typical partners.
- No light-verb collocation is lost (*Fehler machen, Kind haben, Angst
  haben, Sorgen machen* stay).
- No new table, no new request, no extra memory: one filter in the lookup
  query and two columns.
- The numbers the filter uses are reproducible (export in the lab) and
  tunable without a re-export.

## Non-goals

- Not a semantic fix. Pairs that are specific but free (*Motorradfahrer
  verletzen*) stay; a lexical resource (person nouns) is a separate
  increment.
- Not the check ("Passt das zusammen?", #70/#74/#76). It reads the whole
  table and keeps doing so: *eine Frau angreifen* is correct German and the
  check should not call it wrong. Hiding a pair from the page is not a
  statement that it is incorrect.
- Not obl (prepositional) pairs: 14 % weak in the sample, 3 of 13 weak and 1
  of 54 good pairs would be touched.
- Not a re-ranking. LL still orders the list (changing it is a larger
  decision; #60 chose LL).
- Not a UI change, not new learner text, not a new storage of anything about
  a visitor.

## Anti-goals

- Hiding good pairs to make the numbers look clean. The false-loss list above
  is part of the decision.
- Tuning thresholds on the very 30 headwords and calling it validated (see
  Tests: a second sample).
- A hand-kept blacklist of headwords or pairs (it never ends and nobody
  reviews it).

## Approaches

**A. Filter in the lab export (a `weak` pair is not written).** Smallest app
change: the loader loads fewer rows. Rejected: the check reads the same table
and would answer "Nicht typisch" for correct German (*Mann festnehmen* is
fine); the thresholds are then fixed until the next 2-minute export and a
mis-set one deletes data. The lab already does this for `free_phrase_pairs`
(obl), where deleting is right because those pairs are never useful.

**B. Compute from sums inside the app's table (no lab change).** The marginals
can be approximated from `lab_verb_pairs` itself (sum of pair_freq per noun
and per verb). Measured: correlation with the true PMI 0.955, but the sums
cover only pairs with f >= 5 (the true noun frequency is on average 1.6x the
sum, the true verb frequency 2.2x), so the PMI is about one bit too high and the noun share is
inflated; at the matching threshold (PMI' >= 5) it removes 36 weak and loses
10 good against 44 and 13 for the exact numbers. It also needs a scan of each
verb's rows per request, or a loader step. Fallback only, if the lab export
cannot be re-run.

**C (recommended). Two exact columns, filter at lookup time.** The lab export
writes `pmi` and `noun_share` per pair, from the marginals it already holds;
the loader stores them in two new nullable columns; the lookup query hides
`obj` and `nsubj` rows failing the rule after the cut. The check and the
data stay whole; the rule can be tuned by changing two constants. Costs a
lab export (about 2 minutes), one migration, one loader change.

## Design

### Lab (`collocation-lab`, `src/colloc/export.py`)

`PAIRS_SQL` already selects from `pairs`; add `pairs.verb_freq,
pairs.noun_freq, pairs.total`. Two functions in `measures.py` (it has
`llr`, `log_dice`):

```python
def pmi(pair_freq, verb_freq, noun_freq, total) -> float:
    return math.log2(pair_freq * total / (verb_freq * noun_freq))

def noun_share(pair_freq, noun_freq) -> float:
    return pair_freq / noun_freq
```

`lab_verb_pairs.tsv` gets two columns after `pair_freq`: `pmi` (3 decimals)
and `noun_share` (5 decimals). The respelling merge in `export_pairs` (a
`Beamt`/`Beamte` pair: the better score wins) carries the winning row's
marginals along, so no exported row has a missing value. For an obl pair
`noun_freq` is the marginal of prep + noun, as in the lab's `pairs`; the app
does not use the columns for obl. The manifest lists the new header. Lab
tests: *Frau angreifen* gives PMI 3.19 and share 0.0078; a respelled pair
carries its winner's values.

### Database

Migration `022_add_lab_pair_association.sql`:

```sql
ALTER TABLE lab_verb_pairs ADD COLUMN pmi real, ADD COLUMN noun_share real;
```

Both nullable, no default: Postgres adds them without rewriting the table
(unlike `words`, see CLAUDE.md). Between the migration and the first reload,
and for any old TSV, the columns are NULL and the lookup shows the pair
(`COALESCE`), so the deploy order is not fragile. About 105,000 rows x 8
bytes = about 1 MB. `load-lab-verb-pairs.ts` reads the two columns, treats a
7-column header as the old format (NULL) and a 9-column one as the new, and
keeps its other checks (manifest, malformed-line limit).

### Lookup (`PgCollocationStore.ts`, `buildLabVerbPairsQuery`)

Keep the CTE as it is, take the ten best, then filter the shown set:

```sql
WITH ranked AS (
  SELECT ..., pmi, noun_share,
    ROW_NUMBER() OVER (PARTITION BY relation ORDER BY score DESC, verb, noun) AS rn
  FROM lab_verb_pairs WHERE ${match}
)
SELECT ... FROM ranked r LEFT JOIN lab_verb_pair_examples ex ON ...
WHERE r.rn <= ${PER_SECTION_LIMIT}
  AND (r.relation = 'obl'
       OR r.pmi IS NULL
       OR r.pmi >= ${MIN_PAIR_PMI}
       OR r.noun_share >= ${LIGHT_VERB_NOUN_SHARE})
```

`MIN_PAIR_PMI = 4.5` (first drafted as 5) and `LIGHT_VERB_NOUN_SHARE = 0.10` as named constants
with a comment pointing at this spec and #N. The `rn <= 10` is taken before
the filter on purpose; do not move the filter into the CTE. `noun_share` on
a verb page means the share of the *noun's* uses; for the verb-page
partner it is the same number (the pair's own noun), which is the intent:
*Fehler machen* survives on *machen* because *Fehler* is mostly *machen*.
Cost: a row-local predicate on at most 30 rows; `EXPLAIN (ANALYZE,
BUFFERS)` before and after for *haben* (the biggest verb) goes in the
decision.

### What the learner sees

Shorter lists, nothing new on screen. A section with no remaining pair does
not render (as today for a noun with no pairs). No text changes; the
Datenschutz page is unaffected (nothing is stored or measured).

### Anything on the frontend or API contract

None. `VerbNounPair` is unchanged. `score`/`frequency` stay LL and
pair_freq.

## Tests

- **Lab (pytest):** `pmi`, `noun_share` against the numbers above; a
  respelled pair keeps its winner's marginals; TSV header and manifest.
- **Database test (`lookupCollocations.dbtest.ts`):** (1) a pair with PMI 3.2
  and share 0.8 % is hidden on both the noun and the verb page; (2) PMI 2.2
  with share 22 % is shown (*Kind haben*); (3) NULL columns show the pair;
  (4) obl is never hidden by the rule; (5) **cut first**: 12 pairs, one
  weak inside the first ten and a good one at rank 11: the list has nine,
  not ten; (6) the check store (`collocationCheck.dbtest.ts`) still returns
  the hidden pair.
- **Loader test:** old 7-column TSV loads with NULLs; a new TSV loads the
  values; a malformed number counts as a malformed line.
- **Spot-check (CLAUDE.md, required):** after a real export and load,
  diff `/api/collocations/<word>` for the 30 headwords of the table above
  (obj, nsubj and obl partners) before and after, and compare the counts to
  that table. They should match up to the 2,072 respelled rows. Then **a
  second sample**: 15 other headwords (suggestion: *Kritik, Erfolg, Rolle,
  Rechnung, Ziel, Bett, Tür, Brief, lesen, öffnen, bezahlen, verlieren,
  Student, Lehrer, Hilfe*), marked before the thresholds are looked at; the
  rule passes if it removes at least half the weak and loses at most 10 % of
  the good pairs, else the constants are re-set and the user is asked.
- **Check unchanged:** `npm test` and the check dbtests green, and a `curl`
  of `/api/check` for *eine Frau angreifen* still answers as before.

## Deploy notes

Order: (1) lab export on the laptop; (2) copy the three TSVs and the
manifest to the VM as for any lab reload; (3) merge, run migration 022 and the
loader (`docker-compose --profile manual run --build loader`-style, the same
service as the lab pairs, `--build` as always); (4) rebuild and restart
backend (`up -d`). Because the columns are nullable and the lookup shows
NULL pairs, steps 3 and 4 can happen in either order and a failed loader
changes nothing a visitor sees. Verify with `/api/collocations/angreifen`:
*die Frau* is gone from the obj chips, *das Ziel* stays. Record the
before/after counts in the decision. No new service, memory or traffic.

## Open points for the user

1. **Thresholds.** PMI 5 and 10 % (recommended; 8 % of good pairs lost) or
   the gentler 4.5 and 10 % (6 % lost, 49 % instead of 60 % of weak
   removed)? **Answer (user, 2026-11-29): 4.5 and 10 %**, chosen after the
   second sample failed the good-lost bar at 5 (33 % of good obj pairs
   lost). At 4.5 the second sample loses 17 of 70 (24 %), still above the
   bar; the user accepted that knowingly. Figures in #102.
2. **Shorter lists are accepted?** *Frau* goes from 30 partners to 16 (obj 10
   to 4), *Mensch* nsubj to 0. A section can be empty (#60). The alternative
   is to keep ten by filling from rank 11+, which my test says brings in
   mostly weak and wrongly parsed pairs.
3. **Apply to nsubj too?** It removes more weak (40 of 49) but also more
   good (6 of 22) there. Recommended yes; obj only is the cautious variant.
4. **My marks.** The weak/borderline/good marks are mine. Please check the
   appendix, in particular *heiraten*, *festnehmen* (b), *Auto fahren* (G)
   and the verbs of the type *Mensch helfen* (W; the parser reads a dative
   object as obj).
5. **The residue** (*Motorradfahrer verletzen, Frau vergewaltigen*, 15 % of
   the shown pairs) needs a list of person nouns or a lexical resource.
   Worth a follow-up increment, or accepted?

## Left to the builder

- Name of the decision (next free number) and its measured before/after.
- The second sample and its marking (before looking at the rule's output).
- Whether the lab change is its own branch in `collocation-lab` (yes,
  recommended) and how the TSV format version is told apart (header line is
  enough).
- Fixing the two lemma errors seen on the way, if cheap, in the same export:
  `verwaltigen` (should be *vergewaltigen*; both exist, 31 uses on *Frau*),
  `groß<sos>iehen` (a tokenizer marker inside a lemma, 1 row, `Kind`), and
  inflected reflexive lemmas such as `sich ausbissen`. Not part of the rule.
- The same rule for the adjacency sections is out of scope (they have their
  own `MIN_LOG_DICE`).

## Appendix: reproduction

Scratch database `scratch_weak` in the dev Postgres (dropped after this
run). Tables: `lab` (the lab's `pairs` for dataset 7 joined with the LL run
scores, pair_freq >= 5 and LL > 0: `lab.csv`), `app` (the dev
`lab_verb_pairs`), `v` (both joined, with `pmi = log2(f*total/(fv*fn))`,
`ldice = 14 + log2(2f/(fv+fn))`), `shown` (the top ten per relation and
headword by `score DESC, verb, noun`, for noun headwords `noun = h`, for
verb headwords `verb = h OR verb = 'sich ' || h`), `marks`, `ex` (the
examples).

The obj marks in rank order (W weak, b borderline, G good), per headword:

```
nouns (partner = the verb):
Anschlag GGGbGWWGb   Auto GWGWGWGWbb      Entscheidung GGGGGGGbWW
Fehler GGGGbGGWGb    Frage GGGGGbbGGb     Frau WbWWWWWWWW
Geduld GWGGGGGbWb    Haus bbWWWGbGGG      Hund GWWGGbGWGG
Kaffee GGGGGbWWWb    Kind bGGbGWbGWG      Mann bWWWWbWWWW
Mensch WWWbWWbWWW    Polizei GGGGGGWGbW   Rekord GGGGGGGGbG
Schloss bb           Zahn GGWGGWGWbb
verbs (partner = the noun):
angreifen bbWWWWWWWW begehen GGGGGGGGGG   fällen GGGGG
geben GGGGGGGGGb     haben bGbGbGGGGG     machen GGGGGGGGGG
pflücken b           schlagen GGGGGGGWGG  sehen GGbbGGGWWb
stellen GGGGGbGGGG   treffen GGGGGGGGGG   trinken GGGGGGGGGG
verletzen WWWWWWWWWW
```

The rank order is the lists in `/api/collocations/<word>` (obj group). To
list one headword with its numbers:

```sql
SELECT rn, partner, f, ll, pmi, ldice, 100.0*f/fn AS noun_share
FROM shown WHERE relation = 'obj' AND h = 'Frau' ORDER BY rn;
```

and the rule under test over the judged set:

```sql
SELECT relation,
  count(*) FILTER (WHERE mark='W' AND NOT keep) AS weak_removed,
  count(*) FILTER (WHERE mark='G' AND NOT keep) AS good_lost
FROM (SELECT *, (pmi IS NULL OR pmi >= 5 OR 100.0*f/fn >= 10) AS keep FROM judged) t
GROUP BY relation;
```

## Appendix B: second sample, marked before the rule was run (build, 2026-11-29)

15 headwords the thresholds were not tuned on. The marks (same W / b / G
definitions as above) were made from the dev API's lists, **before** the
migration, the new columns and the filter existed on the dev database, so
the builder could not see PMI or noun share. They are the builder's German
judgement and the user should veto any of them. Rank order of the
`/api/collocations/<word>` list (obj, then nsubj), nouns with the verb as
partner, verbs with the noun:

```
obj
Kritik GGGGGbbGbb     Erfolg GGGGGbWGbG     Rolle GGGGbbWbGb
Rechnung GGGWGbbGbG   Ziel GGGGGWbGGG       Bett WGWGbbWG
Tür GGGGbGbWbG        Brief GbbGbbWbbG      lesen bbbGGbGbbG
öffnen GGbbGWbbbb     bezahlen GWGGGbbGWG   verlieren GbWGWGGbbG
Student GWGbbWWbWW    Lehrer bWbWW          Hilfe GbbGGGbGGb
nsubj
Kritik bWGGbGbGbW     Erfolg GGbbbbWbWW     Rolle GGGbWWbWWW
Rechnung GWbW         Ziel bWGWbWGbWb       Bett b
Tür GGGGbGWbbW        Brief bbGbbGWWWW      lesen bGbbbWWW
öffnen GGGGGWbbbb     bezahlen bbbbWbWbWb   verlieren GWbWbbbbWW
Student GWbWbWbWWW    Lehrer GWbWWWWWWb     Hilfe bGWbWWbWWW
```

Marks the builder is least sure of: obj *Erfolg ... bescheiden* (W, parser
artefact), *Rolle innehatten* (W, inflected lemma), *Rolle zudenken /
zukommen* (b), *Rechnung offenhaben* (W), *Bett verfügen* (W, "über ...
verfügen"), *Bett finden* (W), *Brief übergeben* (W), *Geld bezahlen* (W),
*Tür beschädigen* (W), *Studenten ausbilden / fördern / einladen /
unterstützen* (W, free combinations; some would call them b), *Lehrer
machen* (W); nsubj *Kritik werden / loben* (W), *Hilfe ankommen* (G),
*Student absolvieren* (W) and every nsubj verb of a person noun (*Lehrer
sagen / fragen*, W).
