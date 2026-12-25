import { load, dueKeys } from '../lib/store.js';
import { day, daysBetween } from '../lib/srs.js';
import { site } from './site.js';

const data = load();
const $ = (name) => document.querySelector(`[data-${name}]`);

if (Object.keys(data.lessons).length || Object.keys(data.cards).length) {
  site().then(({ lessons, cards }) => {
    // What is due
    const known = cards.map((c) => c.k);
    const due = dueKeys(data, known).length;
    const scheduled = known.filter((k) => data.cards[k]);
    $('stack').dataset.depth = Math.min(3, Math.ceil(due / 6));
    if (due) {
      $('due-label').textContent = `${due} ${due === 1 ? 'card' : 'cards'} due`;
      $('due-text').textContent = due <= 10 ? 'A few minutes now keeps them.' : 'You can stop at any point. Every card you rate counts.';
      $('due-link').hidden = false;
    } else if (scheduled.length) {
      const next = scheduled.map((k) => data.cards[k].d).sort()[0];
      const n = daysBetween(day(), next);
      $('due-label').textContent = 'All caught up';
      $('due-text').textContent = `Your next cards come back ${n === 1 ? 'tomorrow' : `in ${n} days`}.`;
    }

    // Where to go on: the first unfinished lesson of the course opened last
    const seen = lessons.filter((l) => data.lessons[l.k]?.seen).sort((a, b) => data.lessons[b.k].seen - data.lessons[a.k].seen);
    if (!seen.length) return;
    const same = lessons.filter((l) => l.k.split('/')[0] === seen[0].k.split('/')[0]);
    const undone = (list) => list.find((l) => !data.lessons[l.k]?.done);
    const pick = (!data.lessons[seen[0].k]?.done && seen[0]) || undone(same.slice(seen[0].n)) || undone(same) || undone(lessons);
    if (pick) {
      $('continue-label').textContent = data.lessons[pick.k]?.seen ? 'Carry on with' : 'Next up';
      $('continue-link').textContent = pick.t;
      $('continue-link').href = pick.u;
      $('continue-meta').textContent = `Lesson ${pick.n} of ${pick.of} · ${pick.m} min · ${pick.c}`;
    } else {
      $('continue-label').textContent = 'Every lesson is done';
      $('continue-link').textContent = 'Keep the cards going';
      $('continue-link').href = $('due-link').href;
      $('continue-meta').textContent = 'Reviews are what make it last.';
    }
  }).catch(() => {});
}
