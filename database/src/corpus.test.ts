import assert from "node:assert/strict";
import test from "node:test";
import { requireCorpusPrefix } from "./corpus.ts";

test("requireCorpusPrefix returns the given prefix", () => {
  assert.equal(requireCorpusPrefix({ CORPUS_PREFIX: "deu_news_2025_1M" }), "deu_news_2025_1M");
});

test("requireCorpusPrefix refuses a missing or blank prefix", () => {
  assert.throws(() => requireCorpusPrefix({}), /CORPUS_PREFIX is not set/);
  assert.throws(() => requireCorpusPrefix({ CORPUS_PREFIX: "  " }), /CORPUS_PREFIX is not set/);
});
