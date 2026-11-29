# Feste Wendungen: a mark on article-less verb + preposition + noun units

Status: draft for approval
Date: 2026-11-29
Mode: propose (product-builder). Not built.

## Why

A verb page lists prepositional partners as chips (*stehen: zur Verfügung,
im Mittelpunkt, im Fokus*). A learner cannot tell from the chip which of
them are fixed units that must be learnt whole (*zur Verfügung stehen, in
Kraft treten, in Anspruch nehmen, ums Leben kommen, in Betracht ziehen,
außer Acht lassen*, the Nomen-Verb-Verbindungen of the B2/C1 exams) and
which are free adjuncts (*im Land, im Ort*). The gap report
(`docs/collocation-fluency-gap-report-2026-09-08.md`, section 6) wanted a
"feste Wendung" flag and found no clean signal; the corpus-opportunities
report (branch `docs-feature-corpus-opportunities-2026-11-29`, candidate 3)
found one: a two-token prepositional phrase (preposition or contraction plus
a bare noun, no article), frequent enough, minus a short stop-list.

Why it ranks first now (`docs/roadmap.md`): item 1 (Wortfamilie) is built
(#104). This is the next open item, it is size S, it needs no gate, no
migration and no new request, and it is a mark on words every verb page
already shows.

## Measured on the dev database (2026-11-29)

`lab_verb_pairs`, relation `obl`: 33,268 pairs, 16,504 with a two-token
`phrase_noun`. At `pair_freq >= 40`, the top lines per verb for 18 verbs
(*stehen, stellen, kommen, nehmen, bringen, setzen, treten, halten, gehen,
ziehen, geben, legen, fallen, geraten, lassen, machen, sorgen, liegen*):

- Real units: *stehen/stellen zur Verfügung, kommen zum Einsatz / ums Leben /
  in Frage, treten in Kraft / in Erscheinung / außer Kraft, nehmen in Anspruch
  / in Kauf / zur Kenntnis, setzen unter Druck / in Szene, geraten in
  Vergessenheit / unter Druck, bringen zum Ausdruck / unter Kontrolle,
  lassen im Stich / außer Acht, legen auf Eis / ans Herz, halten am Laufen /
  in Atem, ziehen in Betracht / zur Rechenschaft, fallen zum Opfer / ins
  Gewicht, sorgen für Aufsehen*.
- Noise the rule alone lets through: units (*liegen bei Prozent, bei Euro*),
  time (*geben seit Jahren, treten am Januar*), generic place nouns (*geben
  im Bereich, im Land, liegen im Bereich, auf Platz, halten im Stil*), and a
  discourse phrase (*geben zum Beispiel*).
- The earlier report counted 734 pairs over 190 verbs after a stop-list
  (883 before) and about 85 % real units in the top five of 20 verbs, 65 %
  without the stop-list. The builder re-measures the final rule and writes
  the table of 20 verbs into the decision (see Tests).

## Goals

- On a verb page, a prepositional chip that is a feste Wendung is marked as
  one, in German, in a way a screen reader and a colour-blind learner also
  get.
- The rule and its stop-list are one reviewable domain module, tested like
  `governedPrepositions.ts` (#99).

## Non-goals

- A browse page "Feste Wendungen" listing them by verb. It is the natural
  second increment (roadmap: size M) once the mark shows the rule holds up in
  use; it needs its own route, the examples and a sort order.
- "Feste Wendung" in the check verdict (#76). A hit could say it later, from
  the same function; not in this increment.
- Phrases with an article (*in der Kritik stehen*), and verb + object units
  (*Rücksicht nehmen*): different rules, different evidence.
- Glosses, translations, a claim of idiomaticity in a linguistic sense. The
  mark means "usually written as this fixed phrase", nothing more.

## Anti-goals

- No new table, migration, loader or extraction (see approaches).
- Do not change which chips appear, their order or their size (Gewicht,
  #103); LL still ranks, the mark only labels. (If the labelled-row option is
  taken below, order inside the obl group changes; that is the one place the
  builder must show before and after.)
- No colour as the only signal (#63 and #86 colours already carry word class).

## Approaches

**A. A rule in a domain module, at request time (recommended).**
`backend/src/domain/festeWendung.ts`: `isFesteWendung(pair)` over fields the
store already returns (`relation = 'obl'`, `phraseNoun` is exactly two
tokens, `pairFreq >= MIN_PAIR_FREQ` (40), the noun not in a stop-list
`Set`). The use case adds a boolean `fest` to each prepositional pair. Zero
migration, zero VM cost beyond a string test on at most 30 pairs per group,
and the stop-list sits in code next to a comment saying how it was found, the
way `NOT_REKTION` in `governedPrepositions.ts` does (#99). Reviewable in a
diff, fixable in one line when a learner finds a bad one.

**B. A reviewed `fest_wendungen` table built offline.** One row per phrase
(about 750), loaded like #104's compounds. Best if the list must be curated
phrase by phrase (adds the good ones the rule misses, removes the bad ones).
More machinery (export, loader, migration 024) for a list the rule already
gets about 85 % right. Take it only if the spot-check shows the rule plus
stop-list cannot reach a clean enough list, or when the browse page comes.

**C. The mark in the frontend only.** Rejected: the stop-list and the
frequency floor would live in the browser, and the check could not share them.

Recommendation: A. The browse page, if built later, can move to B then.

## Design

### Backend

- `domain/festeWendung.ts`:
  `export function isFesteWendung(p: {relation; phraseNoun; noun; pairFreq}): boolean`.
  Rule: obl; `phraseNoun` has exactly two space-separated tokens; the first
  token is a preposition or contraction (the lab's own `prep` plus the
  contractions *zur zum im ins am ums beim vom ans aufs fürs*, so a
  leading-article phrase never matches); `pairFreq >= 40`; the noun is not in
  `NOT_A_WENDUNG`.
- `NOT_A_WENDUNG`: units (Prozent, Euro, Dollar, Million, Millionen, Jahr,
  Jahre, Jahren, Uhr, Mal, ...), weekdays and months, directions (Norden,
  Süden, ...), generic place and scope nouns (Bereich, Land, Ort, Stil,
  Platz, Stadt, Region, ...), and *Beispiel* (discourse, not a unit). Start
  from the 883 candidates at `pair_freq >= 40`, sorted by noun, and cut by
  hand; keep the list under about 120 entries, each a lemma.
- The pair DTO in `@collocations/types` gets `fest?: true` (absent when
  false, so JSON for other pairs does not grow). The `sich` rows (#93) are
  unaffected: the rule looks at the preposition phrase, not the verb.

### Frontend

- `VerbNounPairs.tsx` passes the flag to the chip. Two ways to show it;
  recommended one first, the builder shows both at 360 px and desktop before
  the user picks:
  1. **A labelled row** "Feste Wendungen" in the prepositional group, using
     the existing subgroup mechanism of `PartnerChips` (#93): flagged chips
     first, then the rest. Teaches the concept in words, needs no new
     component, accessible (`role="group"` with its label). Cost: it changes
     chip order inside the group; combined with the *sich* sublabels (#93) a
     verb can have both, so a label is `sich` x `Wendung`; the builder must
     decide whether to prefer one row per flag or drop the *sich* split for
     prepositional pairs. If this gets tangled, take option 2.
  2. **A small mark on the chip**: the text "Wendung" in the chip's corner,
     in the muted ink, plus `aria-label` "feste Wendung". No reordering.
- The open chip's panel header says "feste Wendung" next to the phrase, so
  the mark is also readable once a learner has opened it.
- No new colour, no icon font. German text only: "Feste Wendungen",
  "feste Wendung".

## Tests

- `festeWendung.test.ts` (unit, `npm test`): *zur Verfügung* in; *in Kraft*
  in; *bei Prozent* out (stop-list); *am Januar* out; *geben zum Beispiel*
  out; *in der Kritik* out (three tokens); *in Verbindung* at pair_freq 39
  out, at 40 in; a non-obl pair out; every stop-list entry is a plain
  lowercase-initial-free lemma (guards typos).
- A use-case test through the `LookupCollocations` port (#67, `*.dbtest.ts`):
  the verb *stehen* returns `fest` on *zur Verfügung* and not on *im Land*.
- Frontend: a test of the chip mapping (flag in, label or mark out), as
  `sichSplit` is tested.
- **Linguistic spot-check (CLAUDE.md, required).** For *stehen, stellen,
  kommen, nehmen, bringen, setzen, treten, halten, gehen, ziehen, geben,
  legen, fallen, geraten, lassen, machen, sorgen, liegen* and two more the
  builder picks, list the top five flagged chips per verb before (none) and
  after, mark each real unit or noise, and put the counts in the decision.
  Bar: at least 80 % real units in the flagged top five; any verb page where
  fewer than half are real is named, and its noise added to the stop-list or
  accepted in writing.
- Also confirm on 5 verbs that nothing a learner relies on lost its chip (the
  mark changes no list unless row option 1 is taken, then only order).

## Deploy notes

No migration, no loader, no VM resource. Backend and frontend deploy
together (the frontend reads the new field, tolerating its absence). Verify
on production with `curl .../api/lookup/stehen` (field present on *zur
Verfügung*) and one screenshot of the verb page at 360 px.

## Left to the builder

- The exact stop-list contents and `MIN_PAIR_FREQ` (40 is measured; check 30
  and 60 on the 20 verbs and keep 40 unless one is clearly better).
- Whether plural-only nouns (*seit Jahren*, *vor Herausforderungen*) are
  excluded: *vor Herausforderungen stellen* is a real unit, *seit Jahren* is
  not; the stop-list decides, not a singular rule.
- Which of the two display options, after seeing both rendered; and the
  *sich* interaction if row option 1.
- Wording of the mark in the panel, in the app's tone.

## Questions for the user

1. Mark on the chip, or a labelled row "Feste Wendungen"? (Recommended: row,
   with the chip mark as fallback.)
2. Is the browse page wanted next, so the builder prepares the rule for
   approach B, or is the mark alone enough for now?
