import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { openTestDatabase } from "./testDatabase.ts";

// Decision #126: the real loader script against the throwaway database, with
// its own review file and sentence file.

const LOADER = path.join(import.meta.dirname, "../../../../database/scripts/load-adverb-verbs.ts");

const db = await openTestDatabase();
const dir = mkdtempSync(path.join(tmpdir(), "adverb-verbs-"));

beforeEach(() => db.reset());
after(async () => {
  rmSync(dir, { recursive: true, force: true });
  await db.close();
});

function load(review: string[], examples: string[]) {
  writeFileSync(path.join(dir, "adverb_verbs.tsv"), review.map((l) => `${l}\n`).join(""));
  writeFileSync(path.join(dir, "adverb_verb_examples.tsv"), examples.map((l) => `${l}\n`).join(""));
  return spawnSync(process.execPath, [LOADER], {
    env: {
      ...process.env,
      DATABASE_URL: (db.pool.options as { connectionString: string }).connectionString,
      DATA_DIR: dir,
      REVIEWS_DIR: dir,
    },
    encoding: "utf8",
  });
}

const examples = [
  "ablehnen\tstrikt\t1\tDer Großteil lehnt das strikt ab.\tstrikt\tlehnt",
  "ablehnen\tstrikt\t2\tSie lehnen es strikt ab.\tstrikt\tlehnen",
  "auslösen\tweltweit\t1\tDas löste weltweit Proteste aus.\tweltweit\tlöste",
];

test("loads the kept pairs with their sentences, and filters the sentences of dropped pairs", async () => {
  const result = load(
    ["keep\tablehnen\tstrikt\tstrikt ablehnen\t812.5\t140", "drop\tauslösen\tweltweit\tweltweit auslösen\t40.1\t12"],
    examples,
  );
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.deepEqual((await db.pool.query("SELECT verb, adverb, phrase, score, pair_freq FROM adverb_verbs")).rows, [
    { verb: "ablehnen", adverb: "strikt", phrase: "strikt ablehnen", score: 812.5, pair_freq: 140 },
  ]);
  assert.deepEqual((await db.pool.query("SELECT verb, rank FROM adverb_verb_examples ORDER BY rank")).rows, [
    { verb: "ablehnen", rank: 1 },
    { verb: "ablehnen", rank: 2 },
  ]);
});

test("a kept pair without a sentence is left out, but too many of them stop the load", async () => {
  const many = Array.from({ length: 150 }, (_, i) => `ablehnen\ta${i}\t1\tSatz ${i}.\ta${i}\tlehnt`);
  const review = [...Array.from({ length: 150 }, (_, i) => `keep\tablehnen\ta${i}\ta${i} ablehnen\t20\t5`), "keep\treifen\tschnell\tschnell reifen\t20.95\t7"];
  const ok = load(review, many);
  assert.equal(ok.status, 0, `${ok.stdout}\n${ok.stderr}`);
  assert.equal((await db.pool.query("SELECT 1 FROM adverb_verbs")).rows.length, 150);

  const broken = load(review, many.slice(0, 100));
  assert.notEqual(broken.status, 0);
  assert.match(broken.stderr + broken.stdout, /51 of 151 lines/);
});

test("an unreviewed line refuses the load and keeps the old rows", async () => {
  assert.equal(load(["keep\tablehnen\tstrikt\tstrikt ablehnen\t812.5\t140"], examples).status, 0);
  const result = load(["keep\tablehnen\tstrikt\tstrikt ablehnen\t812.5\t140", "?\tvermissen\tsehr\tsehr vermissen\t30\t9"], examples);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr + result.stdout, /1 unreviewed adverb lines/);
  assert.equal((await db.pool.query("SELECT 1 FROM adverb_verbs")).rows.length, 1);
});
