import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertTargetName, CORPUS_STEPS, databaseNameOf, databaseUrl } from './corpusLoad.ts';

const MIGRATIONS = path.join(import.meta.dirname, '..', '..', 'migrations');

// Not filled by a step: visitors' counts are carried over, the load writes its own row.
const NOT_LOADED = ['usage_counts', 'corpus_loads'];

test('every table the migrations leave behind is filled by exactly one step', () => {
  const tables = new Set<string>();
  for (const file of readdirSync(MIGRATIONS).sort()) {
    const sql = readFileSync(path.join(MIGRATIONS, file), 'utf8').replace(/--.*$/gm, '');
    for (const [, verb, name] of sql.matchAll(/\b(CREATE|DROP) TABLE (?:IF (?:NOT )?EXISTS )?([a-z_]+)/g)) {
      if (verb === 'CREATE') tables.add(name);
      else tables.delete(name);
    }
  }
  assert.deepEqual(
    CORPUS_STEPS.flatMap((step) => step.tables).sort(),
    [...tables].filter((table) => !NOT_LOADED.includes(table)).sort(),
  );
});

test('the target is a new database beside the live one', () => {
  assert.doesNotThrow(() => assertTargetName('collocations_new', 'collocations'));
  assert.throws(() => assertTargetName('collocations_new', 'collocations_new'), /live database/);
  for (const bad of ['', 'collocations', 'collocations_"x', 'collocations_A', 'collocations_test', 'postgres', 'template1']) {
    assert.throws(() => assertTargetName(bad, 'live'), /target name/, bad);
  }
});

test('databaseUrl changes only the database', () => {
  const url = 'postgres://app:p%40w@db:5432/collocations';
  assert.equal(databaseUrl(url, 'x'), 'postgres://app:p%40w@db:5432/x');
  assert.equal(databaseNameOf(url), 'collocations');
});
