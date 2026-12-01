import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadTable, replaceTables, type LoadClient, type TableLoad } from './tableLoad.ts';

function fakeClient(failOn?: RegExp) {
  const queries: { text: string; values: unknown[] }[] = [];
  const client: LoadClient = {
    async query(text: string, values: unknown[] = []) {
      queries.push({ text, values });
      if (failOn?.test(text)) throw new Error(`failed: ${text}`);
      return { rows: [] as never[] };
    },
  };
  return { client, queries };
}

// "x" is malformed, "?" is missing, "-" is filtered on purpose.
function source(lines: string[], over: Partial<TableLoad> = {}): TableLoad {
  return {
    name: 'demo.tsv',
    table: 'demo',
    columns: ['word', 'count'],
    lines,
    read: (line) =>
      line === 'x' ? 'malformed' : line === '?' ? 'missing' : line === '-' ? 'filtered' : line.split('\t'),
    ...over,
  };
}

test('inserts every row in batches and counts them', async () => {
  const { client, queries } = fakeClient();
  const lines = Array.from({ length: 1001 }, (_, i) => `w${i}\t${i}`);
  assert.deepEqual(await loadTable(client, source(lines)), { lines: 1001, loaded: 1001, missing: 0, filtered: 0 });
  assert.equal(queries.length, 2);
  assert.match(queries[0].text, /^INSERT INTO demo \(word, count\) VALUES \(\$1, \$2\), \(\$3, \$4\)/);
  assert.equal(queries[0].values.length, 2000);
  assert.deepEqual(queries[1].values, ['w1000', '1000']);
});

test('a duplicate key is not swallowed', async () => {
  const { client, queries } = fakeClient();
  await loadTable(client, source(['a\t1']));
  assert.doesNotMatch(queries[0].text, /ON CONFLICT/);
});

test('an empty line is no line', async () => {
  const { client } = fakeClient();
  assert.equal((await loadTable(client, source(['a\t1', '', '  ']))).lines, 1);
});

test('one malformed line stops the load and is named', async () => {
  const { client } = fakeClient();
  await assert.rejects(loadTable(client, source(['a\t1', 'x', 'b\t2'])), /demo\.tsv: malformed line 2: x/);
});

test('one missing row stops the load unless the source has a limit', async () => {
  const { client } = fakeClient();
  await assert.rejects(loadTable(client, source(['a\t1', '?'])), /demo\.tsv: 1 of 2 lines .*50\.00 %, limit 0 %/);
});

test('missing rows up to the limit pass, above it they stop the load', async () => {
  const { client } = fakeClient();
  const four = ['a\t1', 'b\t1', 'c\t1', '?'];
  assert.equal((await loadTable(client, source(four, { maxMissingShare: 0.25 }))).missing, 1);
  await assert.rejects(loadTable(client, source(four, { maxMissingShare: 0.24 })), /25\.00 %/);
});

test('filtered rows are not missing', async () => {
  const { client } = fakeClient();
  assert.deepEqual(await loadTable(client, source(['a\t1', '-'])), { lines: 2, loaded: 1, missing: 0, filtered: 1 });
});

test('a source without rows stops the load, unless it may be empty', async () => {
  const { client, queries } = fakeClient();
  await assert.rejects(loadTable(client, source([])), /demo\.tsv: no rows/);
  await assert.rejects(loadTable(client, source(['-'])), /no rows/);
  assert.equal((await loadTable(client, source([], { mayBeEmpty: true }))).loaded, 0);
  assert.equal(queries.length, 0);
});

test('a line count that differs from the manifest stops the load', async () => {
  const { client } = fakeClient();
  await assert.rejects(
    loadTable(client, source(['a\t1'], { expectedLines: 2 })),
    /demo\.tsv: read 1 lines, manifest says 2/,
  );
});

test('replaceTables empties the tables in order and commits', async () => {
  const { client, queries } = fakeClient();
  await replaceTables(client, ['child', 'parent'], async () => void (await client.query('LOAD')));
  assert.deepEqual(queries.map((q) => q.text), [
    'BEGIN', 'DELETE FROM child', 'DELETE FROM parent', 'LOAD', 'COMMIT', 'VACUUM ANALYZE child', 'VACUUM ANALYZE parent',
  ]);
});

test('replaceTables keeps the old rows when the load fails', async () => {
  const { client, queries } = fakeClient(/LOAD/);
  await assert.rejects(
    replaceTables(client, ['t'], async () => void (await client.query('LOAD'))),
    /failed: LOAD/,
  );
  assert.equal(queries.at(-1)?.text, 'ROLLBACK');
});
