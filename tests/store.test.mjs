import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save, KEY, rateCard, finishLesson, recordQuiz, dueKeys, merge, parseBackup } from '../src/lib/store.js';
import { inline } from '../src/lib/inline.js';

const memory = (start = {}) => ({ data: { ...start }, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } });

test('broken or missing storage gives an empty start', () => {
  assert.deepEqual(load(memory()).cards, {});
  assert.deepEqual(load(memory({ [KEY]: '{oops' })).lessons, {});
  assert.equal(save({}, { setItem() { throw new Error('full'); } }), false);
});

test('finishing a lesson adds unrated cards and leaves rated ones alone', () => {
  const s = memory();
  rateCard('c/a', 'easy', s, '2026-12-25');
  finishLesson('c/l', ['c/a', 'c/b'], s, '2026-12-25');
  const d = load(s);
  assert.equal(d.cards['c/a'].d, '2026-12-30');
  assert.equal(d.cards['c/b'].d, '2026-12-26');
  assert.deepEqual(dueKeys(d, ['c/a', 'c/b', 'c/gone'], '2026-12-26'), ['c/b']);
  assert.deepEqual(d.log, { '2026-12-25': 1 });
});

test('the best quiz score is kept', () => {
  const s = memory();
  recordQuiz('c/l', 4, 5, s);
  recordQuiz('c/l', 2, 5, s);
  assert.deepEqual(load(s).lessons['c/l'].quiz, { best: 4, total: 5 });
});

test('merging two devices keeps the newer rating and every finished lesson', () => {
  const card = (t, d) => ({ i: 1, e: 2.5, n: 1, l: 0, d, t });
  const phone = { v: 1, lessons: { 'c/1': { done: '2026-12-20', seen: 5 } }, cards: { a: card(10, '2027-01-01'), b: card(50, '2027-01-09') }, log: { '2026-12-20': 3 } };
  const laptop = { v: 1, lessons: { 'c/1': { quiz: { best: 3, total: 3 }, seen: 9 }, 'c/2': { done: '2026-12-22' } }, cards: { a: card(20, '2027-01-05'), b: card(40, '2027-01-02') }, log: {} };
  const m = merge(phone, laptop);
  assert.equal(m.cards.a.d, '2027-01-05');
  assert.equal(m.cards.b.d, '2027-01-09');
  assert.deepEqual(m.lessons['c/1'], { done: '2026-12-20', quiz: { best: 3, total: 3 }, seen: 9 });
  assert.equal(m.lessons['c/2'].done, '2026-12-22');
  assert.deepEqual(merge(laptop, phone).cards, m.cards, 'order does not matter');
});

test('a progress file is checked before it is loaded', () => {
  assert.throws(() => parseBackup('hello'), /progress file/);
  assert.throws(() => parseBackup('{"v":2}'), /progress file/);
  const ok = parseBackup(JSON.stringify({ v: 1, lessons: { 'c/1': { done: '2026-12-20', junk: '<img>' } }, cards: { bad: { d: 'x' }, ok: { i: 1, e: 2.5, n: 1, l: 0, d: '2026-12-20', t: 1 } } }));
  assert.deepEqual(Object.keys(ok.cards), ['ok']);
  assert.deepEqual(ok.lessons['c/1'], { done: '2026-12-20' });
});

test('card and quiz text', () => {
  assert.equal(inline('Use `a < b` and **both**'), 'Use <code>a &lt; b</code> and <strong>both</strong>');
  assert.equal(inline('2 * 3 * 4'), '2 * 3 * 4');
  assert.equal(inline('an *idea*'), 'an <em>idea</em>');
  assert.equal(inline('<script>'), '&lt;script&gt;');
  assert.equal(inline('`**kwargs`'), '<code>**kwargs</code>');
});
