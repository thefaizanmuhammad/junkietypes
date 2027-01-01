import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, preferences, Session, metrics } from '../js/engine.js';
import { wordSource, passageSource } from '../js/content.js';

test('one standard word is five characters including spaces', () => {
  const { wpm, raw } = metrics(['ab', 'cd'], ['ab', 'cd'], 10000, 5, 0);
  assert.equal(wpm, 6);
  assert.equal(raw, 6);
});

test('a trailing space earns one character and never an extra word', () => {
  const session = new Session(defaults, ['In', 'winter']);
  for (const key of 'In ') session.input(key, 0);
  assert.equal(session.stats(30000).correct, 3);
  assert.equal(session.stats(30000).wpm, 1);
  assert.equal(session.stats(30000).accuracy, 100);
});

test('empty and erased input earn no speed', () => {
  const s = new Session(defaults, ['road']);
  assert.equal(s.input(' ', 0), false);
  assert.equal(s.state, 'ready');
  assert.equal(s.stats(1000).accuracy, null);
  s.input('x', 1000);
  s.backspace(2000);
  assert.equal(s.stats(8000).raw, 0);
  assert.equal(s.stats(8000).wpm, 0);
  assert.equal(s.stats(8000).accuracy, 0);
});

test('elapsed time uses exact start and deadline and rejects late input', () => {
  const s = new Session(defaults, ['road']);
  s.input('r', 300.75);
  assert.equal(s.stats(1301).elapsed, 1000.25);
  assert.equal(s.input('o', 30300.75), false);
  assert.equal(s.stats(90000).elapsed, 30000);
  assert.equal(s.word, 'r');
  assert.equal(s.state, 'finished');
});

test('a fixed test ends with a wrong final key and stays finished', () => {
  const s = new Session({ ...defaults, mode: 'words' }, ['hi']);
  s.input('h', 10);
  s.input('x', 1010);
  assert.equal(s.state, 'finished');
  assert.equal(s.input(' ', 1500), false);
  assert.equal(s.backspace(1600), false);
  assert.equal(s.stats(3000).accuracy, 50);
  assert.equal(s.stats(3000).wpm, 12);
  assert.equal(s.stats(3000).raw, 24);
});

test('a skipped letter does not shift later words and backspace restores the previous word', () => {
  const s = new Session(defaults, ['tree', 'lake']);
  for (const c of 'tre l') s.input(c, 0);
  assert.equal(s.stats(6000).correct, 4);
  assert.equal(s.stats(6000).mistakes, 1);
  s.backspace(6001);
  s.backspace(6002);
  assert.equal(s.word, 'tre');
  s.input('e', 6500);
  assert.equal(s.word, 'tree');
  assert.equal(s.stats(7000).mistakes, 1);
});

test('strict mode counts attempts without advancing on wrong keys', () => {
  const s = new Session({ ...defaults, strict: true }, ['fan']);
  for (const c of 'x f a') s.input(c, 0);
  assert.equal(s.word, 'fa');
  assert.equal(s.mistakes, 2);
});

test('bad saved preferences fall back to defaults', () => {
  assert.deepEqual(preferences({ time: -1, words: '50', strict: 1, mode: 'invalid' }), defaults);
  assert.equal(preferences({ time: 90 }).time, 90);
});

test('fresh word batches and separate difficulty pools', () => {
  for (const difficulty of ['easy', 'hard']) {
    const batch = wordSource({ ...defaults, difficulty });
    assert.equal(new Set([...batch(75), ...batch(75)]).size, 150);
    const words = batch(1000);
    assert.ok(words.every((w, i) => w !== words[i - 1] && /^[a-z]+$/.test(w)));
  }
});

test('passages have complete endings, typeable text and no repeats inside a cycle', () => {
  for (const difficulty of ['easy', 'hard']) {
    for (const passage of ['short', 'medium', 'long']) {
      const next = passageSource();
      for (let round = 0; round < 3; round++) {
        const texts = Array.from({ length: 6 }, () => next({ difficulty, passage }).join(' '));
        assert.equal(new Set(texts).size, 6);
        assert.ok(texts.every((t) => /^[ -~]+[.?!]$/.test(t)));
      }
    }
  }
});
