import assert from "node:assert/strict";
import test from "node:test";
import { assertSameCorpus, assertWordsFromCorpus, requireCorpusPrefix, wordMatches } from "./corpus.ts";

test("requireCorpusPrefix returns the given prefix", () => {
  assert.equal(requireCorpusPrefix({ CORPUS_PREFIX: "deu_news_2025_1M" }), "deu_news_2025_1M");
});

test("requireCorpusPrefix refuses a missing or blank prefix", () => {
  assert.throws(() => requireCorpusPrefix({}), /CORPUS_PREFIX is not set/);
  assert.throws(() => requireCorpusPrefix({ CORPUS_PREFIX: "  " }), /CORPUS_PREFIX is not set/);
});

test("assertSameCorpus accepts the measured 1M rates", () => {
  assertSameCorpus({ matched: 684896, total: 715178 }, "word_pos.tsv");
  assertSameCorpus({ matched: 669577, total: 680097 }, "word_lemma.tsv");
});

test("assertSameCorpus refuses 1M files on the 100K words (measured 20 %)", () => {
  assert.throws(() => assertSameCorpus({ matched: 147641, total: 715178 }, "word_pos.tsv"), /word_pos\.tsv.*20\.6 %/);
});

test("assertSameCorpus refuses at the boundary and an empty file", () => {
  assertSameCorpus({ matched: 90, total: 100 }, "f");
  assert.throws(() => assertSameCorpus({ matched: 89, total: 100 }, "f"));
  assert.throws(() => assertSameCorpus({ matched: 0, total: 0 }, "f"), /empty/);
});

test("wordMatches counts lines whose first field is a loaded word, blank lines aside", async () => {
  const lines = (async function* () { yield "Haus\tNOUN\t3"; yield ""; yield "Fehlt\tNOUN\t1"; yield "Haus\tVERB\t1"; })();
  assert.deepEqual(await wordMatches(lines, (w) => w === "Haus"), { matched: 2, total: 3 });
});

const words = (...l: string[]) => (async function* () { yield* l; })();

test("assertWordsFromCorpus accepts loaded words that carry the file's ids", async () => {
  await assertWordsFromCorpus(new Map([[570, "Entscheidung"]]), words("1\tder\t9", "570\tEntscheidung\t2998"), "f");
});

test("assertWordsFromCorpus refuses a different or missing word under an id, and no words", async () => {
  await assert.rejects(assertWordsFromCorpus(new Map([[664, "Entscheidung"]]), words("664\tPolen\t1"), "f"), /f/);
  await assert.rejects(assertWordsFromCorpus(new Map([[664, "Entscheidung"]]), words("1\tder\t9"), "f"));
  await assert.rejects(assertWordsFromCorpus(new Map(), words("1\tder\t9"), "f"), /no words/);
});
