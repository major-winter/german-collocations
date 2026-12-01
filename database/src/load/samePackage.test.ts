import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertOnePackage, assertTokenShare, TOKEN_SHARES } from './samePackage.ts';
import type { LoadClient } from './tableLoad.ts';

test('files of a smaller or a larger package are refused', () => {
  assert.doesNotThrow(() => assertTokenShare('f', 0.967, 0.967));
  assert.doesNotThrow(() => assertTokenShare('f', 0.93, 0.967));
  assert.throws(() => assertTokenShare('f', 0.15, 0.967), /15\.0 % .*expected about 96\.7 %.*another corpus package/);
  assert.throws(() => assertTokenShare('f', 0.91, 0.967), /cut short/);
  assert.throws(() => assertTokenShare('f', 6.4, 0.967), /another corpus package/);
  assert.throws(() => assertTokenShare('f', Number.NaN, 0.967), /another corpus package/);
});

function clientWith(shares: readonly number[], pairsWithoutExample: number): LoadClient {
  const answers: object[] = [...shares.map((share) => ({ share })), { n: pairsWithoutExample }];
  return { query: async <Row extends object>() => ({ rows: [answers.shift() as Row] }) };
}

test('every derived file is checked, examples included', async () => {
  const right = TOKEN_SHARES.map((s) => s.expected);
  await assertOnePackage(clientWith(right, 0));
  for (const [i, { name }] of TOKEN_SHARES.entries()) {
    await assert.rejects(assertOnePackage(clientWith(right.map((s, j) => (i === j ? s / 8 : s)), 0)), new RegExp(name));
  }
  await assert.rejects(assertOnePackage(clientWith(right, 3)), /adjective_attribute_examples\.tsv: 3 pairs/);
});
