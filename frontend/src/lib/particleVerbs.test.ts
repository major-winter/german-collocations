import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linksBase } from './particleVerbs.ts';

test("the hint links the base verb only on a particle verb's page", () => {
    assert.equal(linksBase({ base: 'nehmen', headword: 'aufnehmen' }), true);
    assert.equal(linksBase({ base: 'nehmen', headword: 'nehmen' }), false);
});
