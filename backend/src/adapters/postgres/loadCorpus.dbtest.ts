import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "pg";
import { openTestDatabase } from "./testDatabase.ts";

// Decision #113: the real script, a tiny package, next to the test database.

const SCRIPT = path.join(import.meta.dirname, "../../../../database/scripts/load-corpus.ts");
const VERB_FORMS = path.join(import.meta.dirname, "../../../../database/scripts/load-verb-forms.ts");
const TARGET = "collocations_dbtest_load";

const db = await openTestDatabase();
const liveUrl = (db.pool.options as { connectionString: string }).connectionString;
const dirs: string[] = [];

function urlOf(database: string): string {
  const url = new URL(liveUrl);
  url.pathname = `/${database}`;
  return url.toString();
}

async function query<Row extends object>(database: string, sql: string): Promise<Row[]> {
  const client = new Client({ connectionString: urlOf(database) });
  await client.connect();
  try {
    return (await client.query<Row>(sql)).rows;
  } finally {
    await client.end();
  }
}

const dropTarget = () => db.pool.query(`DROP DATABASE IF EXISTS "${TARGET}" WITH (FORCE)`);
const exists = async () =>
  (await db.pool.query("SELECT 1 FROM pg_database WHERE datname = $1", [TARGET])).rows.length === 1;

beforeEach(async () => {
  await dropTarget();
  await db.reset();
});
after(async () => {
  await dropTarget();
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
  await db.close();
});

// 10,000 tokens, with the token shares the checks expect of one package.
const FILES: Record<string, string> = {
  "mini-words.txt": "1\tHaus\t5000\n2\tgroß\t2000\n3\tauf\t2000\n4\twarten\t1000\n5\tund\t900\n",
  "mini-co_n.txt": "2\t1\t40\t12.5\n5\t1\t9\t1.5\n",
  "mini-sentences.txt": "1\tDas ist ein groß Haus.\n2\tWarten.\n",
  "sentence_simplicity.tsv": "1\t5\t1\n2\t1\t1\n",
  "word_pos.tsv": "Haus\tNOUN\t6700\ngroß\tADJ\t1000\nauf\tADP\t1000\nwarten\tVERB\t970\n",
  "word_lemma.tsv": "Haus\tHaus\t6700\ngroß\tgroß\t1000\nauf\tauf\t1000\nwarten\twarten\t970\n",
  "lemma_collocations.tsv": "groß\tHaus\t6390\n",
  "verb_preposition.tsv": "warten\tauf\tAkkusativ\t525\n",
  "adjective_attribute.tsv": "Haus\tgroß\t971\n",
  "adjective_attribute_examples.tsv": "Haus\tgroß\tDas große Haus.\tHaus\tgroße\n",
  "lab_verb_pairs.tsv":
    "obl\twarten\tauf\tHaus\tauf das Haus\t85\t12\t3.2\t0.008\tAkkusativ\nobj\tabwarten\t\tHaus\tHaus\t40\t6\t2.0\t0.004\t\n",
  "lab_verb_pair_examples.tsv": "obl\twarten\tauf\tHaus\t1\tEr wartet auf das Haus.\twartet\tHaus\n",
  "lab_noun_genders.tsv": "Haus\tdas\n",
  "lab_verb_pairs.manifest": "pairs\t2\nexamples\t1\ngenders\t1\n",
  "verb_forms.tsv": "warten\twartet\twartete\tgewartet\thaben\nabwarten\twartet ab\twartete ab\tabgewartet\thaben\n",
  "noun_forms.tsv": "Haus\tHauses\tHäuser\tf\n",
  "noun_declensions.tsv":
    "Haus\tHaus\tHaus\tHaus\tHauses\tHäuser\tHäuser\tHäusern\tHäuser\nMontag\tMontag\tMontag\tMontag\tMontags\t\t\t\t\n",
  "adjective_forms.tsv": "groß\tgrößer\tam größten\n",
  "noun_compounds.tsv": "Haus\tHochhaus\t12\n",
  "adverb_verb_examples.tsv": "warten\tgeduldig\t1\tSie wartet geduldig.\tgeduldig\twartet\n",
};

// The real word_prepositions review (#106), and a one-line adverb review (#126)
// that the mini package has a sentence for.
const REVIEWS = path.join(import.meta.dirname, "../../../../database/reviews");
const reviewsDir = mkdtempSync(path.join(tmpdir(), "mini-reviews-"));
dirs.push(reviewsDir);
copyFileSync(path.join(REVIEWS, "word_prepositions.tsv"), path.join(reviewsDir, "word_prepositions.tsv"));
writeFileSync(path.join(reviewsDir, "adverb_verbs.tsv"), "keep\twarten\tgeduldig\tgeduldig warten\t50.5\t12\n");

function environment(files: Record<string, string> = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "mini-corpus-"));
  dirs.push(dir);
  for (const [name, text] of Object.entries({ ...FILES, ...files })) writeFileSync(path.join(dir, name), text);
  return { ...process.env, DATABASE_URL: liveUrl, DATA_DIR: dir, REVIEWS_DIR: reviewsDir, CORPUS_PREFIX: "mini", TARGET_DATABASE: TARGET };
}

function load(files?: Record<string, string>) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT], { env: environment(files), encoding: "utf8" });
  return { status, output: `${stdout}\n${stderr}` };
}

