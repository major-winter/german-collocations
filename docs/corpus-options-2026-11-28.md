# Corpus options for more collocation pairs

Written 2026-11-28 as research only: no code changed, nothing large downloaded
by design (see "Disclosure" at the end for one slip). Facts were checked on the
web in this session unless marked **UNVERIFIED**. Where a number is my own
estimate or extrapolation it says so.

## 1. Short answer

- **Can another corpus be downloaded? Yes.** The practical bulk source is
  **WMT News Crawl German** (`https://data.statmt.org/news-crawl/de/`, one
  sentence per line, shuffled, deduplicated, about 460 million lines in all
  by my estimate). Its licence for the *text* is unclear, which matters
  because the app shows example sentences (section 8).
- **Before any download, use what is already on the laptop.** The three
  Leipzig 1M packages (news 2025, Wikipedia 2021, web 2021) are in
  `../corpora/`, and `collocation-lab` already holds Stanza parses of all
  three (3.9 GB of CoNLL-U). The app's adjacency and adjective tables use
  only the news 1M. Reading all 3M sentences triples the data at CC BY
  licence cost zero.
- **Leipzig itself will not give more per package.** The documentation
  describes normed sizes of 10k to 1M sentences and says larger volumes are
  available on request (search-result quotes of the official pages, which
  sit behind an Anubis bot check that I did not circumvent).
