# Frontend UI audit: `/wort/treffen` (2026-11-28)

Scope: `frontend/src` on `main` after #84-#89 (reading panel, Netz, Farbfelder,
Ankunft, jump strip, suggestions). Centre of the audit: `/wort/treffen`, a verb
headword, as a learner uses it. The standard set (`/`, `/wort/Entscheidung`,
`/wort/Frage`, `/wort/Bundesverfassungsgericht`, the check card, an unknown
word) was rendered too and is only mentioned where it differs.

Method: dev stack up (`localhost:5173`), headless Chrome over the DevTools
protocol at 360 and 1280 px, light and dark (`prefers-color-scheme`), full-page
screenshots plus measurements (overflow, target sizes, live regions, headings).
The API response for `treffen` was read to check what the page is built from.
WCAG contrast was computed from the `index.css` tokens (oklch to sRGB).
Screenshots: `.../scratchpad/a5/treffen-{360,1280}-{l,d}.png` and
`click-360-{l,d}.png` (not in the repo).

Not re-proposed: #84 reading panel, #85 Netz, #86 Farbfelder, Ankunft, #87 jump
strip, #88 suggestions. Earlier unapproved proposals #4 Beleg and #5 Eine Serife
are not repeated; Beleg is touched once below because `treffen` makes its need
concrete (defect 1).

## Direction

- **For:** a learner who looks up a word, scans its partners, reads one sentence
  and decides whether a phrase is right.
- **Personality:** calm, precise, bookish.
- **After a week they remember:** colour is word class (blue noun, orange verb,
  green adjective), and the serif is German you can trust.
