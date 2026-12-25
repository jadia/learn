import test from 'node:test';
import assert from 'node:assert/strict';
import { rate, addDays, daysBetween, isDue, introduce, preview, day } from '../src/lib/srs.js';

const T = '2026-12-30';

test('days cross months and years', () => {
  assert.equal(addDays(T, 3), '2027-01-02');
  assert.equal(daysBetween(T, '2027-01-02'), 3);
  assert.equal(day(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
});

test('a new card is spaced by how it went', () => {
  assert.deepEqual(['again', 'hard', 'good', 'easy'].map((g) => rate(undefined, g, T).i), [0, 1, 2, 5]);
});

test('good answers stretch the gap, on the due day', () => {
  let s, today = T;
  const gaps = [];
  for (let n = 0; n < 5; n++) { s = rate(s, 'good', today); gaps.push(s.i); today = s.d; }
  assert.deepEqual(gaps, [2, 5, 13, 33, 83]);
});

test('hard < good < easy for a card in rotation', () => {
  for (const i of [1, 2, 7, 60]) {
    const s = { i, e: 1.3, n: 3, l: 0, d: T, t: 1 };
    const [h, g, e] = ['hard', 'good', 'easy'].map((x) => rate(s, x, T).i);
    assert.ok(i < h && h < g && g < e, `${i}: ${h} ${g} ${e}`);
  }
});

test('practising early changes nothing, unless you forgot', () => {
  const s = { i: 13, e: 2.5, n: 3, l: 0, d: addDays(T, 9), t: 1 };
  assert.equal(rate(s, 'easy', T), s);
  const missed = rate(s, 'again', T);
  assert.equal(missed.d, T);
  assert.equal(missed.l, 1);
  assert.ok(missed.e < s.e);
});

test('gaps stop at a year', () => {
  assert.equal(rate({ i: 300, e: 2.5, n: 9, l: 0, d: T, t: 1 }, 'easy', T).i, 365);
});

test('introduced cards wait for tomorrow', () => {
  const s = introduce(T);
  assert.equal(isDue(s, T), false);
  assert.equal(isDue(s, addDays(T, 1)), true);
  assert.equal(isDue(undefined, T), false);
  assert.equal(rate(s, 'good', T).i, 2, 'rating it before then counts as the first review');
});

test('button labels', () => {
  assert.deepEqual(['again', 'hard', 'good', 'easy'].map((g) => preview(undefined, g, T)), ['this session', '1 day', '2 days', '5 days']);
});
