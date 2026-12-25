import test from 'node:test';
import assert from 'node:assert/strict';
import { open, anyLesson } from './dom.mjs';
import { day, addDays } from '../src/lib/srs.js';

// Finished when it had one card. It has more now, and those must not stay unseen.
const lesson = anyLesson();
const first = { i: 5, e: 2.5, n: 2, l: 0, d: addDays(day(), 5), t: 1 };
const { document, window, stored, errors } = await open(lesson.path, {
  v: 1, log: {}, lessons: { [lesson.k]: { seen: 1, done: day() } }, cards: { [lesson.cards[0].k]: first },
});
const click = (s) => document.querySelector(s).dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
const text = () => document.querySelector('[data-finish-text]').textContent;

test('a finished lesson that got new cards says so', () => {
  assert.match(text(), new RegExp(`^${lesson.cards.length - 1} cards? (is|are) new since you finished`));
});

test('rating them brings them into Review', () => {
  for (const _ of lesson.cards) { click('[data-deck] [data-show]'); click('[data-deck] .grade.good'); }
  assert.match(text(), /waiting to come back in Review/);
  assert.equal(Object.keys(stored().cards).length, lesson.cards.length);
  assert.deepEqual(errors, []);
});
