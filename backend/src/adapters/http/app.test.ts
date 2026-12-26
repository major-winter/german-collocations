import { after, test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import type { CollocationCheck, CollocationResponse } from "@collocations/types";
import type { CheckCollocation } from "../../application/ports/in/CheckCollocation.ts";
import type { LookupCollocations } from "../../application/ports/in/LookupCollocations.ts";
import type { PractisePrepositions } from "../../application/ports/in/PractisePrepositions.ts";
import type { PractiseVerbs } from "../../application/ports/in/PractiseVerbs.ts";
import { createHttpApp, SMOKE_HEADER } from "./app.ts";

// Decision #131: a request with the smoke header goes to the uncounted use
// cases, every other request to the counted ones.

const calls: string[] = [];
const page = { word: "x", collocations: [], verbNounPairs: null, rektion: [] } as CollocationResponse;
const lookup = (name: string): LookupCollocations => ({ lookup: async () => { calls.push(name); return page; } });
const check = (name: string): CheckCollocation => ({
  check: async () => { calls.push(name); return { parsed: false } as CollocationCheck; },
});
const practise = (name: string): PractiseVerbs => ({
  practise: async () => { calls.push(name); return { noun: "x", gaps: [], verbs: [] }; },
});
const practisePrepositions = (name: string): PractisePrepositions => ({
  practise: async () => { calls.push(name); return { word: "x", gaps: [] }; },
});
const none = { search: async () => [] } as never;

const server = createHttpApp({
  lookupCollocations: lookup("counted lookup"),
  checkCollocation: check("counted check"),
  practiseVerbs: practise("counted practice"),
  practisePrepositions: practisePrepositions("counted prepositions"),
  searchWords: none,
  suggestLemmas: none,
  uncounted: {
    lookupCollocations: lookup("uncounted lookup"),
    checkCollocation: check("uncounted check"),
    practiseVerbs: practise("uncounted practice"),
    practisePrepositions: practisePrepositions("uncounted prepositions"),
  },
}).listen(0);
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
after(() => server.close());

async function get(path: string, headers: Record<string, string> = {}): Promise<string> {
  calls.length = 0;
  const res = await fetch(base + path, { headers });
  assert.equal(res.status, 200);
  return calls.join();
}

test("the smoke header is X-Smoke-Test", () => {
  assert.equal(SMOKE_HEADER, "X-Smoke-Test");
});

test("a request without the smoke header is counted", async () => {
  assert.equal(await get("/api/collocations/nehmen"), "counted lookup");
  assert.equal(await get("/api/check?q=Sport%20machen"), "counted check");
  assert.equal(await get("/api/practice/Frage"), "counted practice");
  assert.equal(await get("/api/practice/Frage/prepositions"), "counted prepositions");
});

test("a request with the smoke header is not counted", async () => {
  assert.equal(await get("/api/collocations/nehmen", { [SMOKE_HEADER]: "1" }), "uncounted lookup");
  assert.equal(await get("/api/check?q=Sport%20machen", { "x-smoke-test": "1" }), "uncounted check");
  assert.equal(await get("/api/practice/Frage", { [SMOKE_HEADER]: "1" }), "uncounted practice");
  assert.equal(await get("/api/practice/Frage/prepositions", { [SMOKE_HEADER]: "1" }), "uncounted prepositions");
});

test("an empty smoke header is counted", async () => {
  assert.equal(await get("/api/collocations/nehmen", { [SMOKE_HEADER]: "" }), "counted lookup");
});
