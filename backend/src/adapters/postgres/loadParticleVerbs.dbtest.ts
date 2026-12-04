import { spawnSync } from "node:child_process";
import path from "node:path";
import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { openTestDatabase } from "./testDatabase.ts";

// Decision #130: the real loader script, derived from the tables already loaded.

const LOADER = path.join(import.meta.dirname, "../../../../database/scripts/load-particle-verbs.ts");

const db = await openTestDatabase();
beforeEach(() => db.reset());
after(() => db.close());

function load() {
  return spawnSync(process.execPath, [LOADER], {
    env: { ...process.env, DATABASE_URL: (db.pool.options as { connectionString: string }).connectionString },
    encoding: "utf8",
  });
}

async function verb(verb: string, praesens: string) {
  await db.pool.query("INSERT INTO verb_forms VALUES ($1, $2, 'x', 'x', 'haben')", [verb, praesens]);
}

async function pair(verb: string, noun: string, pairFreq: number, surfaces: string[] = []) {
  await db.pool.query(
    "INSERT INTO lab_verb_pairs (relation, verb, prep, noun, phrase_noun, score, pair_freq) VALUES ('obj', $1, '', $2, $2, 50, $3)",
    [verb, noun, pairFreq],
  );
  for (const [i, surface] of surfaces.entries()) {
    await db.pool.query(
      "INSERT INTO lab_verb_pair_examples VALUES ('obj', $1, '', $2, $3, 'Satz.', $4, $2)",
      [verb, noun, i + 1, surface],
    );
  }
}

test("derives particle verbs, counting the reflexive, and drops an unsplit two-way prefix", async () => {
  for (const [v, p] of [["nehmen", "nimmt"], ["sehen", "sieht"], ["geben", "gibt"], ["aufnehmen", "nimmt auf"],
    ["umsehen", "sieht um"], ["umgeben", "gibt um"], ["mitnehmen", "nimmt mit"]]) await verb(v, p);
  await pair("aufnehmen", "Kontakt", 40);
  await pair("sich umsehen", "Stadt", 3, ["sieht"]);
  await pair("sich umsehen", "Laden", 3, ["umsehen"]);
  await pair("umgeben", "Mauer", 30, ["umgeben", "umgibt"]);
  await pair("mitnehmen", "Kind", 2);

  const result = load();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /2 particle verbs under 2 base verbs/);
  assert.deepEqual((await db.pool.query("SELECT verb, base, particle, frequency FROM particle_verbs ORDER BY verb")).rows, [
    { verb: "aufnehmen", base: "nehmen", particle: "auf", frequency: 40 },
    { verb: "umsehen", base: "sehen", particle: "um", frequency: 6 },
  ]);
});