- **A bigger corpus alone is not the cheapest fix.** The adjacency floor of
  3 sentences (#79) is what empties rare headwords. Lowering it to 2 raises
  the mean partners of the rarest band from 1.4 to 3.3 on current data
  (measured, section 7). Do that first, then add data.

## 2. Measurements behind the analysis

Taken from the local files (`data/lemma_collocations.tsv`, 3,110,047 pairs):

| Minimum sentences per pair | Pairs kept | Rarest band (proxy freq 20-49): share with 1+ partner / mean partners | 50-199 | 200-999 |
|---|---|---|---|---|
| 1 | 3,109,804 | 100 % / 22.7 | 60.9 | 218 |
| 2 | 610,794 | 97 % / 3.3 | 11.1 | 46.2 |
| 3 (today, #79) | 329,199 | 79 % / 1.4 | 5.4 | 24.6 |

The 329k figure matches the production number in the brief. The band is
defined by summed adjacency counts per lemma, a proxy for the app's headword
frequency; the app's logDice floor (6.3), POS and proper-noun filters are not
applied, so absolute numbers differ from production but ratios are usable.

**Learning curve** (binomial thinning of every pair count to 10, 20, 40, 70,
100 % of the corpus, min 3 sentences):

| Corpus share | Pairs with 3+ | Rarest band: 1+ partner / mean | 50-199 band mean |
|---|---|---|---|
| 10 % | 33,477 | 3 % / 0.03 | 0.26 |
| 40 % | 136,053 | 35 % / 0.40 | 1.78 |
| 70 % | 234,128 | 62 % / 0.89 | 3.54 |
| 100 % | 329,242 | 78.5 % / 1.42 | 5.36 |

Pairs with 3+ sentences grow about linearly with corpus size (exponent about
0.96), rare-band partner counts faster (exponent about 1.4 between 40 % and
100 %). **Extrapolation, not measurement:** at 3 times the data, pairs with 3+
sentences land near 1 million, and the rarest band should reach roughly 6
partners per headword with over 90 % coverage. At 10 times the curve
flattens and the exponent no longer holds; do not trust a figure from it.

Sentence-quality comparison, measured on Leipzig news 1M against the first
609k lines of `news.2025.de.shuffled.deduped.gz`:

| | Leipzig news 2025 1M | News Crawl 2025 (sample) |
|---|---|---|
| Mean whitespace tokens per line | 15.2 | 22.9 |
| Lines under 5 tokens | 1.3 % | 4.0 % |
| Lines of 8-25 tokens | 79.6 % | 58.3 % |
| Lines with cookie / Datenschutz / Impressum | 525 per 1M | 289 per 609k (0.047 %) |
| Mojibake (`â€`, `Ã¤`...) | 1,868 per 1M (0.19 %) | 44 per 609k (0.007 %) |

So News Crawl is cleaner on encoding, but many of its lines hold two or three
sentences (example: the Signa/Chrysler Building line), so it needs
re-splitting. Boilerplate share is equal.

## 3. Candidate table

Sizes marked (v) were read from a source this session, (e) are my estimate,
(u) UNVERIFIED. "Examples" asks: may the app show full sentences from it?

| Corpus | Size | Genre / register | Licence and use in a public learner app | Format / download | Known problems | Learner fit |
|---|---|---|---|---|---|---|
| **Leipzig news 2025 1M** (in use) | 1M sentences, 17.47M tokens (v, local `-meta.txt`) | News, from 2025 web feeds | Site terms: downloadable corpora CC BY; data and applications "free for private and scientific use" CC BY-NC (search result of `https://wortschatz.uni-leipzig.de/en/usage`; page itself blocked, version not stated). Examples: yes, owner already does. | Tarball with `words`, `co_n`, `sentences`, `sources` files | 1,868 mojibake lines (v, #79); some boilerplate; one genre | Medium: news, long clauses |
| **Leipzig other 1M sets** (wiki 2021, web 2021 already local at `../corpora/`; news 2023-2024 exist) | 1M each; full news corpora are 33.1M (2023) and 36.0M (2024) sentences (v, `https://corpora.uni-leipzig.de/en`, `/fr`) | Wiki: encyclopedic. Web: mixed, boilerplate. | As above. A Hugging Face mirror (`Texttechnologylab/leipzig-corpora-collection`) tags **cc-by-nc-4.0** (v, API); another (`rustemgareev/wortschatz`) says CC BY 4.0. They conflict. Read the official terms page in a browser. | Same as above | IDs differ per package (database/CLAUDE.md #2) | Web is closest to everyday text but noisy |
| **Leipzig larger sizes** | No public size above 1M found; "larger volumes: contact us" (search-result quote of the usage page) | - | Ask the project | - | The download page itself is behind Anubis, so the list of available German sets is **UNVERIFIED** | - |
| **WMT News Crawl de** `https://data.statmt.org/news-crawl/de/` | 2007-2025 files, e.g. 2025 = 2.3 GB gz, 2024 = 2.3 GB, 2023 = 2.6 GB. Partial read: 389 MB gz gave 5.49M lines, so about 14k lines/MB gz; 2025 file about 32M lines, whole German set about 460M lines (e, from 32.8 GB gz listed). README: 2.8 billion lines over 60 languages (v) | News, with blogs, press releases, sports, listings | README (`https://data.statmt.org/news-crawl/README`): "We do not own any of the text"; packaging CC0; take-down policy. Counting: low risk. Showing sentences: **unclear**. | gzip, one line per sentence, shuffled, deduped per year, no document ids | Multi-sentence lines (58 % in 8-25 tokens), 4 % fragments, listings, boilerplate | Same genre as today; much more of it |
| **Wikipedia dump** `https://dumps.wikimedia.org/dewiki/latest/dewiki-latest-pages-articles.xml.bz2` | 8.0 GB bz2, dated 2026-11-06 (v). Text about 2.9M articles, 2.95B GPT-2 tokens (v, German Commons). Sentence count about 100M (e, **UNVERIFIED**) | Encyclopedic, nominal style | CC BY-SA, plus GFDL on older text (v, Hugging Face `wikimedia/wikipedia` README). Examples: yes, with attribution and share-alike. | XML with wikitext; needs WikiExtractor and a sentence splitter | Lists, dates, proper nouns; wikitext leftovers | Weak for A2-B1; good for noun coverage |
| **German Commons** `https://huggingface.co/datasets/coral-nlp/german-commons` | v1.1: 134.44B tokens, 20.11M docs, 228 GB parquet (v). Web subset (Wikipedia) 2.95B tokens | Mostly **historical** newspapers and books (news 72.7B tokens are Zeitungsportal, Europeana, ANNO); modern parts are Wikipedia, Bundestag, laws | Compilation ODC-By 1.0, each document its own open licence (CC0, CC BY, CC BY-SA, PDM), commercial use allowed (v) | Parquet, per subset or per source | News is 18th-20th century, old spelling; poor for the use case | Only Wikipedia and Bundestag parts are usable |
| **DWDS corpora and Kernkorpus** | Over 79B tokens searchable (v, `https://www.dwds.de/d/korpora`) | Reference and newspaper corpora | Query only, **login required since 2026-06-08**; terms forbid crawling and text mining without permission and cap quotes at "usual" length (v, `https://www.dwds.de/d/nutzungsbedingungen`). No download found. | Web query, DDC | - | **No** |
| **DeReKo / COSMAS II / KorAP (IDS)** | 63.8B words (v, `https://www.ids-mannheim.de/digspra/kl/projekte/korpora/`) | Newspapers, fiction, science, much else | Free query for non-commercial use; "only copyright-protected material". Download only after a licence agreement for old corpora (Mannheimer Korpus 1/2, Bonner Zeitungskorpus) and the Wikipedia sub-corpora (v, `.../verfuegbarkeit/`). | TEI/I5 XML | Not bulk-downloadable | **No** for the main corpus; the Wikipedia files add nothing over the dump |
| **OSCAR 23.01 de** | 206.6M docs, 73.8B words, 594.7 GB (v, `https://huggingface.co/datasets/oscar-corpus/OSCAR-2301`) | Web (Common Crawl 2022) | Annotations CC0; text not owned by the authors; **access gated and "temporarily suspended"** (v) | JSONL | "Not properly filtered", mixed languages, PII | Weak |
| **CC-100 de** `https://data.statmt.org/cc-100/de.txt.xz` | 18.3 GB xz (v, HEAD request); token count **UNVERIFIED** | Web (Common Crawl 2018), CCNet-cleaned | Common Crawl terms; no licence of its own | xz text, documents split by blank lines | Boilerplate, duplicates | Weak; file far above 50 MB, no slice trick (xz) |
| **mC4 / C4 de** (`allenai/c4`, config `de`) | Size not measured (**UNVERIFIED**) | Web | ODC-By 1.0 plus Common Crawl terms (v, README) | JSON gz shards | Machine-filtered, some boilerplate | Weak |
| **FineWeb-2 deu_Latn** | 262.3B words, 496M docs, 1.51 TB, 719 GB on disk (v, README) | Web, quality-filtered | ODC-By 1.0 plus Common Crawl terms (v). Text rights stay with site owners. | Parquet shards | Page-level filtering only | Good web mix, huge |
| **HPLT v2 deu_Latn** `https://hplt-project.org/datasets/v2.0` | Cleaned: 482M docs, 251.5B words, 1.81 TB; deduplicated: 897M docs, 344B words (v) | Web (Internet Archive plus Common Crawl), Trafilatura | Packaging CC0, "we do not own any of the text" (v) | JSONL, zstd | Residual boilerplate | Same as FineWeb-2 |
| **GC4** `https://german-nlp-group.github.io/projects/gc4-corpus.html` | Common Crawl 2015-2020, hundreds of GB; no total verified | Web, tiers head/middle/tail | Licence **UNVERIFIED** | tar.gz, one JSON blob per file | Needs gist to split; filter `language_score` > 0.98 | Head tier decent, huge |
| **OpenSubtitles de (OPUS)** `https://object.pouta.csc.fi/OPUS-OpenSubtitles/v2024/mono/de.txt.gz` | v2024: 141.6M lines, 950.6M tokens, 1.5 GB gz. v2018: 41.6M lines, 288M tokens, 476 MB gz (v, OPUS API, HEAD) | Film dialogue, colloquial | Licence **not found** this session; subtitles are authored works; treat as no for examples (**UNVERIFIED**) | gz, one line per subtitle line | Translated from English, OCR errors (sample: "Lhr" for "Ihr"), fragments, no sentence units | Very good for everyday verbs (data gap: *Kaffee bestellen*); counts only |
| **Europarl v8 (OPUS)** `https://object.pouta.csc.fi/OPUS-Europarl/v8/mono/de.txt.gz` | 115 MB gz; de-en: 1.97M pairs, 54.7M German tokens (v, API) | Parliament speech, translated | "We are not aware of any copyright restrictions of the material" (v, `https://www.statmt.org/europarl/`); not a licence | gz text | Translationese, EU jargon | Poor |
| **Bundestag protocols** (inside German Commons) | 316M tokens (v, paper table) | Spoken politics | CC0 per the dataset (v, secondhand) | Parquet | Narrow domain | Narrow |
| **Tatoeba de** `https://tatoeba.org/en/downloads` | About 788k sentences (stats page, loosely parsed); 4.45M tokens in OPUS v20190709 (v) | Short learner-style sentences, community translations | CC BY 2.0 FR, part CC0 (v). Examples: yes, with credit. | TSV per language | Too small for counts; uneven quality | Excellent for A1-B1 examples |
| **TIGER treebank** | 50,000 sentences, about 900k tokens (v) | Frankfurter Rundschau | Academic licence only (v, `https://www.ims.uni-stuttgart.de/documents/ressourcen/korpora/tiger-corpus/license/htmlicense.html`) | - | - | **No** |
| **Wikisource dump** | 576 MB bz2 (v) | Old literature | CC BY-SA, texts mostly public domain | XML | Historical spelling | Poor |
| **Google Books n-grams, DeReKoGram** | - | n-gram counts only | Licences **UNVERIFIED** | - | No sentences, so no examples | Counts only |

## 4. Recommendation

**Step 0, no download: use the 3M already on disk** (`../corpora/deu_news_2025_1M-sentences.txt`,
`deu_wikipedia_2021_1M-sentences.txt`, `deu-de_web_2021_1M-sentences.txt`, plus the lab's
`news_2025_1M.conllu`, `wiki_2021_1M.conllu`, `web_2021_1M.conllu`). Licence situation
unchanged (Leipzig CC BY). Expected: pairs with 3+ sentences about 329k to about 1M (extrapolated).
Genres stay labelled, not merged blindly (section 6).

**Primary new download, if step 0 is not enough: WMT News Crawl German, a prefix of
`news.2025.de.shuffled.deduped.gz`** (and optionally `news.2024...`).
- URL: `https://data.statmt.org/news-crawl/de/news.2025.de.shuffled.deduped.gz`
- Why: same genre and register as the current corpus, so results stay comparable;
  sentence-per-line like Leipzig; the file is shuffled, so **a truncated prefix is a
  random sample** (gzip reads from the start; ignore the end-of-file error).
- Size: about 14k lines per MB gz (measured), so 10M sentences is about 710 MB gz
  (about 1.9 GB text). **This is an owner decision**: over 50 MB. Start with a
  validation slice of 500k lines (about 35 MB gz).
- Caveat: the text licence is unclear. Option: use News Crawl for counts only
  and show examples only from sources with a stated licence (Leipzig, Wikipedia,
  Tatoeba). A pair seen only in News Crawl then has no example, which the app
  currently treats as a gap.

**Second, optional: Wikipedia** for the licence-clean noun/technical vocabulary
(CC BY-SA, examples allowed with attribution), taken from `dewiki-latest-pages-articles.xml.bz2`
(8.0 GB; owner decision) or from the Leipzig 2021 wiki 1M already local.
**Tatoeba** (about 788k sentences, CC BY) is the best example source for A1-B1
but too small to fix coverage.

Not recommended: DWDS, DeReKo, TIGER (no access or no licence); German Commons
news (historical); web crawls (huge, boilerplate, no better rights than News Crawl);
OpenSubtitles as an example source (rights unclear), though its everyday verbs
make it a good counts-only complement.

### Work estimate on a laptop, 10M News Crawl sentences

All figures are estimates. Anchors measured in the repo: spaCy tagger and
lemmatiser about 1,000 sentences/s (`tools/pos-tagging/README.md`); Stanza on
MPS 65-73 sentences/s, about 170/s with 5 CPU shards (`collocation-lab`
README and logs).

| Step | Time / size |
|---|---|
| Download prefix | about 710 MB gz |
| Clean (mojibake, boilerplate, re-split lines, dedupe against Leipzig) | about 0.5 day to write, 20-30 min to run |
| spaCy tagger + lemmatiser | 10M x 22.9 tokens against README's rate of about 15k tokens/s: about 4 h single process, about 1.5 h with 3-4 shards |
| Counting | `extract_lemmas.py` keeps Counters in RAM. 10M sentences could be 25M distinct pairs, several GB. Shard and drop count-1 pairs per shard or use SQLite/DuckDB. |
| Parse for lab relations (Stanza) | 10M sentences about 38 h at 73/s, about 55 h at News Crawl length; 16-23 h with 5 shards. Impractical. Parse only sentences containing a rare headword (about 10 % of the corpus, e). |
| Disk | raw 1.9 GB, TSV outputs a few hundred MB after dropping singletons |
| VM | Only TSV and a dump. With min 2 sentences, the adjacency table is about 2x today's rows (e). Check disk (7 GB free) and R5/R10 in `docs/open-items.md` first. |

## 5. What breaks or changes in the pipeline

Checked in `database/`, `tools/pos-tagging/` and `collocation-lab`:

1. **`load-data.ts` reads Leipzig files** (`-words.txt`, `-co_n.txt`). A new
   corpus has neither. Either write them in Leipzig's shape from our own
   counts or retire the surface-level `collocations` table.
2. **`lemma_frequency` is summed from Leipzig `words.frequency`**
   (migration 008 comment). With a pooled corpus, the frequency must come
   from the same tokens as the pair counts (numerator/denominator rule,
   `database/CLAUDE.md` #4). `word_lemma.tsv` already has counts, so the
   source can change. This revises #44 and needs a new decision.
3. **`sentences.id` is the Leipzig line number**; `sentence_simplicity.tsv`
   and `collocation_examples` use it. A second corpus needs a namespaced id
   (a corpus column, or an offset range). Add a table, don't alter `words`.
4. **Leipzig word ids are unstable** (#37): any change is a full reload,
   built on the laptop and shipped as a dump (R8).
5. **Mojibake**: in News Crawl 0.007 % of lines; detect `â€`/`Ã[¤¶¼Ÿ]` and
   repair with a cp1252 round trip or drop the line. Apply to Leipzig too.
6. **Sentence splitting**: Leipzig is one sentence per line; News Crawl is not
   always. Re-split before tagging, or the example filter (#41) and adjacency
   across sentence boundaries go wrong (adjacency must not bridge two sentences).
7. **Deduplication**: News Crawl is deduped per year only, not against
   Leipzig. Hash every normalised sentence across all inputs.
8. **No document ids in News Crawl** (the document-split version needs
   credentials not tested here): per-source dispersion, possible with
   Leipzig's `sources.txt` URLs, is not available.
9. **Filters**: port `database/src/filters.ts` into every new scan (#44 bug).
   Proper nouns are dropped per lemma (#56, #57): recompute on the pooled data.
10. **Lab pipeline**: Stanza time, not format, is the limit. Export keeps pairs
    with `pair_freq >= 5` and LL > 0; LL needs the pooled total N.
11. **Memory**: `tag_words.py` and `extract_lemmas.py` hold Counters in memory.

## 6. Merging two corpora

logDice is `14 + log2(2 f_xy / (f_x + f_y))` (#43): it uses only the pair
count and the two lemma frequencies, **not the corpus size N**, so pooled
counts are mathematically consistent. LL needs N and the full contingency table,
so pool N too. Rules for a sound merge:

1. One tagger, one lemmatiser, one filter set for everything pooled. Never pool
   spaCy counts with Stanza counts (different lemmas).
2. Pool raw counts of pair, left lemma and right lemma over the same sentence
   set; rank after pooling, never average scores.
3. Deduplicate sentences across corpora first.
4. Keep per-corpus counts in columns (additive table). It allows genre labels
   and a rule such as "2+ sentences and 2+ corpora".
5. Pool genres with the same register (news with news). Keep Wikipedia and
   subtitles as separate labelled sources; pooling subtitles into news shifts
   rankings toward dialogue.
6. LL and logDice scales stay separate (CLAUDE.md, Terms).
7. If one corpus is 10 times larger, it dominates. Either accept that or
   subsample to a fixed ratio.

## 7. Validate before a full reload

Do this on a slice, not the full corpus:

1. **Slice**: 500k News Crawl lines (about 35 MB gz), cleaned and tagged like
   section 4. Count only; no DB load.
2. **Rare-headword coverage**: for headwords at frequency 20-49 and 50-199, count
   partners with 1+, 3+ and 5+ sentences before and after (the table in section 2 is the
   baseline). Pass mark: mean partners at 3+ rises by a stated factor, set
   before looking (my suggestion: at least 1.5x for a 500k slice).
3. **Spot-check 20 headwords** (*Entscheidung, Frage, treffen, Sitzung, Regen,
   Zeit, Nebel* plus 13 more across frequency bands), top 10 per section
   before and after, as for #60 and #79. Look for broken lemmas, particles,
   wrong case.
4. **Precision on a hand-checked sample**: 100 new pairs that pass the floor and 100
   pairs from the strata the floor now admits (count 2), labelled with
   `collocation-lab/docs/guidelines.md`. With 100 per arm, only a gap of
   about 10 points or more is visible; report Wilson intervals.
5. **Recall proxy**: the local dewiktionary dump has "Charakteristische
   Wortkombinationen" on 32,377 German pages (measured with a streaming
   script; *Entscheidung treffen*, *dichter Nebel*, *starker Regen* are
   there, *Sitzung* has none). Measure how many listed partners appear in the
   top N before and after.
6. **Noise rates**: share of pairs with boilerplate words, mojibake, proper
   nouns; share of example sentences of 8-25 tokens.
7. **Cost**: row counts, DB size, p95 word-page time (R5 trigger: 500 ms).

## 8. Licence and attribution obligations

I am not a lawyer; this lists what the sources say. Have the licensing of
displayed example sentences checked, especially for News Crawl.

Current state: footer says "Daten: Leipzig Corpora Collection"
(`frontend/src/components/Layout.tsx`); the Impressum mentions the corpus
(`frontend/src/routes/Impressum.tsx`). There is no licence name, link,
citation or note that the data were changed.

- **Leipzig (CC BY for downloadable corpora, per search-result quote of the
  usage page)**: name the corpus and year, link the licence, say the data was
  processed. The project asks for the citation "Leipzig Corpora Collection
  (YEAR): description, dataset label, URL"; the paper to cite is Goldhahn,
  Eckart, Quasthoff, LREC 2012 (also in the lab README). Resolve the CC BY
  versus CC BY-NC conflict (HF mirror says NC; the usage page text reads "private
  and scientific use" for data and applications) by reading the official page.
- **News Crawl**: cite the WMT overview paper (README); keep a take-down contact
  on the site; the CC0 covers packaging only.
- **Wikipedia and Wiktionary (CC BY-SA)**: per-example credit (article title and
  link) and share-alike for adapted material. Verbatim example sentences are
  copies, so the sentence table carries the licence.
- **Tatoeba (CC BY 2.0 FR)**: credit Tatoeba and contributors.
- **OpenThesaurus (CC BY-SA 4.0 or LGPL, v)**: link `openthesaurus.de`.
- **Datenschutz and Impressum**: example sentences from news and web can name
  real people. Add a note on the source of the sentences and a way to request
  removal. UNVERIFIED which obligations apply under GDPR and DDG for such quotes.
- **Common Crawl derived data (FineWeb-2, mC4, HPLT, OSCAR)**: dataset licence
  covers packaging; text rights stay with sites, and use is bound by Common
  Crawl terms (`https://commoncrawl.org/terms-of-use`, content not read in detail).
- **DWDS, DeReKo**: not usable for bulk extraction; the DWDS terms expressly
  reserve text and data mining.

## 9. Five other ways to fix rare headwords, ranked by value for the work

1. **Lower the adjacency floor from 3 to 2, with a dispersion check and
   shrinkage** (effort S, data already in hand).
   - Measured: rarest band 1.4 to 3.3 partners, coverage 79 % to 97 %; pairs
     610,794 against 329,199 (section 2).
   - Cost: VM none (query-side, as #79); laptop none.
   - Risk: #79 found count-2 pairs mixed (*Kaffee schlürfen* next to
     *Fahrrad codieren*). Mitigate by requiring 2 distinct sources (Leipzig
     `sources.txt` has the URL), and rank with a smoothed logDice (add-k on
     both counts) so one-off pairs of rare lemmas do not outrank.
   - Validate with section 7, items 3 and 4, before shipping.
2. **Bootstrap from the lab's 3M parse** (effort M). Derive adjacency and
   adjective-attribute counts from the three CoNLL-U files, no re-tagging.
   - Effect: about 3 times the data; extrapolated 329k to about 1M pairs with 3+,
     rare band about 6 partners.
   - Cost: laptop 1-2 days of coding plus an hour of reading 3.9 GB; VM about 2-3 times
     the adjacency rows.
   - Risks: Stanza lemmas differ from spaCy's in the app (open item "one lemma
     authority"); web boilerplate needs the lab's filter; Wikipedia register
     skews rankings. Keep a genre column.
3. **Seed with Wiktionary "Charakteristische Wortkombinationen"** (effort S-M).
   32,377 German pages in the local dump (Oct 2026 file; script in the scratchpad
   of this session). Editor-curated, so attested, and helps mid-frequency words
   the corpus misses; also doubles as the recall test set. Cost: small TSV.
   Risks: sparse for rare words (*Sitzung* none); free text with markup needs
   parsing; CC BY-SA applies to the derived list (UNVERIFIED for Wiktionary,
   Wikimedia terms not read in this session).
4. **Pool compound heads and umlaut plurals** (effort M). Pool umlaut plural
   splits (*Räder/Rad*; #79 measured 148 plural lemmas Stanza maps to the
   singular and about 2,000 cut-off lemmas) and, for rare compounds, show the
   head noun's partners labelled "vom Grundwort". Gains modest on frequent words,
   real for rare compounds. Needs a compound splitter (candidates not evaluated;
   licences UNVERIFIED). Risk: head meaning drift (*Bundesverfassungsgericht*
   is not a *Gericht* in every sense).
5. **Embedding fallback for rare words, labelled as inferred** (effort L). For a
   headword under about 20 sentences, take its nearest frequent neighbours and
   offer their partners as "ähnliche Wörter verbinden sich mit ...". Keep a
   hapax pair only if a neighbour supports it. Needs vectors (fastText `cc.de.300`
   is 1.28 GB gz, licence UNVERIFIED); neighbours precomputed offline; VM only a
   table. Risk: low precision, and inference must never look like attested
   data.

A larger Leipzig size is not available publicly (section 3); a second genre is
part of way 2; downloading News Crawl is the main recommendation in section 4.

## 10. Assumptions I could not verify

- The Leipzig download page, usage page and FAQ were behind an Anubis check;
  I did not bypass it. Available sizes, the exact CC BY wording and version,
  and any statement on sentence scrambling are from search-result summaries.
- Whether Leipzig sells or gives sizes above 1M.
- Wikipedia sentence count (about 100M), DWDS Kernkorpus 21 size (about 15M
  tokens seen in a search snippet), CC-100 and mC4 German token counts.
- Any licence for OpenSubtitles on OPUS, GC4, DeReKoGram, fastText vectors,
  Wiktionary and the Bundestag protocols other than as quoted.
- The legal question whether News Crawl sentences may be displayed.
- All run-time estimates (scaled from README and log rates), the 10x
  extrapolation of the learning curve, and the 460M-line total for German
  News Crawl (computed from gz sizes and one measured ratio).
- That a gzip prefix of the News Crawl file is a uniform random sample: the
  README says the files are shuffled; I did not test uniformity.
- Tatoeba's German sentence count was read from a loosely parsed page.

## 11. Disclosure

One download broke the 50 MB rule: a range request on the 2025 News Crawl file
(`curl -r 0-3000000`) was ignored by the server and 389 MB came down before the
timeout. I used it for the measurements in section 2 and deleted it at once. Only a
3,000-line sample remains in the scratchpad.

## Sources

- https://data.statmt.org/news-crawl/de/ and /README
- https://wortschatz.uni-leipzig.de/en/documentation, /usage, /download (via search results; direct fetch blocked)
- https://corpora.uni-leipzig.de/en and /fr (via search results)
- https://huggingface.co/datasets/Texttechnologylab/leipzig-corpora-collection
- https://huggingface.co/datasets/rustemgareev/wortschatz
- https://huggingface.co/datasets/coral-nlp/german-commons and https://arxiv.org/html/2510.13996v1
- https://huggingface.co/datasets/HuggingFaceFW/fineweb-2
- https://hplt-project.org/datasets/v2.0
- https://huggingface.co/datasets/oscar-corpus/OSCAR-2301
- https://huggingface.co/datasets/allenai/c4 and https://huggingface.co/datasets/wikimedia/wikipedia
- https://data.statmt.org/cc-100/de.txt.xz and https://dumps.wikimedia.org/dewiki/latest/
- https://opus.nlpl.eu/opusapi/ (OpenSubtitles, Europarl, Tatoeba) and https://www.statmt.org/europarl/
- https://tatoeba.org/en/downloads and https://www.openthesaurus.de/about/download
- https://www.dwds.de/d/korpora, /nutzungsbedingungen, https://www.ids-mannheim.de/digspra/kl/projekte/korpora/ and .../verfuegbarkeit/
- https://www.ims.uni-stuttgart.de/documents/ressourcen/korpora/tiger-corpus/license/htmlicense.html
- https://german-nlp-group.github.io/projects/gc4-corpus.html
- https://commoncrawl.org/terms-of-use
