# Frontend UI audit (2026-11-28, run b)

Scope: `frontend/src` at `0956aaa` (after B1-B5 and #83, "every partner group
is a chip row"). Judged as an A2-C1 learner on a 360 px phone and a 1280 px
desktop, light and dark. Extra attention: `/` and `/wort/Frage`. This is a
second audit of the same day; another branch may hold a "2026-11-28" audit
that this one has not seen, so the file name carries a `-b`.

Method: read every route and component, rendered the dev stack
(`localhost:5173`, API on `:3000`) in headless Chrome over the DevTools
protocol at 360 and 1280 px with `prefers-color-scheme` emulated, measured
`scrollWidth` against `clientWidth` and every `a`/`button`/`input` height,
and computed contrast from the tokens in `index.css` (OKLCH to sRGB).
Pages: `/`, `/wort/Entscheidung`, `/wort/Frage`, `/wort/treffen`,
`/wort/Bundesverfassungsgericht`, `/wort/Entscheidung?pruefen=eine Entscheidung machen`,
`/wort/Entscheidungx`. Screenshots live in the scratchpad, not in the repo.
Focus rings and `aria-live` were read from code, not re-measured with a
keyboard run.

## Direction

- **For:** looking up one German word and seeing which words keep it
  company, with a real sentence one tap away, on a phone, many times a day.
- **Personality:** bookish, precise, calm.
- **Remember after a week:** the coloured pair, **blue noun + orange verb**,
  and that every partner opens to a real sentence.
- **Today:** the page is correct and quiet but anonymous. Grey chips,
  system sans, a serif that is whatever the phone has. Squint at the 360 px
  screenshot and it could be any shadcn app. What is specific to this one is
  only the blue/orange pair in the open phrase and the "die" article in the
  headword. Everything else is default.

References (WebFetch returns page text, not CSS, so typefaces and colour of
these products are not verified):

| Product | Opened | Borrow | Avoid |
|---|---|---|---|
| DWDS (dwds.de/wb/Frage) | yes, text only | "show five, then expand" on examples; compounds grouped by word class | walls of 180+ links in one run |
| Duden (duden.de/rechtschreibung/Frage) | yes, text only | collocations grouped by class and frequency tier; one compact grammar line (article, genitive, plural) | bare partner lists without a usage cue; ad banners between sections |
| Linguee (linguee.de, Entscheidung) | yes, text only | headword first, a lighter "seltener" tier below | stacked near-identical phrase pairs, fragmented highlighting |
| OZDIC | tried, 404 | none | none |
| TubeVocab / LingQ / Lute (search result snippets only, not opened) | no | one answer in the first layer, the rest behind a tap; Lute colours words by status | popups that become destinations |

## Defects

Ranked by learner impact x confidence. "Rec" marks what I would fix in one pass.

1. **Not-found suggestions are one lemma in six forms - Rec, S + product.**
   `/wort/Entscheidungx`, 360 px: *Entscheidung, Entscheidungen, entscheiden,
   entscheidet, entscheidend, Entscheid, entscheidende, entscheidenden,
   entscheidender, entschieden* - ten chips, seven of them inflections of
   two lemmas. The learner who mistyped wants one of two words. Cause is the
   `/api/search` result (`Word.tsx:106-121` just renders it). Frontend can cap
   at 6 (S); deduping by lemma is a `product-builder` candidate.
2. **First partners start 310 px down on `/wort/Frage` at 360 px - Rec, S.**
   Headword (~50 px), legend (wraps to two lines), check hint (two lines)
   come first; the first chip row is at y ~ 310 of a 640 px viewport. The
   thing the learner came for is under three blocks of explanation.
   `Word.tsx:146-158`, `PosLegend.tsx:15`. Fix: legend on the headword line at
   360 px or after the first group, hint collapsed to one line.
3. **An opened chip is not announced - Rec, S.** `PartnerChips.tsx:25-40`:
   `aria-pressed` only; the opened phrase has no `aria-controls` and no live
   region, so a screen-reader user hears "pressed" and nothing about the
   sentence that appeared. Fix: `aria-controls` plus `id` on the panel, or
   `aria-live="polite"` on the panel wrapper.
4. **Home example pills do not say which is noun, which verb - Rec, S.**
   `Home.tsx:22-40`: the copy says "Blau das Substantiv, orange das Verb" but
   all eight pills are black-on-white, so *Rolle* and *treffen* look alike,
   and the sentence names colours the page then does not use on the pills.
   Fix: a 8 px word-class dot on each pill (as `PosLegend` does).
5. **Search field border is 1.26:1 in light mode - Rec, S.** `--input`
   `oklch(.922)` on white (`index.css:71`), `Input` relies on `shadow-sm`
   (`SearchBox.tsx:72`) to be visible. WCAG 1.4.11 asks 3:1 for a control's
   boundary; the field is the one control on every page. Chips are 1.48:1
   (`--border .87`) but their text identifies them, so only the field needs
   the fix (use `--ring`-like grey, `oklch(.6)` gives ~3.3:1).
6. **The serif is not one font - M.** `font-serif` has no stack of its own
   (`index.css` defines none), so Tailwind's default `ui-serif, Georgia,
   Cambria, Times` resolves to Georgia on Mac/Windows Chrome, New York in
   Safari and Noto/Droid Serif on Android. The headword and every phrase look
   different on every phone. Pinning it is the cheapest part of signature
   move 3.
7. **Check-card suggestions are 21 px tall - S.**
   `CollocationCheckCard.tsx:125`: *Entscheidungen treffen* etc. are the main
   action of a "nicht typisch" verdict but are inline links, 21 px high,
   above the 24 px floor of WCAG 2.2 (2.5.8) only by the in-text exception
   and well under 44 px. Fix: `py-2.5` on the list item link.
8. **Example sentences are German content set in grey italic sans - M.**
   They are 4.73:1 (AA, thin) at `text-base`, italic, and the one German text
   on the page that is not serif although #82 says "serif = German language
   content". Left for later in the previous audit "needs prototype-and-pick";
   now prototyped, see signature move 1.
9. **Targets: logo link and search button are 40 px - S.** `Layout.tsx:12`,
   `SearchBox.tsx:78`; the rest are 44 px. 40 px passes AA; flagged only
   because everything else uses 44.
10. **Footer links are 32 px tall - S.** `Layout.tsx:52-54`. Passes 24 px.

## Signature moves

Prototypes (real tokens, real `/api/collocations/Frage` and `Rolle` data,
two variants each, 360 and 1280 px, light and dark) are in
`/private/tmp/claude-501/-Users-tuanchu-Projekte-german-collocations/ee046f0d-4c53-4c59-bfef-e9572d073a38/scratchpad/proto2/`
(`proto-lesepanel.html`, `proto-home.html`, `proto-tinte.html`, switched
with `#a` / `#b`).

Ranked by memorability x learner value / cost.

### 1. Lesepanel: the opened example reads like a page, not a footnote (S)

- **Sees:** tapping a chip opens its phrase and sentences in upright serif at
  17-18 px in the normal ink colour instead of grey italic sans. Variant A:
  a soft panel joined to the chip row with hairlines between sentences.
  Variant B: no box, a 4 px noun-blue bar down the left, the partner verb in
  semi-bold so colour is never the only cue.
- **Page:** `/wort/Frage` (and every open chip), both viewports.
- **Files:** `VerbNounPairs.tsx` (`OpenPair`), `CollocationList.tsx`
  (`OpenEntry`), `index.css` (one `type-example` utility).
- **Size / cost:** S; 0 KB; no runtime. Contrast rises from 4.73:1 to ~16:1.
- **Supersedes:** the "quiet grey italic" of #63 (needs user decision) and
  completes #82 ("serif = German content"), which left the sentences out.
- **First 5 seconds:** the sentence is the product; today it is the
  dimmest thing on the screen.
- **Pick:** B. One quote-like block per tap, no extra surface, and the bar
  ties the phrase to the noun colour. A's grey panel is nearly invisible in
  light mode and doubles the chrome in dark.

### 2. Home: show the product working (S)

- **Sees:** variant A, "Satzbühne": a 64 px *eine **Rolle** spielen* where
  each coloured word is itself a link, then the examples as a two-column
  typeset index under Substantive / Verben with a dot each. Variant B, "Muster":
  a live-looking sample card, *Rolle + Verb* with a chip row and one open
  phrase and sentence (*Am Ende spielt es keine Rolle.*), then the example
  pills with noun/verb dots.
- **Page:** `/`, both viewports.
- **Files:** `Home.tsx` only.
- **Size / cost:** S; 0 KB. B's sample is static text, so it can go stale if
  the corpus changes; fetching it live would add a lookup that the usage
  count (#72) would record, so I advise static.
- **Supersedes:** the home hero of #63 (blue/orange phrase, kept in A);
  nothing in B.
- **First 5 seconds:** B shows what a tap does before the learner has typed
  anything; A is the more graphic of the two.
- **Pick:** B for a first-time learner, A if memorability matters more.
  Both fix defect 4.

### 3. Tinte: pinned typography and an ink identity (M, bold, needs user decision)

- **Sees:** variant A, "Setzkasten": type only. Literata (headwords,
  phrases) plus Atkinson Hyperlegible Next (interface), headword at 46-72 px,
  greys unchanged. Variant B, "Tinte auf Löschpapier": a deep ink header
  band with a verb-orange rule under it, a cool paper ground instead of white,
  white chips with a hairline and 10 px corners, ink as the open-chip colour,
  an 80 px headword with *die* in noun-blue italic above it. Dark mode is
  ink-navy, not neutral black. Group labels stay sentence case: capitals
  and ß carry meaning in German, so all-caps labels (tried first) would erase
  the noun-capital cue and are not proposed.
- **Page:** every page; shown on `/wort/Frage`.
- **Files:** `index.css` (`@font-face`, `--font-sans`/`--font-serif` in
  `@theme`, paper/ink tokens), `Layout.tsx` (header band), `PartnerChips.tsx`,
  `Word.tsx` (headword), `frontend/public/fonts/*.woff2`.
- **Size / cost:** M. Self-hosted woff2: Literata with `opsz` pinned to 24
  and `wght` 400-700, 38 KB; Atkinson Hyperlegible Next, 34 KB; 72 KB in
  total (the unpinned Literata is 86 KB, its italic another 89 KB, which
  upright sentences do not need). `font-display: swap`; preload both. Page
  weight was not measured before/after; run `npm run build -w frontend` for
  that in Improve mode.
- **Supersedes:** #63 (quiet colour: B puts colour on the ground and the
  header, not only on words that teach) and the font stack of #82 (roles
  stay, faces change). Needs user decision.
