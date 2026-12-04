# Deepening design: loading, word page, word class, relations

Status: agreed with the user 2026-12-01 (30 questions). Terms: `GLOSSARY.md`.
Order: usage-kind fix, production repair, 1, 2, 4, 3. One branch each, a fresh reviewer
before each merge, a stop for the user's go after each. Adverb + verb's app phase follows 1
and 2; nothing here is deployed before the repair.

**Safety line:** no visible change except the announced group count (2), no API change.
Exceptions go to the user first.

## 1. Table loading

- One corpus load builds a **fresh database**: migrations, the 15 corpus tables, then the
  other sources from `data/` and `database/reviews/`. Only `usage_counts` is carried over. It counts as
  finished only when every step and check passed. The order is code.
- Corpus tables: words, collocations, sentences, collocation_examples, word_pos,
  word_lemmas, word_dominant_lemma, lemmas, lemma_frequency, lemma_dominant_pos,
  lemma_adjective_shares, lemma_collocations, verb_prepositions, adjective_attributes,
  adjective_attribute_examples. Compounds derive from the lemmas: a load says they are stale.
- Full loads run on the laptop only; production gets a dump and a swap. The table loaders
  (lab, forms, compounds, word prepositions) still run on the VM and move onto the shared
  module one commit each, same rows by hash.
- An additive table records the package and the checksums of its files.
- A malformed row, or one whose word or lemma is missing, stops the load unless the source
  has a written, measured limit.
- Proof before the old code goes: a full 1M load equals today's dev by row hash, generated
  ids compared by text. Then the old scripts, the #111 guards and their compose services go.
- Supersedes the operator TRUNCATE (#54, #56) and part of #111: new decision. Why it is
  needed: after `TRUNCATE words ... CASCADE`, `lemmas` and `lemma_collocations` survive (no
  foreign key reaches them), so #111's mix can recur with every guard green.

## 2. Word page groups

- The frontend derives one list of groups from today's response (order, headings, counts,
  which chip is open) and `Word.tsx` renders by walking it.
- Every listed group is announced, compounds included. Compounds do not count for "any
  partners" and "thin page".
- Reflexive pairs use the API's `reflexive`, not the chip text (compare all pairs first).
- Tests describe the finished page for about 10 trimmed dev responses; they replace the 28
  tests of the five helpers, each moved or named obsolete in the commit. Screenshots before
  and after on about 10 words.
- #66, #83, #87, #90, #91 and #93 hold.

## 4. Word class

- The page asks for 80 % dominance, suggestions do not. Both stay, with the reason written
  down and the adjective rule and thresholds in one place. Measured on dev (frequency >= 20):
  suggestions name a class for 1,401 nouns, 1,292 names, 344 adjectives and 311 verbs the
  page calls "Sonstige" (*wohnen, böse*): a roadmap question, not this refactor.
- `pos IN ('ADJ','ADV')` in the suggestions goes (it changed 0 lemmas on dev); a test holds
  both readers to the same adjective rule.

## 3. Relations

- The four verb-noun relations only. Traits in one place per side (server: wording, usage
  kind; page: headings, order), sharing only the names; a missing trait does not compile.
- If traits make the check harder to read, the check is left out.
