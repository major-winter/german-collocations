import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { openTestDatabase } from "./testDatabase.ts";

// Decision #102: the loader writes the lab's pmi and noun_share columns
// (9-column pair lines) and loads NULL for an export from before them
// (7 columns). It runs as the real script against the throwaway database.

const LOADER = path.join(import.meta.dirname, "../../../../database/scripts/load-lab-verb-pairs.ts");

const db = await openTestDatabase();
const dir = mkdtempSync(path.join(tmpdir(), "lab-export-"));

beforeEach(() => db.reset());
after(async () => {
  rmSync(dir, { recursive: true, force: true });
  await db.close();
});

function load(pairLines: string[]) {
  writeFileSync(path.join(dir, "lab_verb_pairs.tsv"), pairLines.map((l) => `${l}\n`).join(""));
  writeFileSync(path.join(dir, "lab_verb_pair_examples.tsv"), "");
  writeFileSync(path.join(dir, "lab_noun_genders.tsv"), "Frau\tdie\n");
  writeFileSync(
    path.join(dir, "lab_verb_pairs.manifest"),
    `pairs\t${pairLines.length}\nexamples\t0\ngenders\t1\n`,
  );
  const result = spawnSync(process.execPath, [LOADER], {
    env: {
      ...process.env,
      DATABASE_URL: (db.pool.options as { connectionString: string }).connectionString,
      DATA_DIR: dir,
    },
    encoding: "utf8",
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
}

async function stored() {
  const { rows } = await db.pool.query<{ verb: string; pmi: number | null; noun_share: number | null }>(
    "SELECT verb, pmi, noun_share FROM lab_verb_pairs ORDER BY verb",
  );
  return rows;
}

test("a 9-column pair line loads its pmi and noun share (#102)", async () => {
  load([
    "obj\tangreifen\t\tFrau\teine Frau\t85\t12\t3.2\t0.00812",
    "obj\tpflücken\t\tFrau\tFrau\t40\t6\t6.5\t0.002",
  ]);
  assert.deepEqual(await stored(), [
    { verb: "angreifen", pmi: 3.2, noun_share: 0.00812 },
    { verb: "pflücken", pmi: 6.5, noun_share: 0.002 },
  ]);
});

test("a 7-column pair line, from an export before pmi, loads NULL (#102)", async () => {
  load(["obj\tangreifen\t\tFrau\teine Frau\t85\t12"]);
  assert.deepEqual(await stored(), [{ verb: "angreifen", pmi: null, noun_share: null }]);
});

// Decision #108: the tenth column, the case of the phrase.

async function storedCases() {
  const { rows } = await db.pool.query<{ verb: string; phrase_case: string | null }>(
    "SELECT verb, phrase_case FROM lab_verb_pairs ORDER BY verb",
  );
  return rows;
}

test("a 10-column pair line loads its phrase case, empty as NULL (#108)", async () => {
  load([
    "obl\tantworten\tauf\tFrage\tauf die Frage\t85\t12\t3.2\t0.008\tAkkusativ",
    "dat\thelfen\t\tMensch\tden Menschen\t40\t6\t6.5\t0.002\tDativ",
    "nsubj\tkommen\t\tKritik\tdie Kritik\t40\t6\t6.5\t0.002\t",
  ]);
  assert.deepEqual(await storedCases(), [
    { verb: "antworten", phrase_case: "Akkusativ" },
    { verb: "helfen", phrase_case: "Dativ" },
    { verb: "kommen", phrase_case: null },
  ]);
});

test("a 9-column pair line, from an export before the phrase case, loads NULL (#108)", async () => {
  load(["obj\tangreifen\t\tFrau\teine Frau\t85\t12\t3.2\t0.00812"]);
  assert.deepEqual(await storedCases(), [{ verb: "angreifen", phrase_case: null }]);
});

test("the table refuses a phrase case that is neither case (#108)", async () => {
  await db.pool.query(
    "INSERT INTO lab_verb_pairs (relation, verb, prep, noun, phrase_noun, score, pair_freq, phrase_case) " +
      "VALUES ('obj', 'machen', '', 'Plan', 'den Plan', 1, 5, 'Akkusativ')",
  );
  await assert.rejects(
    db.pool.query(
      "INSERT INTO lab_verb_pairs (relation, verb, prep, noun, phrase_noun, score, pair_freq, phrase_case) " +
        "VALUES ('obj', 'machen', '', 'Kritik', 'die Kritik', 1, 5, 'Genitiv')",
    ),
    /phrase_case/,
  );
});
