import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickGermanLocalVoice, speechRate } from './speech.ts';

const voice = (name: string, lang: string, localService: boolean) => ({ name, lang, localService });

test('a local German voice is chosen', () => {
    const anna = voice('Anna', 'de-DE', true);
    assert.equal(pickGermanLocalVoice([voice('Samantha', 'en-US', true), anna]), anna);
});

test('a network voice is never chosen, even when it is the only German one (#72)', () => {
    assert.equal(pickGermanLocalVoice([voice('Google Deutsch', 'de-DE', false)]), null);
});

test('a local German voice wins over a network one that comes first', () => {
    const local = voice('Anna', 'de-DE', true);
    assert.equal(pickGermanLocalVoice([voice('Google Deutsch', 'de-DE', false), local]), local);
});

test('de-DE is preferred over other German variants', () => {
    const at = voice('Anna AT', 'de-AT', true);
    const de = voice('Anna', 'de-DE', true);
    assert.equal(pickGermanLocalVoice([at, de]), de);
    assert.equal(pickGermanLocalVoice([at]), at);
});

test('Android-style language tags (de_DE) and a bare "de" count as German', () => {
    const underscore = voice('x', 'de_DE', true);
    assert.equal(pickGermanLocalVoice([underscore]), underscore);
    const bare = voice('y', 'de', true);
    assert.equal(pickGermanLocalVoice([bare]), bare);
});

test('other languages that merely start with d are not German', () => {
    assert.equal(pickGermanLocalVoice([voice('Daniel', 'da-DK', true), voice('Dutch', 'nl-NL', true)]), null);
});

test('no voices at all means no speaker icon', () => {
    assert.equal(pickGermanLocalVoice([]), null);
});

test('slow speech is about 70 percent of normal', () => {
    assert.equal(speechRate(false), 1);
    assert.equal(speechRate(true), 0.7);
});
