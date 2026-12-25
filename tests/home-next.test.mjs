import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { open, dist } from './dom.mjs';

// A course can gain lessons between two that are already done. Home must send you to those first.
const { lessons } = JSON.parse(readFileSync(join(dist, 'cards.json'), 'utf8'));
const course = (l) => l.k.split('/')[0];
const long = lessons.find((l) => l.of >= 4);
const same = lessons.filter((l) => course(l) === course(long));
const { document } = await open('', {
  v: 1, log: {}, cards: {}, lessons: { [same[0].k]: { seen: 5, done: '2026-12-25' }, [same[3].k]: { seen: 9, done: '2026-12-25' } },
});

test('home sends you to the first unfinished lesson, not past it', () => {
  assert.equal(document.querySelector('[data-continue-link]').textContent, same[1].t);
  assert.equal(document.querySelector('[data-continue-label]').textContent, 'Next up');
});
