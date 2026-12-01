import { test } from "node:test";
import assert from "node:assert/strict";
import type { Pool } from "pg";
import { PgCollocationStore } from "./PgCollocationStore.ts";

// On the statement, not on rows: whether Postgres shuffles ties depends on its
// plan for the real table size (#114). lookupCollocations.dbtest.ts checks the
// order within the ranking.
test("the final order of both partner lists follows the ranking (#118)", async () => {
  const statements: string[] = [];
  const pool = {
    query: async (text: string) => {
      statements.push(text);
      return { rows: [] };
    },
  };
  const store = new PgCollocationStore(pool as unknown as Pool);
  await store.findAdjacencyCollocations(1);
  await store.findAdjectiveAttributes(1);
  assert.match(statements[0], /ORDER BY r\.log_dice DESC, r\.rn, r\.section\s*$/);
  assert.match(statements[1], /ORDER BY r\.share DESC, r\.rn, r\.section\s*$/);
});
