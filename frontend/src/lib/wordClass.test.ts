import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORD_CLASS_ORDER, wordClassStyle } from './wordClass.ts';

test('every word class but "other" has a text colour and a matching dot colour', () => {
  for (const wordClass of WORD_CLASS_ORDER) {
    const style = wordClassStyle(wordClass);
    if (wordClass === 'other') {
      assert.equal(style.dot, null);
      continue;
    }
    assert.equal(style.text, `text-pos-${wordClass}`);
    assert.equal(style.dot, `bg-pos-${wordClass}`);
  }
});