- **References (borrow / avoid):**
  - *DWDS* (word profile): borrow showing the inflected forms right under the
    headword; avoid its density, which is unreadable on a phone.
  - *Linguee*: borrow the example sentence with the searched words marked; avoid
    its unvetted, mixed-quality hits that teach nothing about reliability.
  - *Wiktionary (de)*: borrow numbered senses for a polysemous verb; avoid the
    wall of text.
  - *Reverso Context*: borrow the instant "word in a sentence" proof; avoid ad
    clutter.
  - *Collins Dictionary "Word Sketch"* style collocation lists: borrow grouping
    by grammatical pattern; avoid statistics shown as raw numbers.
  (From knowledge of these products; no external requests were made, #72.)

Taste test at 360 px: the first screen is a calm blue card with pill chips and a
big serif phrase. The tinted spine cards and the orange/blue word marks in the
sentences are specific to this app; the chip rows alone could belong to any
shadcn app. What is still generic: the headword is black like any h1, and the
page says nothing that is true only of verbs.

## What `/wort/treffen` is (data seen)

30 pairs in three groups of 10 (obj 10, obl 10, nsubj 10), then one adjective
(*hart*) and one "Sonstige" word (*dort*). `treffen` has four senses mixed in
those groups:

| Sense | Examples on the page |
|---|---|
| etwas beschliessen (light verb) | Entscheidung, Vereinbarung, Regelung, Maßnahme |
| sich treffen (meet) | sich zu einem Gespräch, sich mit Freunden, Vertreter (sich), Mitglied (sich) |
| hitting | ins Schwarze, ins Tor, am Kopf, die Kugel, der Nerv |
| affecting | der Sturm, die Corona-Pandemie, der Zoll |

The page does not separate these. Forms attested in its sentences:
*treffen, trifft, traf, trafen, getroffen*. Page height: 2075 px at 360,
1308 px at 1280. No horizontal overflow in any of the 28 renders
(`scrollWidth` = `clientWidth`).

## Defects (ranked by learner impact x confidence)

### 1. Some phrases and sentences shown as models are wrong for the verb (product-builder, not fixable in CSS)

Page: `/wort/treffen`, both viewports.
- The obl chip *von einer Kugel* opens the phrase **"von einer Kugel treffen"** in
  24 px serif. All three sentences are passive (*von einer Kugel getroffen
  wurde*); the phrase is not German a learner should copy.
- The subject chip *der Sturm* opens with "Der neue **Stürmer** Emil Holten traf
  fünf Mal." (a footballer, not the storm) as its first sentence.
- *auf den FC* is a fragment of a club name.
Learner sees a confident reading panel under each. A learner cannot tell a good
pair from a data artefact, which is the "trust" part of the app's job.
Cause: phrase building and example selection (backend/loader), not
`frontend/`. Frontend part: `ReadingPanel.tsx:7` gives every phrase the same
authority. Fix: report to product-builder (candidates 1 and 2 below). Frontend
size: none until the data says which phrase is passive or uncertain. **Size: M
(product-builder).**

### 2. Tapping a chip shows its sentences far below the tap

Page: `/wort/treffen`, 360 px. `PartnerChips.tsx:30-50` puts the panel after the
whole chip row. Measured: tapping *der Vertreter (sich)* at y = 1530 opens its
panel at y = 1846, 316 px lower; the panel is 442 px tall. On a phone the learner
taps and the answer starts a third of a screen away, after four more rows of
unrelated chips; with a second group open the page doubles in length. The open
chip and the panel have no visible link except the colour.
Fix: after opening, if the panel's top is below the viewport middle,
`scrollIntoView({block:'nearest'})` with reduced-motion respected; stronger fix
is to render the panel right after the row that holds the open chip (needs a
row-aware layout). **Size: S (scroll) / M (row-aware).**

### 3. Two single-chip cards take 10% of the page

Page: `/wort/treffen`, 360 px. *Adjektive* (*hart*) and *Sonstige* (*dort*) are
two full cards, about 105 px each, 10% of the page, for one chip each; the jump
strip gives them pills "Adjektive 1" and "Sonstige 1". *dort* is a function
word; its sentences are filler. Cause: `CollocationList.tsx:60-79` renders every
section as its own card. Fix: sections with at most 2 chips share one card
headed "Weitere" with chips in their own class colour; keep a pill. **Size: M**
(touches `jumpGroups.ts`, which builds one pill per card).

### 4. "(sich)" is unexplained and carries the biggest sense split on the page

Page: `/wort/treffen`, subject group, both viewports. Four chips end in
"(sich)": *der Vertreter (sich)*, *das Mitglied (sich)*, *die Gruppe (sich)*,
*der Teilnehmer (sich)*. It is plain text inside the chip, not muted like the
article (#69), and not explained anywhere. An A2 learner reads "der Vertreter
(sich)" as noise. Same on any reflexive verb (*sich stellen* on `/wort/Frage`).
Cause: the chip text comes from the backend (`chip`), `VerbNounPairs.tsx:104-113`
renders it as one string. Fix (small): muted, smaller "sich" like the article.
Fix (full): signature move 3. **Size: S.**

### 5. Verb page gives no verb forms, although the sentences show five

Page: `/wort/treffen`. A learner meeting *traf* or *getroffen* in the sentences
has nowhere to see that this is the verb they looked up; the irregular forms
(*trifft, traf, getroffen*) are the first thing A2-B1 learners need from a verb
page. The forms are in the response (`searchWord` of the examples: *treffen,
trifft, traf, trafen, getroffen*). Cause: `Word.tsx:150-161` shows only "Verb".
Fix: signature move 1 (frontend, attested forms); labelled forms are a
product-builder candidate. **Size: S.**

### 6. Jump strip names do not match the cards on verb pages

`/wort/treffen`: pills read "Substantive 10", "mit Präposition 10", "als Subjekt
10", but the cards are headed "Substantiv + treffen", "Präposition + Substantiv
+ treffen", "Substantiv als Subjekt". The first pill ("Substantive") is the
object group, so a learner who taps it cannot tell it from "als Subjekt"
without reading both cards. Cause: `jumpGroups.ts:32-36` (`labels`). Fix:
"Objekt", "mit Präposition", "als Subjekt" on verb pages (nouns pages keep
"Verben"). **Size: S.**

### 7. Unselected chips are separated from the card by a 1.3:1 border

`/wort/treffen`, light. Chip border (`color-mix` of `--pos-c` and `--border`)
against the tint measures about 1.34:1, and the white chip fill against the
tint is about 1.07:1. The text and the pill shape carry the affordance, so this
is not a hard AA failure, but WCAG 1.4.11 asks 3:1 for the component's visible
boundary when text alone does not identify it as a control. Fix: chip border at
`--pos-c` 55% mix (aim 3:1 on the tint). **Size: S.**

### 8. Small items

- Inline links in the check hint and home text ("Fragen beantworten", "eine
  Entscheidung machen") are 17 px tall (inline links are exempt from the 24 px
  target rule, but are the only way into the check on a phone). **S.**
- At 1280 px all 30 chips are 32 px tall (above 24 px; 44 px only on touch).
  Fine as is.

## Signature moves (ranked memorability x learner value / cost)

### 1. "Formenzeile": the headword in its word-class colour, with its forms

**Learner sees.** On `/wort/treffen`, 360 and 1280, `treffen` is set in the verb
orange (`--pos-verb`, 5.07:1 on white, 10.3:1 on the dark ground), and below
it one quiet serif line in muted ink: *trifft · traf · trafen · getroffen* (the
forms found in the page's sentences, without *treffen* itself, in order of
frequency of appearance). Noun pages get the noun blue and the article, as now;
the colour code the sentences teach (blue noun, orange verb) is now also on the
headword. The line is hidden when no pair has an `examples[].searchWord` that
differs from the headword.
**First 5 seconds.** The first thing on the page, at 36 px, changes colour from
black to the same orange the learner will see on every verb in the sentences,
and the forms answer "was heisst das als traf?" before they scroll.
**Files.** `Word.tsx` (h1 colour, forms line), a new `lib/verbForms.ts` with test,
`index.css` (`type-forms`). **Size: S.**
**Cost.** 0 KB, no request, a few lines of derived state. Colour only for
nouns and verbs; other headwords stay foreground.
**Supersedes.** #63 (quiet colour: colour only in the words of a sentence) and
the part of #82 that sets headings in the foreground colour. **Needs user
decision.** Honest limit: the forms are only the ones attested in 90 sentences,
not a conjugation table, so the line says "In den Sätzen:" in a small label;
labelled forms (*er trifft, er traf, hat getroffen*) are product-builder
candidate 3. Single-page-type change (verb pages), typography + colour.

### 2. "Gewicht": chip strength is visible, so *Entscheidung* is not just another chip

**Learner sees.** `/wort/treffen`, object group, 360 and 1280: each chip carries
a 3 px bar along its bottom inner edge in the card's class colour, as wide as
the chip's share of the group's strongest pair on a log scale. *die
Entscheidung* (LL 11731) fills its chip; *die Vereinbarung* (926) is at 73%;
*die Vorsorge* (335) at 62%. The rest of the page is unchanged; unselected chip
and open chip both show it (open: in the background colour). A learner learns
from one glance that *Entscheidungen treffen* is *the* collocation and *den
Nerv treffen* an idiom with real but lesser weight.
**First 5 seconds.** The chip row stops looking like ten equal tags; the
ranking that has always been there (#60) becomes visible without a number.
**Files.** `PartnerChips.tsx` (optional `weight` per chip), `VerbNounPairs.tsx`
and `CollocationList.tsx` (pass `score` / `cooccurrence`), `index.css`
(`.chip-weight`). **Size: S.**
**Cost.** 0 KB, no request: `score` is already in the response
(`types/src/index.ts:37`). Scores are normalised per group only, never across
groups, and LL and logDice are never compared (CLAUDE.md terms): the bar's
`aria-hidden`, and `title`-free. For `cooccurrence` sections use `significance`
the same way, within the section.
**Supersedes.** None. Adds a meaning to what #60 ranks; log it as a decision.
Different kind from move 1: data-visual, a component change on every page, but
it is only felt on a page with a dominant pair like `treffen` (12.7x between
first and second).

### 3. "Mit sich / ohne sich": the one sense split the data already allows

**Learner sees.** `/wort/treffen`, subject and prepositional groups, 360 and
1280: inside the card the chips are split by a hairline and two tiny serif
sublabels: **sich treffen** (*Vertreter, Mitglied, Gruppe, Teilnehmer*; *zu
einem Gespräch, mit Freunden, zu einer Sitzung*) and **treffen** (the rest).
"(sich)" is dropped from the chips, the sublabel carries it. The open phrase
keeps the "sich" in its text. The reflexive group comes second, so the dominant
sense, not the meeting sense, still leads. The split exists only where a group
contains both kinds (it never appears on noun pages or *Frage*'s non-reflexive
groups).
**First 5 seconds.** A learner who looked up *treffen* to say "wir treffen uns"
finds the page has two clear answers, and "(sich)" stops being noise.
**Files.** `verbNounGroups.ts` (split by `chip` containing "(sich)" or starting
with "sich "), `VerbNounPairs.tsx`, `index.css`. **Size: M.**
**Cost.** 0 KB, no request, ~40 lines and a test. Honest limit: it separates
*sich treffen* (meet) from the rest, not *hit* from *affect* from *decide*;
those need sense labels from the product-builder (candidate 4), and this
move's markup is where they would plug in. Supersedes the chip text of #69
("(sich)" inside the chip) and #60's single ranked row per group; **needs user
decision** on the second.

Ranking: 1 (5 s, S, 0 KB, but needs a decision on colour), 2 (S), 3 (M, the
most useful for `treffen`, the most to build).

## Candidates for the product-builder (not built here)

1. Passive/agent phrases: *von einer Kugel treffen* should read *von einer Kugel
   getroffen werden* (or be dropped).
2. Example selection can pick a different lemma (*Stürmer* under *der Sturm*);
   an example must contain the pair's own lemma.
3. Return labelled forms for a verb headword (*er trifft, er traf, hat
   getroffen*) so the Formenzeile can drop "in den Sätzen".
4. Sense labels per pair for polysemous verbs (*treffen, stellen, machen*): even
   a 3-value `sense` field.

## Checked and fine

- No horizontal overflow at 360 or 1280, any page (28 renders), including the
  long compound.
- Live regions: loading `role=status`, polite arrival announcement,
  `role=alert` on error; the h1 is the headword and takes focus after a
  lookup. Heading order h1, h3 (cards), no skipped level problem for readers
  that treat cards as sections.
- Contrast from tokens: verb text 5.07:1 on white, 4.57:1 on its tint; noun
  5.94:1; muted article 4.73:1 on white, 7.6:1 dark; open chip text 5.94:1
  (light), 10.3:1 (dark).
- Touch: chips 44 px at 360; header logo and search icon 40 px; 32 px chips
  at 1280 are mouse targets.
- Focus ring: `:focus-visible` rule exists in `index.css`; a programmatic focus
  in headless Chrome did not match `:focus-visible` (no keyboard modality), so
  the ring was not measured on a real Tab pass here. Not re-flagged: the last
  audit's ring (2 px, `--ring` 0.45) stands.
- Dark mode: tints, spine, open chip and orange/blue marks all legible.

## Left for later

- Beleg (#4 of the earlier set): worth doing; defect 1 adds the reason, but it
  states provenance, not correctness, and does not fix defect 1.
- Eine Serife (#5): unchanged; judged modest on a Mac, only a gain on Android.
- Row-aware panel placement (defect 2, M): do the scroll fix first.
- Collapsing the 10-chip groups: ranking and UX decision, still open.
- Footer wording "Kollokationsstärke" is jargon; covered by Beleg.

## Recommended in one pass

Defects 2 (scroll fix), 4 (muted "sich"), 6 (pill names), 7 (chip border).
Then move 2. Moves 1 and 3 need the user's decision; defect 1 and candidates
1-4 go to the product-builder.
