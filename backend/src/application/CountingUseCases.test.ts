import { test } from "node:test";
import assert from "node:assert/strict";
import type { CollocationCheck, CollocationResponse } from "@collocations/types";
import type { UsageCounter, UsageKind } from "./ports/out/UsageCounter.ts";
import { CountingCheckCollocation, CountingLookupCollocations, CountingPractisePrepositions, CountingPractiseVerbs } from "./CountingUseCases.ts";

function recorder(behaviour: "ok" | "reject" | "hang" = "ok") {
  const kinds: UsageKind[] = [];
  const counter: UsageCounter = {
    record: (kind) => {
      kinds.push(kind);
      if (behaviour === "reject") return Promise.reject(new Error("db down"));
      if (behaviour === "hang") return new Promise(() => {});
      return Promise.resolve();
    },
  };
  return { counter, kinds };
}

const found = { word: "Frage" } as unknown as CollocationResponse;
const parsed = { parsed: true, relation: "obj" } as unknown as CollocationCheck;

const quiet = { error: () => {} };

test("a found word page is counted once; a missing one is not", async () => {
  const { counter, kinds } = recorder();
  const lookup = new CountingLookupCollocations({ lookup: async (w) => (w === "Frage" ? found : null) }, counter, quiet);
  assert.equal(await lookup.lookup("Frage"), found);
  assert.equal(await lookup.lookup("zzz"), null);
  assert.deepEqual(kinds, ["word_page"]);
});

test("a parsed check is counted once; an unparsed one is not", async () => {
  const { counter, kinds } = recorder();
  const check = new CountingCheckCollocation(
    { check: async (q) => (q === "Sport machen" ? parsed : { parsed: false }) },
    counter,
    quiet,
  );
  assert.equal(await check.check("Sport machen"), parsed);
  assert.deepEqual(await check.check("Hallo"), { parsed: false });
  assert.deepEqual(kinds, ["check"]);
});

test("an adjective check is counted as check_adj, keeping the verb-check baseline (#74)", async () => {
  const { counter, kinds } = recorder();
  const adjective = { parsed: true, relation: "amod" } as unknown as CollocationCheck;
  const verb = { parsed: true, relation: "obj" } as unknown as CollocationCheck;
  const check = new CountingCheckCollocation(
    { check: async (q) => (q === "schwerer Regen" ? adjective : verb) },
    counter,
    quiet,
  );
  await check.check("schwerer Regen");
  await check.check("Sport machen");
  assert.deepEqual(kinds, ["check_adj", "check"]);
});

test("a prepositional check is counted as check_obl (#76)", async () => {
  const { counter, kinds } = recorder();
  const prepositional = { parsed: true, relation: "obl" } as unknown as CollocationCheck;
  const check = new CountingCheckCollocation({ check: async () => prepositional }, counter, quiet);
  await check.check("an der Sitzung teilnehmen");
  assert.deepEqual(kinds, ["check_obl"]);
});

test("a failing counter is logged and never fails the request", async () => {
  const { counter } = recorder("reject");
  const errors: unknown[] = [];
  const lookup = new CountingLookupCollocations({ lookup: async () => found }, counter, { error: (...a) => errors.push(a) });
  assert.equal(await lookup.lookup("Frage"), found);
  await new Promise((r) => setImmediate(r));
  assert.equal(errors.length, 1);
});

test("a slow counter does not delay the response", async () => {
  const { counter } = recorder("hang");
  const check = new CountingCheckCollocation({ check: async () => parsed }, counter, quiet);
  assert.equal(await check.check("Sport machen"), parsed); // would never resolve if awaited
});

test("a dative check is counted as check, like the object check (#107)", async () => {
  const { counter, kinds } = recorder();
  const dative = { parsed: true, relation: "dat" } as unknown as CollocationCheck;
  await new CountingCheckCollocation({ check: async () => dative }, counter, quiet).check("der Frage nachgehen");
  assert.deepEqual(kinds, ["check"]);
});

test("an opened practice is counted once as practice; a word without one is not (#137)", async () => {
  const { counter, kinds } = recorder();
  const practice = { noun: "Frage", gaps: [], verbs: [] };
  const practise = new CountingPractiseVerbs({ practise: async (word) => (word === "Frage" ? practice : null) }, counter, quiet);
  assert.equal(await practise.practise("Frage"), practice);
  assert.equal(await practise.practise("Rolle"), null);
  assert.deepEqual(kinds, ["practice"]);
});

test("an opened preposition practice has its own kind (#139)", async () => {
  const { counter, kinds } = recorder();
  const practice = { word: "Kritik", gaps: [] };
  const practise = new CountingPractisePrepositions({ practise: async (word) => (word === "Kritik" ? practice : null) }, counter, quiet);
  assert.equal(await practise.practise("Kritik"), practice);
  assert.equal(await practise.practise("Rolle"), null);
  assert.deepEqual(kinds, ["practice_prep"]);
});
