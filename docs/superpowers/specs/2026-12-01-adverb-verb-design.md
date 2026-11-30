# Adverb + verb: "strikt ablehnen", "schmerzlich vermissen"

Status: approved by the user on 2026-12-01 with the changes under "Decisions of the user". Nothing is built.

## Why

A learner who knows *ablehnen, vermissen, empfehlen* still cannot say how
Germans strengthen them: *strikt* ablehnen, *schmerzlich* vermissen, *wärmstens*
empfehlen. No relation covers this. A verb page has only what stood directly
next to the verb in the 1M news corpus, so *vermissen* shows no adverb at all
and *entscheiden* shows *darüber, welcher, Muss, wer*. The fluency gap report
(section 5, item 5) names adverb collocations as the type with most learner
errors. German moves the adverb away from its verb (*lehnt das strikt ab*): only
46 % of the uses behind the new pairs are adverb directly before verb form
(measured), so a window cannot find the rest.

## Goals / non-goals / anti-goals

- **Goal:** a verb page has an "Adverbien" group with up to ten partners, each
  with its phrase and up to three sentences. The page of an adverb or
  adjective (*strikt, stark*) lists the verbs it goes with, from the same pairs.
- **Non-goals:** adverb + adjective (measured thin, below); the check (next
  increment, roadmap 2); negation; pronominal adverbs (*darauf*: the Rektion line).
- **Anti-goals:** no pair on a page that nobody has read; no ranking across LL
  and logDice; no parsing on the VM; nothing new stored about a visitor.

## Evidence (2026-12-01)

A throwaway script read the lab's three CoNLL-U files (news, wiki, web, 1M
sentences each): every `advmod` of a full verb, with the lab's own `verb_lemma`
(particle joined, "sich") and web boilerplate filter. 1,988,174 tokens, about
30 s per file on three processes, up to 1.3 GB RAM per process, laptop only.

**Rule R:** pair count >= 5, LL >= 15, PMI >= 2.5; no pronominal or interrogative
adverbs; a tag-ADV word only from a closed list of about 30 (*sehr, gern,
miteinander, kaum* ...); adverbial adjectives except about 70 connectors and time
words (*gleichzeitig, natürlich* ...). Top ten per verb by LL. Auxiliaries,
modals, *werden, sein, haben, bleiben* are out: their partners are predicatives
(*gerecht werden*).

