import { load, save, merge, parseBackup, dueKeys } from '../lib/store.js';
import { addDays, day, daysBetween } from '../lib/srs.js';
import { site, paintDue } from './site.js';
import { mountDeck } from './deck.js';

const $ = (name) => document.querySelector(`[data-${name}]`);
const el = $('review');
const home = $('home').dataset.home;

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function paintWeek(cards) {
  const data = load();
  const today = day();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const count = days.map((d, i) => cards.filter((c) => { const s = data.cards[c.k]; return s && (i === 0 ? s.d <= d : s.d === d); }).length);
  $('ahead').hidden = !cards.some((c) => data.cards[c.k]);
  const top = Math.max(...count, 1);
  document.querySelector('.week').innerHTML = days.map((d, i) => {
    const name = i === 0 ? 'Today' : new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short' });
    return `<li><b>${count[i]}</b><i style="height:${count[i] ? Math.max(8, Math.round((72 * count[i]) / top)) : 2}px"></i><span>${name}</span></li>`;
  }).join('');
}

function idle(cards, justFinished) {
  const data = load();
  const scheduled = cards.filter((c) => data.cards[c.k]);
  const box = document.createElement('div');
  box.className = 'deck-done';
  if (!scheduled.length) {
    box.innerHTML = `<p><strong>No cards yet.</strong> Finish a lesson and its cards join your review from the next day.</p><a class="btn" href="${home}">Pick a lesson</a>`;
  } else {
    const next = scheduled.map((c) => data.cards[c.k].d).sort()[0];
    const n = daysBetween(day(), next);
    const when = n <= 1 ? 'tomorrow' : `in ${n} days`;
    box.innerHTML = `<p><strong>${justFinished ? 'Done for today.' : 'Nothing is due today.'}</strong> Your next cards come back ${when}.</p><a class="btn quiet" href="${home}">Back to courses</a>`;
  }
  el.replaceChildren(box);
}

async function start() {
  let cards;
  try { ({ cards } = await site()); } catch {
    el.innerHTML = '<div class="deck-done"><p><strong>Your cards didn’t load.</strong> Check your connection and reload the page. Your progress is safe.</p></div>';
    return;
  }
  const due = new Set(dueKeys(load(), cards.map((c) => c.k)));
  paintWeek(cards);
  if (!due.size) return idle(cards, false);
  mountDeck(el, shuffle(cards.filter((c) => due.has(c.k))), { keys: 'page', onDone: () => { idle(cards, true); } });
}
addEventListener('learn:changed', () => site().then(({ cards }) => paintWeek(cards)).catch(() => {}));
start();

// ---------- moving progress between devices ----------
const say = (text) => { $('move-msg').textContent = text; };
const file = (ext, type) => new File([JSON.stringify(load())], `learn-progress-${day()}.${ext}`, { type });

$('export').addEventListener('click', () => {
  const url = URL.createObjectURL(file('json', 'application/json'));
  Object.assign(document.createElement('a'), { href: url, download: `learn-progress-${day()}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  say('Saved. Open this page on your other device and load the file there.');
});

try {
  if (navigator.canShare?.({ files: [file('txt', 'text/plain')] })) {
    $('share').hidden = false;
    $('share').addEventListener('click', () => navigator.share({ files: [file('txt', 'text/plain')] }).catch(() => {}));
  }
} catch {}

$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async (e) => {
  const [picked] = e.target.files;
  e.target.value = '';
  if (!picked) return;
  try {
    const incoming = parseBackup(await picked.text());
    if (!save(merge(load(), incoming))) throw new Error('This browser didn’t let the site save anything.');
    say(`Loaded ${Object.keys(incoming.lessons).length} lessons and ${Object.keys(incoming.cards).length} cards.`);
    paintDue();
    start();
  } catch (err) { say(err.message); }
});