test("builds a finished database and carries the usage counts over, the day unchanged", async () => {
  await db.pool.query("INSERT INTO usage_counts VALUES ('2026-11-30', 'check', 20), ('2026-12-01', 'word_page', 2)");
  const { status, output } = load();
  assert.equal(status, 0, output);

  assert.deepEqual(await query(TARGET, "SELECT day::text, kind, count FROM usage_counts ORDER BY day"), [
    { day: "2026-11-30", kind: "check", count: 20 },
    { day: "2026-12-01", kind: "word_page", count: 2 },
  ]);
  assert.deepEqual(
    await query(
      TARGET,
      `SELECT a.lemma AS left, b.lemma AS right, cooccurrence FROM lemma_collocations c
       JOIN lemmas a ON a.id = c.left_lemma_id JOIN lemmas b ON b.id = c.right_lemma_id`,
    ),
    [{ left: "groß", right: "Haus", cooccurrence: 6390 }],
  );
  assert.deepEqual(await query(TARGET, "SELECT f.frequency FROM lemma_frequency f JOIN lemmas l ON l.id = f.lemma_id WHERE l.lemma = 'Haus'"), [
    { frequency: 5000 },
  ]);
  assert.deepEqual(await query(TARGET, "SELECT sentence FROM sentences JOIN collocation_examples ON sentence_id = id"), [
    { sentence: "Das ist ein groß Haus." },
  ]);
  // Decision #130: derived after verb_forms and the lab pairs.
  assert.deepEqual(await query(TARGET, "SELECT verb, base, particle, frequency FROM particle_verbs"), [
    { verb: "abwarten", base: "warten", particle: "ab", frequency: 6 },
  ]);
  const [row] = await query<{ package: string; files: Record<string, string> }>(TARGET, "SELECT package, files FROM corpus_loads");
  assert.equal(row.package, "mini");
  assert.deepEqual(Object.keys(row.files).sort(), [...Object.keys(FILES), "reviews/word_prepositions.tsv", "reviews/adverb_verbs.tsv"].sort());
  assert.match(output, /NOTE: 1 noun_compounds .*after the swap/);
  assert.deepEqual((await db.pool.query("SELECT 1 FROM words")).rows, []);
});

for (const [file, text] of [
  ["word_pos.tsv", FILES["word_pos.tsv"].replace("6700", "5500")],
  ["word_lemma.tsv", FILES["word_lemma.tsv"].replace("6700", "5500")],
  ["lemma_collocations.tsv", "groß\tHaus\t5900\n"],
  ["verb_preposition.tsv", "warten\tauf\tAkkusativ\t445\n"],
  ["adjective_attribute.tsv", "Haus\tgroß\t780\n"],
  ["adjective_attribute_examples.tsv", FILES["adjective_attribute_examples.tsv"] + "Haus\twarten\tx\ty\tz\n"],
] as const) {
  test(`a ${file} that is cut short or from another package fails and leaves nothing`, async () => {
    const { status, output } = load({ [file]: text });
    assert.equal(status, 1, output);
    assert.match(output, new RegExp(`${file.replace(".", "\\.")}: `));
    assert.equal(await exists(), false);
  });
}

test("a file broken half-way through fails and leaves nothing", async () => {
  const { status } = load({ "noun_forms.tsv": "kaputt\n" });
  assert.equal(status, 1);
  assert.equal(await exists(), false);
});

test("an existing target is left alone, and the message says how to look at it", async () => {
  await db.pool.query(`CREATE DATABASE "${TARGET}"`);
  await query(TARGET, "CREATE TABLE mine (x int)");
  const { status, output } = load();
  assert.equal(status, 1);
  assert.match(output, /already exists.*corpus_loads.*DROP DATABASE/s);
  assert.deepEqual(await query(TARGET, "SELECT count(*)::int AS n FROM mine"), [{ n: 0 }]);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  test(`${signal} stops the load and leaves nothing`, async () => {
    const many = Array.from({ length: 400_000 }, (_, i) => `${i + 10}\tWort${i}x\t1\n`).join("");
    const child = spawn(process.execPath, [SCRIPT], { env: environment({ "mini-words.txt": many }) });
    let output = "";
    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    const closed = new Promise<number | null>((resolve) => child.on("close", (code) => resolve(code)));
    while (!(await exists())) await new Promise((resolve) => setTimeout(resolve, 50));
    child.kill(signal);
    assert.equal(await closed, 1, output);
    assert.match(output, new RegExp(`stopped by ${signal}`));
    assert.equal(await exists(), false);
  });
}

test("a table loader that fails exits 1, keeps the old rows and does not say done", async () => {
  await db.pool.query("INSERT INTO verb_forms VALUES ('gehen', 'geht', 'ging', 'gegangen', 'sein')");
  const env = environment({ "verb_forms.tsv": `${FILES["verb_forms.tsv"]}kaputt\n` });
  const { status, stdout } = spawnSync(process.execPath, [VERB_FORMS], { env, encoding: "utf8" });
  assert.equal(status, 1);
  assert.doesNotMatch(stdout, /done/);
  assert.deepEqual((await db.pool.query("SELECT verb FROM verb_forms")).rows, [{ verb: "gehen" }]);
});

test("a table loader reports what it replaced and which lab verbs have no forms", async () => {
  await db.pool.query(
    `INSERT INTO lab_verb_pairs (relation, verb, prep, noun, phrase_noun, score, pair_freq)
     VALUES ('obj', 'sich warten', '', 'Haus', 'Haus', 1, 5), ('obj', 'bauen', '', 'Haus', 'Haus', 1, 5)`,
  );
  const { status, stdout } = spawnSync(process.execPath, [VERB_FORMS], { env: environment(), encoding: "utf8" });
  assert.equal(status, 0);
  assert.match(stdout, /2 rows loaded; replaced verb_forms/);
  assert.match(stdout, /1 of 2 lab verbs have no forms \(e\.g\. bauen\)/);
});
