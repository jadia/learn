import { load } from '../lib/store.js';

const { lessons } = load();
const rows = [...document.querySelectorAll('.lessons li')];
let next;
for (const li of rows) {
  const s = lessons[li.dataset.lesson];
  if (!s?.done) next ??= li;
  if (s?.done) {
    li.classList.add('done');
    li.querySelector('.num').textContent = '✓';
  }
  const quiz = s?.quiz ? `quiz ${s.quiz.best}/${s.quiz.total}` : '';
  li.querySelector('.lesson-state').textContent = s?.done ? ['Done', quiz].filter(Boolean).join(', ') : s?.seen ? ['Started', quiz].filter(Boolean).join(', ') : '';
}
const go = document.querySelector('[data-course-go]');
if (go && rows.some((li) => lessons[li.dataset.lesson]?.seen)) {
  const target = next ?? rows[0];
  go.href = target.querySelector('a').href;
  go.textContent = next ? `Go to lesson ${rows.indexOf(target) + 1}` : 'Read it again';
}
