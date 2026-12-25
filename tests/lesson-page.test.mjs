import test from 'node:test';
import assert from 'node:assert/strict';
import { open, anyLesson } from './dom.mjs';
import { day, addDays } from '../src/lib/srs.js';

const lesson = anyLesson();
const { document, window, stored, errors } = await open(lesson.path);
const click = (el) => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
const key = (k) => window.document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true }));

test('light by default, dark is remembered', () => {
  assert.equal(document.documentElement.dataset.theme, 'light');
  click(document.querySelector('.theme'));
  assert.equal(document.documentElement.dataset.theme, 'dark');
  assert.equal(window.localStorage.getItem('learn:theme'), 'dark');
});

test('a wrong answer shows the right one with the reason, and only missed questions come back', () => {
  const qs = [...document.querySelectorAll('.q')];
  qs.forEach((q, n) => {
    const right = Number(q.dataset.answer);
    const opts = q.querySelectorAll('.opt');
    click(opts[n === 0 ? (right + 1) % opts.length : right]);
    assert.ok(opts[right].classList.contains('right'));
    assert.ok(q.querySelector('.why').textContent.length > 15);
  });
  assert.deepEqual(stored().lessons[lesson.k].quiz, { best: qs.length - 1, total: qs.length });
  click(document.querySelector('.quiz-end button'));
  assert.equal(document.querySelectorAll('.q.answered').length, qs.length - 1);
  assert.equal(qs[0].classList.contains('answered'), false);
  click(qs[0].querySelectorAll('.opt')[Number(qs[0].dataset.answer)]);
  assert.equal(stored().lessons[lesson.k].quiz.best, qs.length);
});

test('cards: the answer stays hidden until asked for, and the keyboard rates it', () => {
  const [first, second] = lesson.cards;
  const back = document.querySelector('[data-back]');
  assert.equal(back.innerHTML.includes(first.b), false);
  document.querySelector('[data-show]').focus();
  key(' ');
  assert.ok(back.innerHTML.includes(first.b));
  key('3');
  assert.equal(stored().cards[first.k].d, addDays(day(), 2));
  assert.ok(document.querySelector('[data-front]').innerHTML.includes(second.f));
});

test('finishing puts the other cards in review from tomorrow', () => {
  click(document.querySelector('[data-finish]'));
  const s = stored();
  assert.equal(s.lessons[lesson.k].done, day());
  assert.equal(Object.keys(s.cards).length, lesson.cards.length);
  assert.equal(s.cards[lesson.cards[1].k].d, addDays(day(), 1));
  assert.match(document.querySelector('[data-finish]').textContent, /not done/);
});

test('no script errors', () => assert.deepEqual(errors, []));
