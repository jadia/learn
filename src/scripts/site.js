// Runs on every page: theme switch, due count, code copy buttons, course progress bars.
import { load, dueKeys } from '../lib/store.js';

const root = document.documentElement;
const button = document.querySelector('.theme');
const themeColor = document.querySelector('meta[name="theme-color"]');

function paintTheme() {
  const dark = root.dataset.theme === 'dark';
  button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  themeColor.content = dark ? '#10141e' : '#f3f6fb';
}
button.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('learn:theme', root.dataset.theme); } catch {}
  paintTheme();
});
paintTheme();

/** The list of every card and lesson, fetched once per page. */
let manifest;
export const site = () => (manifest ??= fetch(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/cards.json`).then((r) => {
  if (!r.ok) throw new Error(`cards.json: ${r.status}`);
  return r.json();
}));

export async function paintDue() {
  const data = load();
  if (Object.keys(data.cards).length === 0) return;
  try {
    const n = dueKeys(data, (await site()).cards.map((c) => c.k)).length;
    const badge = document.querySelector('[data-due-badge]');
    badge.hidden = n === 0;
    badge.textContent = n;
    badge.setAttribute('aria-label', `${n} due`);
  } catch {}
}
paintDue();
addEventListener('learn:changed', paintDue);

export function paintProgress() {
  const { lessons } = load();
  for (const el of document.querySelectorAll('[data-course-progress]')) {
    const keys = JSON.parse(el.dataset.lessons);
    const done = keys.filter((k) => lessons[k]?.done).length;
    const started = done > 0 || keys.some((k) => lessons[k]?.seen);
    el.querySelector('.bar i').style.width = `${keys.length ? (100 * done) / keys.length : 0}%`;
    el.querySelector('.progress-text').textContent =
      done === keys.length && done > 0 ? 'All lessons done' : started ? `${done} of ${keys.length} done` : 'Not started';
    el.classList.toggle('complete', done === keys.length && done > 0);
  }
}
paintProgress();

for (const pre of document.querySelectorAll('pre')) {
  const copy = Object.assign(document.createElement('button'), { type: 'button', className: 'copy', textContent: 'Copy' });
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pre.innerText); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Press Ctrl+C'; getSelection().selectAllChildren(pre); }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1600);
  });
  const wrap = Object.assign(document.createElement('div'), { className: 'code' });
  pre.replaceWith(wrap);
  wrap.append(pre, copy);
}
