# Frontend UI audit (2026-11-28)

Scope: `frontend/src` at `main` `0956aaa`, with the 2026-11-27 audit's "Fix"
items and B1-B5 (#80-#83) shipped. Judged as an A2-C1 learner on a 360 px
phone and a 1280 px desktop, light and dark. `/wort/treffen` got extra
attention, as asked.

Method: read every route, component and `lib/` module the pages use, then
rendered the running dev stack (`localhost:5173`) in headless Chrome over the
DevTools protocol at 360 px (2x, mobile) and 1280 px with `prefers-color-scheme`
emulated. Pages: `/`, `/wort/Entscheidung`, `/wort/Frage`, `/wort/treffen`,
`/wort/Bundesverfassungsgericht`, `/wort/Entscheidung?pruefen=eine Entscheidung machen`,
`/wort/Entscheidungx` (not found), each in all four combinations. Measured:
`scrollWidth` vs `clientWidth`, tap-target sizes of every `a/button/input`,
contrast from the `index.css` tokens (oklch converted to linear luminance),
Tab order with computed outline on each stop, live regions, heading order.
Screenshots are in the session scratchpad, not in the repo.

## Direction

- **For:** looking up one German word and seeing, in a few seconds, which
  words it keeps company with, proven by real sentences.
- **Personality:** calm, precise, bookish.
- **Remember after a week:** blue noun + orange verb, set in a serif phrase
  (*eine Rolle spielen*). That pair is the app's one specific idea.
- **Taste test (360 px):** squint and the page is black-and-white pills on a
  white sheet: it could be any shadcn app. What is specific is only the serif
  headword/phrase and the blue/orange words inside the sentences. Everything a
  learner scans most (the chips) is generic UI sans.

References (one borrow, one avoid):

| Product | Borrow | Avoid |
|---|---|---|
| [DWDS Wortprofil](https://www.dwds.de/wp/Entscheidung) (fetched) | Headings that name the grammatical relation; examples one click behind a collocate. | A control panel (logDice/frequency thresholds, sort, view) above the results; tables of rank numbers. |
| [Oxford Collocations Dictionary](https://www.oxfordlearnersdictionaries.com/about/collocations/introduction) (page returned 403; read from search summary only) | Partners grouped by part of speech, corpus sentences lightly edited for learners. | A dense dictionary entry; hierarchy by typographic convention only experts know. |
| [Reverso Context](https://context.reverso.net/translation/) (search summary only, not opened) | Results grouped by category and ranked, sentences with the matched word highlighted. | Mixed-quality user-contributed content next to corpus content; ads. |
| [Ludwig.guru](https://ludwig.guru/sentence-search) (search summary only, not opened) | "Show me real sentences for this phrase" as the product's centre. | Daily query caps and account walls that break the next lookup. |

I could only open DWDS properly; the other three rows rest on search
summaries and general knowledge, not on looking at the pages.

## Measurements

- Horizontal overflow: none on all 7 pages x 4 combinations
  (`scrollWidth` = `clientWidth`). The long compound hyphenates
  (*Bundesverfas-sungsgericht*) and the page does not scroll sideways.
- Contrast (WCAG 2.1): light `muted-foreground` on white 4.73:1; light
  noun/verb/adjective/preposition on white 5.94 / 5.07 / 5.19 / 6.46; dark
  muted on background 7.63; dark noun/verb 10.3. All text passes AA.
  Non-text: chip border (light, 0.87) **1.48:1**; search field border
  (`--input` 0.922) **1.26:1**; dark border (16% white) about 4.0:1.
- Tap targets at 360 px: chips, search button and logo are 40-44 px. Smaller:
  check-card suggestion links 21 px tall, footer links 32 px, home sentence
  links 17 px (inline in a sentence, exempt).
- Focus: every Tab stop has a visible 2 px outline (`oklch(0.45 0 0)` light,
  `0.708` dark, both above 3:1). An early sample showed the chip ring at half
  alpha; that was the 150 ms `transition-colors` on the chip, re-measured
  after 400 ms: full colour. Not a defect.
- Tab stops: 3 in the header, then one per chip. `/wort/Entscheidung` has
  about 50 chips before the footer.
- Live regions on `/wort/treffen`: only the search box's hint region. Loading
  has `role="status"`, error `role="alert"`; a finished lookup is announced
  nowhere. Headings: h1 (logo), h2 (headword), h3 (groups). Fine.

## Defects (ranked by learner impact x confidence)

### 1. A finished lookup is not announced and focus stays in the search box. Recommend. S

A screen-reader or keyboard learner who submits a word hears nothing and has
to Tab through the header to find the result. Every page, both viewports.
Cause: `routes/Word.tsx:129-178` (the ok state has no status or focus move;
the headword `<h2>` at `:133` is not focusable). Measurement: one live region
on the page, the search hint. Fix: give the headword `tabIndex={-1}` and
focus it once when a new word's data arrives (or a visually hidden
`role="status"` line "Ergebnisse für treffen"). S, confidence high that it is
missing, medium that focus-move is the better of the two.

### 2. The search field's border is 1.26:1 (WCAG 1.4.11). Recommend. S

The most used control on the page is outlined by a near-white border plus a
faint shadow; on a sunlit phone the field edge can disappear. Home and word
pages, light. Cause: `components/ui/input.tsx:12` (`border-input`),
`index.css:71` (`--input: oklch(0.922 0 0)`), `SearchBox.tsx:72` (`shadow-sm`).
Dark mode (15% white) is about 3.8:1 and passes. Fix: `border-border`
(0.87, 1.48:1) is still short of 3:1; use a darker `--input` for light mode
(about `oklch(0.67 0 0)` reaches 3:1) only on the header field. S.

### 3. The check card's suggestions are the card's main action and are 21 px tall. Recommend. S

*Entscheidungen treffen* / *eine Entscheidung fällen* are the "what to say
instead" answers; each is a single 21 px line, spaced 6 px apart. Check page,
360 px. Cause: `CollocationCheckCard.tsx:120-130` (`space-y-1.5`, inline
`<Link>` with no padding). The footer links are 32 px (`Layout.tsx:52,54`).
Fix: `inline-flex min-h-11 items-center` on the suggestion links and `py-3` on
the footer links. S.

### 4. The open phrase can sit about 250 px below the chip that opened it. M

On `/wort/treffen` at 360 px the first group is five chip rows (about 300 px);
tapping a chip in row 1 puts its phrase and sentences below row 5. The learner
taps and sees nothing move next to the finger. Cause: `PartnerChips.tsx:23-40`
renders `children` after the whole wrapped row. Fix: scroll the open entry
into view if it ends below the viewport, or place the entry directly after the
tapped chip's row (needs the row index from layout, so M). Confidence medium:
I measured the distance, not how often it is off-screen.

### 5. The legend names colours that are not on screen. Recommend. S

On *Frage* the legend lists Substantive, Verben, Adjektive, Präpositionen
(two lines at 360 px), but only blue and orange appear until the learner opens
an adjective or preposition chip. The key promises more than the page shows.
Cause: `PosLegend.tsx:14-21` fed by `legendSections` (`lib/wordClass.ts:33-40`),
which counts closed groups. Fix: legend only for the classes visible in the
open entries (noun/verb for lab pairs; add adjective when its chip opens). S.

### 6. Chip borders are 1.48:1 and carry the "tappable" signal. Needs user decision. S

#81 deliberately strengthened `--border` to 0.87. Chips are recognisable by
their text and rounded shape, so this is a judgement call, but the border is
the only affordance. 3:1 needs about `oklch(0.67 0 0)`, which is heavy on
40 chips per page. Alternative: a faint fill (`--secondary`) instead of a
stronger line. Supersedes #81. S.

### 7. The page has no page-level heading for the word. Low. S

`Layout.tsx:16` makes "Wortnetz" the h1 and `Word.tsx:133` makes the
headword an h2. Screen-reader heading navigation lands on the site name first.
Fix: headword is the h1 on word pages. S.

Not mine, for the `product-builder`: the not-found page for *Entscheidungx*
offers ten chips that are mostly inflections of one verb (*entscheiden,
entscheidet, entscheidend, entscheidende, entscheidenden, entscheidender,
entschieden*). The cause is the `fetchSearch` result (`Word.tsx:57-62` only
displays it); collapsing suggestions to one per lemma and ranking by
frequency is a backend change.

Recommended for one pass: 1, 2, 3, 5 (all S).

## Signature moves (each a visible change; ranked by memorability x learner value / cost)

All three were prototyped (two variants each, see the prototype section of
the run report). Fonts in the prototypes are macOS system fonts used as
stand-ins.

### A. Open chip takes its partner's colour (colour identity, page-wide). Variant "colour-b".

What the learner sees: the opened chip is no longer a solid black pill. It is
a soft tint with a 2 px border in the colour its word will have in the
sentences below, and the sentences' left bar takes that colour too. On a verb
page the open chip (a noun) is blue and the highlighted noun in the sentences
is blue; on a noun page the open verb chip is orange. The chip becomes the key
to the colours. Pages: every word page, 360 and 1280, both themes. Files:
`PartnerChips.tsx` (an `accent` prop), `VerbNounPairs.tsx`, `CollocationList.tsx`,
`index.css`. Size S-M. Cost: 0 KB, no runtime. Supersedes #63 ("chips are
neutral, the open chip is solid foreground"): **needs user decision**.
First 5 seconds: the one black blob that dominates every page becomes the
first thing that explains the colour code.

### B. Serif chips and serif sentences (typography). Variant "typo-b".

What the learner sees: German words are all set in a book serif: the chips
(they are the lemmas learners scan and copy), the headword, the phrase and the
example sentences (upright, not grey italic). Interface stays sans. The page
stops looking like a generic shadcn app. Pages: every word page, both widths.
Files: `index.css` (font face, `--font-serif`), `PartnerChips.tsx`,
`VerbNounPairs.tsx`, `CollocationList.tsx`. Size M. Cost: a self-hosted
variable serif such as Source Serif 4 or Literata (OFL), roman + italic Latin
subset, estimated 60-100 KB woff2 (not measured; I added no font to the repo),
`font-display: swap`, no external request (#72). Applies #82's own rule
("serif = German language content"), which the chips, set in sans, currently
break; changes the grey italic sentences that the 2026-11-27 audit left for a
prototype-and-pick. Today `ui-serif` renders as Georgia, Noto Serif or New
York depending on the phone, so the identity differs per device; a bundled
face fixes that. First 5 seconds: the chip rows read like a dictionary.

### C. Home shows a real result instead of explaining one. Variant "home-a".

What the learner sees: under the headline, a small framed "Beispiel" card for
*die Rolle*: its chips (*spielen* open, *übernehmen*, *einnehmen*), the phrase
*Rolle spielen* in blue and orange, one real sentence, and a link "Ganze Seite
zu Rolle ansehen". It replaces the paragraph "Blau das Substantiv, orange das
Verb ...". Single-page change: `/` only, 360 and 1280, both themes. Files:
`routes/Home.tsx` (static sample, links to `/wort/Rolle`). Size S. Cost: 0 KB,
no runtime; the sample text is hard-coded and must be kept true by hand.
Supersedes nothing (decisions #62/#70/#74 copy stays). First 5 seconds: a
new learner sees what they will get before typing.

Ranking: A (high memorability, directly teaches the colour code, cheapest) >
C (one page, shows the product) > B (most visible, largest cost and a
font to choose and license).

## Checked and fine

- No sideways scroll at 360 px on any tested page, including the 23-letter
  compound; headword hyphenates.
- Chip space after the article (*die Entscheidung*) renders correctly in the
  real app; chips are 44 px on phones.
- Focus rings on links, chips, input and button; dark ring 7.6:1.
- Text contrast AA in both themes, including the open chip's muted article.
- Landmarks, `lang="de"`, document titles per word, `role="status"` on
  loading and `role="alert"` with retry on error.
- Dark mode is a considered palette, not an inversion.

## Left for later

- **Chip group semantics / Tab cost.** About 50 Tab stops on a noun page; a
  tablist with arrow keys is a larger change (carried from 2026-11-27).
- **Long chip rows on phones.** Several screens on *Entscheidung*; collapsing
  is a ranking decision (carried).
- **Not-found suggestions by lemma.** Needs the backend (above).
- **Two-column layout at 1280 px.** The 672 px column leaves wide margins, but
  the chips scan well and a grid adds code for little gain.
- **Colour-only legend dots.** Legend labels are text, so colour is not the
  only carrier; revisit if defect 5 is fixed.
