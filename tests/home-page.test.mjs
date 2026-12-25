import test from 'node:test';
import assert from 'node:assert/strict';
import { open, anyLesson } from './dom.mjs';
import { day } from '../src/lib/srs.js';

const lesson = anyLesson();
const { document, errors } = await open('', {
  v: 1, log: {}, lessons: { [lesson.k]: { seen: 5 } }, cards: { [lesson.cards[0].k]: { i: 2, e: 2.5, n: 1, l: 0, d: day(), t: 1 } },
});

test('home shows what is due and where you left off', () => {
  assert.equal(document.querySelector('[data-due-label]').textContent, '1 card due');
  assert.equal(document.querySelector('[data-due-link]').hidden, false);
  assert.equal(document.querySelector('[data-continue-link]').textContent, lesson.t);
  assert.ok(document.querySelector('[data-continue-link]').href.endsWith(`/learn/${lesson.path}`));
});

test('no script errors', () => assert.deepEqual(errors, []));