**Before / after, real headwords** (before = today's API; after = rule R):

| Verb | Today ("Adjektive" / "Sonstige") | Rule R |
|---|---|---|
| vermissen | nothing | schmerzlich, sehr |
| entscheiden | darüber, selbst, dazu, welcher, Muss, letztlich, wer, zurück | bewusst, frei, endgültig, eigenständig, individuell |
| treffen | hart / dort | hart, regelmäßig (sich), tödlich, doppelt, zufällig, unvorbereitet |
| helfen | dabei (twice), da, wirklich | gegenseitig, gerne, sehr, einander, enorm |
| überzeugen | davon (twice) | fest, felsenfest, absolut, vollends; noise: qualitativ |
| empfehlen | dringend / Horoskop, daher (twice) | dringend, wärmstens, ausdrücklich, nachdrücklich, uneingeschränkt |
| kritisieren | scharf, heftig / wiederholt | scharf, heftig, öffentlich, stark, harsch, massiv |
| unterscheiden | voneinander | deutlich, voneinander, erheblich, stark, grundlegend |
| meistern, vernetzen | nothing / bestens, miteinander | *meistern* erfolgreich, gut, souverän; *vernetzen* eng, gut, bestens |
| umgehen | sparsam, verantwortungsvoll / Stress, Muss, indem ... | verantwortungsvoll, sparsam, offen, respektvoll, sorgsam |
| kündigen | fristlos / unterdessen, Merz, zugleich | fristlos, schriftlich, fristgerecht, außerordentlich |
| steigen | stark, deutlich, leicht / weiter, gleichzeitig, um | deutlich, stark, stetig, kontinuierlich, leicht, rasant |

**Blind sample.** Lists and cuts were chosen on 49 verbs. Then 40 other verbs
with >= 300 adverb tokens were drawn at random (seed 2026). Three are outside
the rule or empty (*sollen, werden, einholen*; *einholen* counts as an empty
answer). Claude judged every partner; no second reader.

| | Useful / shown | Precision |
|---|---|---|
| Today ("Adjektive" + "Sonstige", same verbs) | 44 / 104 | 42 % |
| Rule R | 164 / 201 | 82 % |
| Rule R, PMI >= 3 | 154 / 188 | 82 % |
| Rule R, PMI >= 3.5 | 141 / 167 | 84 % |

The PMI 3.5 rule read 90 % on the tuning verbs and 84 % here: a number cannot
carry this relation to 95 %. Noise is parser errors, homographs and free adjuncts (*weltweit
auslösen, ethnisch betrachten, kommend abbiegen, verletzt bringen*), which a
reader sees at once. Comparatives also need a written form (*näher bringen*, not
*nah bringen*).

**Simpler alternatives, measured.**
- *Loosen today's window query:* of the 164 useful pairs, 36 clear today's logDice
  floor; 55 clear a floor of 4; only 58 exist at >= 3 sentences with no floor.
- *The `adverbs` column already in the lab database:* only verbs with a noun
  argument, so it misses uses (*schmerzlich vermissen* 15 against 25, *dringend
  empfehlen* 54 against 94, *gut schlafen* 30 against 62), and its lemmas are broken
  (*dringen* for *dringend*). The written form must be read from the parse.
- *Adverb + adjective:* 30 random adjectives gave 47 partners in all, mostly
  degree words any adjective takes (*relativ, besonders*). Not worth it now.

**Reach.** 1,920 verbs, 6,790 pairs (8,717 without the top-ten cut), 870 verbs with
three or more. Of the 1,000 verbs with most adverb tokens, 936 get one or more and
740 three or more. On the top 200 verbs, 1,428 of 1,686 partners are not on the page
today and 79 verbs show none of theirs.

## Approaches

1. **Rule only** (S-M). 82 to 84 %: about one wrong partner in six. Fails "a wrong
   collocation costs more than a missing one". Rejected.
2. **A sentence-transformer or LLM scorer instead of reading.** More machinery, no
   labelled set to tune it, and the output needs reading to be trusted. Rejected for
   6,790 lines; worth reopening if the relation grows tenfold.
3. **A rule proposes, a committed file decides, as in #106 and #107 (recommended).**
   Size M-L; the reading is the cost (6,790 lines by Claude, 200 by the user).

## Design

1. **collocation-lab:** `colloc export-adverb-verbs` reads the CoNLL-U files (like
   `export-government`, no database) and writes candidates under rule R and up to
   three example sentences (the lab's GDEX scorer). Adverb = written form, except
   that a comparative or superlative maps to the lemma unless it is at least 70 % of the
   pair's uses (*näher*). Pair counts and both marginals come from the same scan
   (`database/CLAUDE.md` pitfall 4). A pair whose uses are >= 90 % bare participle
   (832 of 6,790) gets a participle phrase: *fest überzeugt*, *eng vernetzt*; a
   reflexive verb gets "sich": *sich regelmäßig treffen*.
2. **Review:** `database/reviews/adverb_verbs.tsv`, keep or drop per line; the loader
   refuses an unreviewed line. Candidates under the top ten of a verb are read only
   if a drop empties a slot and the rule still passes (8,717 in total at most).
3. **App data:** migration `027_add_adverb_verbs.sql`, two additive tables:
   `adverb_verbs(verb, adverb, phrase, score, pair_freq)`, primary key (verb,
   adverb), index on adverb; `adverb_verb_examples(verb, adverb, rank, sentence,
   adverb_surface, verb_surface)`. Own tables, as CLAUDE.md asks for a new relation.
   Loader `load-adverb-verbs.ts`, profile `manual` in **both** compose files.
4. **Backend:** port method `findAdverbVerbs(side, lemma)`; API field
   `adverbVerbs: { side, lemma, pairs } | null`. A verb page merges "sich" pairs as in #60.
   On a verb page with three or more reviewed pairs, the adjacency groups "Adjektive"
   and "Sonstige" are left out (as #60 did for nouns; 42 % useful against a reviewed
   list). With one or two, only duplicates are left out. The check's data is untouched.
5. **Frontend:** group "Adverb + ablehnen" after the verb-noun groups, jump pill
   "Adverbien"; on an adverb page "strikt + Verb". Existing `PartnerChips`,
   `ReadingPanel`, `SpokenLine`; weight = LL inside this group (#91). No new look.

## What the learner sees

    Adverb + ablehnen                                          10
    strikt  kategorisch  entschieden  vehement  dankend  einstimmig ...
      strikt ablehnen                                   [speaker]
      Der Großteil lehnt das strikt ab.

## VM cost

Measured on the laptop in temp tables: 1.2 MB + 4.3 MB for the 6,790 pairs and 18,491
sentences (database today: 1,388 MB). The page query is an index scan, 35 buffers,
0.07 ms warm (*steigen*, EXPLAIN ANALYZE BUFFERS). One more query per verb page;
no new process. Not measured: the VM itself, the page query inside the app,
the reverse side for *stark* (133 pairs).

## Acceptance

1. **Review gate (user), before anything is in the app:** 200 random kept lines with
   one sentence (seed 110), >= 190 right. Below that, stop and show the numbers.
2. 20-verb spot-check through the API before/after (the table above plus *regnen,
   schlafen, warnen, arbeiten, beeinflussen, lernen, sich engagieren, bringen*).
3. Verb-noun groups, Rektion, forms and every check answer identical to before.
4. Screenshots at 360 and 1280 px, light and dark (*ablehnen, vermissen, strikt*).

## Tests

Lab: split particle (*lehnt ... strikt ab*), reflexive, participle adverb
(*dringend*), comparative (*näher*), PROAV dropped, participle phrase, marginals.
App: loader refuses an unreviewed line and a bad column count; `dbtest` for both
sides and the "sich" merge; section suppression at 0, 2 and 3 pairs; jump pill,
heading, chip weight.

## Deploy notes

Pull; build `migrate load-adverb-verbs backend frontend` with `--profile manual`; run
`migrate` (027); copy `data/adverb_verbs.tsv` and `data/adverb_verb_examples.tsv`
(checksums in the build report; the review file is in the image); load; then
`up -d --no-deps backend frontend`. The load precedes the restart. Way back: the old
image; the tables can stay. No Datenschutz change.

## Risks

- The judgements are one reader's. The gate is the check on that.
- Examples are news-heavy; 126 of 6,790 pairs have no clean sentence and are dropped.
- *gefallen* parsed as *fällen* (*gut fällen*, 121) shows frequent noise is possible:
  review order is by LL, so the worst errors are read first.
- A corpus change means reviewing new candidates; earlier verdicts stay.

## Decisions of the user (2026-12-01)

These override the text above where they differ.

1. Approach 3: Claude reads every candidate line first.
2. Gate: the user reads 200 random kept lines (seed 110), >= 190 right, before
   anything is in the app.
3. **Replacing "Adjektive" and "Sonstige" is not approved yet.** Until it is, both
   groups stay and only duplicates are left out. The user decides after seeing
   before/after pages for about 20 verbs (the acceptance 2 list).
4. **The adverb side is not approved yet.** Measure its query first (*stark*, 133
   verbs, EXPLAIN (ANALYZE, BUFFERS)); the user decides on the numbers.

## Left to the builder

Names, column order, the exact drop lists (start from the probe's, in
`2026-12-01-adverb-verb-probe/filt.py`; it imports `rank.py` there and is kept as a record, not run), the minimum shown on the adverb side.