- **First 5 seconds:** the oversized headword and the ink band are the one
  thing that makes the app recognisable in a screenshot or a tab switcher.
- **Pick:** B is the bold one; A is the safe subset that also fixes
  defect 6 and can ship alone.

## Checked and fine

- No horizontal overflow on any page at 360 or 1280 px, both themes
  (`scrollWidth` = `clientWidth` on all 28 renders), including
  *Bundesverfassungsgericht*, which now hyphenates (*Bundesverfas-sungsgericht*).
- Contrast (light / dark, measured): muted text 4.73 / 7.63; noun 5.94 /
  10.30, verb 5.07 / 10.27, adjective 5.19, preposition 6.46 on their
  grounds; focus ring `oklch(.45)` 7.44:1 on white.
- Chips and example pills are 44 px on phones; the check card hint, status
  messages and the search hint are inside live regions (`Word.tsx:85-92`,
  `SearchBox.tsx:85`, `CollocationCheckCard.tsx:225`); loading, error and
  not-found are never dead ends (retry button, suggestions).
- Checked from code only: global `:focus-visible` outline (`index.css:143`).

## Left for later

- **Collapse minor groups on long pages.** *Frage* is 2032 px at 360 px;
  *Sonstige* (*wer, warum, kein, rund*) and *Präpositionen* have the same
  weight as the verbs. Needs a ranking decision, so it stays a product
  question (as in the previous audit).
- **Suggestions deduped by lemma** (defect 1) and a "Sonstige" filter for
  function words: `product-builder`, they change what the API returns.
- **Wordmark on phones.** "Wortnetz" is `sr-only` below `sm`; a 28 px "WN"
  tile carries the brand. Revisit after move 3.
- **A tablist for chip groups.** Unchanged from the previous audit.
- **Gender colours for the article** (der/die/das). Strong for learners,
  but it adds a second colour system next to word-class colours (#63);
  not prototyped.

## Recommended single pass

Defects 1 (cap at 6), 2, 3, 4, 5, 7. All S, all frontend, no decision.
Signature moves are separate and need the user's pick.
