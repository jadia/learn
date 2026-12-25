import test from 'node:test';
import assert from 'node:assert/strict';
import { open, anyLesson } from './dom.mjs';
import { day, addDays } from '../src/lib/srs.js';

const lesson = anyLesson();
const [a, b] = lesson.cards;
const card = (d) => ({ i: 2, e: 2.5, n: 1, l: 0, d, t: 1 });
const { document, window, stored, errors } = await open('review/', {
  v: 1, lessons: {}, log: {}, cards: { [a.k]: card(addDays(day(), -3)), [b.k]: card(addDays(day(), 1)), 'gone/card': card(day()) },
});
const click = (el) => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));

test('only cards that are due and still exist are shown', () => {
  assert.equal(document.querySelector('[data-due-badge]').textContent, '1');
  assert.match(document.querySelector('[data-count]').textContent, /0 of 1/);
  assert.equal(document.querySelector('.week li b').textContent, '1');
});

test('a forgotten card comes back in the same session, then the page says when the next ones are', () => {
  const rate = (g) => { click(document.querySelector('[data-show]')); click(document.querySelector(`.grade.${g}`)); };
  rate('again');
  assert.ok(document.querySelector('[data-show]'), 'the card is asked again');
  rate('good');
  assert.match(document.querySelector('[data-review]').textContent, /Done for today.*tomorrow/);
  assert.equal(stored().cards[a.k].l, 1);
});

test('no script errors', () => assert.deepEqual(errors, []));
