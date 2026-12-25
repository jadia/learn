import { load, markSeen, recordQuiz, finishLesson, undoLesson } from '../lib/store.js';
import { day, isDue } from '../lib/srs.js';
import { mountDeck } from './deck.js';
import { tieLabels } from '../lib/labels.js';

const article = document.querySelector('article[data-lesson-key]');
const { course, lessonKey } = article.dataset;
if (window === window.top) markSeen(lessonKey); // not from the phone check's frame

// ---------- progress at the top: the current segment fills as you read ----------
const now = document.querySelector('.segs .now b');
const body = article.querySelector('.prose');
function paintSegments() {
  const { lessons } = load();
  for (const s of document.querySelectorAll('.segs i')) s.classList.toggle('done', Boolean(lessons[s.dataset.lesson]?.done));
}
let queued = false;
function onScroll() {
  queued = false;
  const r = body.getBoundingClientRect();
  const read = (innerHeight - r.top) / Math.max(r.height, 1);
  now.style.width = `${Math.min(100, Math.max(4, read * 100))}%`;
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
paintSegments();
onScroll();

// ---------- where you are in the contents list ----------
const links = new Map([...document.querySelectorAll('.toc a')].map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
if ('IntersectionObserver' in window) {
  const heads = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const spy = new IntersectionObserver(() => {
    const at = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.35).pop();
    for (const [id, a] of links) a.toggleAttribute('data-now', id === at?.id);
  }, { rootMargin: '0px 0px -65% 0px', threshold: [0, 1] });
  heads.forEach((h) => spy.observe(h));
}

// ---------- quiz ----------
const quiz = document.querySelector('[data-quiz]');
if (quiz) {
  const items = [...quiz.querySelectorAll('.q')];
  const end = quiz.querySelector('.quiz-end');
  let results = new Map();

  function answer(q, picked) {
    if (q.classList.contains('answered')) return;
    const right = Number(q.dataset.answer);
    const ok = picked === right;
    q.classList.add('answered');
    q.querySelectorAll('.opt').forEach((b, i) => {
      b.setAttribute('aria-disabled', 'true');
      if (i === right) { b.classList.add('right'); b.querySelector('.opt-key').textContent = '✓'; }
      else if (i === picked) { b.classList.add('wrong'); b.querySelector('.opt-key').textContent = '✕'; }
    });
    const why = q.querySelector('template').content.cloneNode(true);
    why.querySelector('strong').textContent = ok ? 'Right.' : `Not quite, it’s ${'ABCDEF'[right]}.`;
    q.querySelector('.why').replaceChildren(why);
    q.querySelector('.why').classList.add(ok ? 'ok' : 'miss');
    results.set(q, ok);
    if (results.size === items.length) finish();
  }

  function reset(which) {
    for (const q of which) {
      q.classList.remove('answered');
      q.querySelectorAll('.opt').forEach((b, i) => {
        b.classList.remove('right', 'wrong');
        b.removeAttribute('aria-disabled');
        b.querySelector('.opt-key').textContent = 'ABCDEF'[i];
      });
      q.querySelector('.why').replaceChildren();
      q.querySelector('.why').classList.remove('ok', 'miss');
      results.delete(q);
    }
    end.replaceChildren();
    which[0].querySelector('.opt').focus();
    which[0].scrollIntoView({ block: 'center' });
  }

  function finish() {
    const right = [...results.values()].filter(Boolean).length;
    recordQuiz(lessonKey, right, items.length);
    const missed = items.filter((q) => !results.get(q));
    const p = document.createElement('p');
    p.innerHTML = `<strong>${right} of ${items.length} right.</strong> ${missed.length ? 'Read the notes on the ones you missed, then try those again.' : 'You have this one.'}`;
    const b = Object.assign(document.createElement('button'), {
      type: 'button', className: 'btn quiet', textContent: missed.length ? 'Try the missed ones again' : 'Start the quiz again',
    });
    b.addEventListener('click', () => reset(missed.length ? missed : items));
    end.replaceChildren(p, b);
  }

  for (const q of items) q.querySelectorAll('.opt').forEach((b, i) => b.addEventListener('click', () => answer(q, i)));
}

// ---------- cards ----------
const deck = document.querySelector('[data-deck]');
const cards = JSON.parse(document.getElementById('lesson-cards')?.textContent ?? '[]');
if (deck) {
  const start = () => mountDeck(deck, cards, {
    onDone(_, el) {
      el.innerHTML = '<div class="deck-done"><p><strong>That’s all of them.</strong> They come back in Review on the days you just set.</p><button type="button" class="btn quiet">Go through them again</button></div>';
      el.querySelector('button').addEventListener('click', start);
      paintFinish(false);
    },
  });
  start();
}

// ---------- finish ----------
const done = document.querySelector('[data-finish]');
const text = document.querySelector('[data-finish-text]');
const before = text.textContent;
function paintFinish(justNow) {
  const data = load();
  const finished = Boolean(data.lessons[lessonKey]?.done);
  done.textContent = finished ? 'Done. Mark as not done' : 'Mark lesson as done';
  done.classList.toggle('quiet', finished);
  document.querySelector('.finish').classList.toggle('is-done', finished);
  document.querySelector('.pager .next')?.classList.toggle('ready', finished);
  const waiting = cards.filter((c) => data.cards[c.k] && !isDue(data.cards[c.k], day())).length;
  const added = cards.filter((c) => !data.cards[c.k]).length; // the lesson got cards after it was finished
  text.textContent = !finished ? before
    : cards.length === 0 ? 'Nice work.'
    : added ? `${added} ${added === 1 ? 'card is' : 'cards are'} new since you finished. Rate ${added === 1 ? 'it' : 'them'} above to get ${added === 1 ? 'it' : 'them'} into Review.`
    : !waiting ? 'Its cards are due now, in Review.'
    : `${justNow ? 'Nice work. ' : ''}${waiting} ${waiting === 1 ? 'card is' : 'cards are'} waiting to come back in Review.`;
  paintSegments();
}
done.addEventListener('click', () => {
  const finished = Boolean(load().lessons[lessonKey]?.done);
  if (finished) undoLesson(lessonKey);
  else finishLesson(lessonKey, cards.map((c) => c.k));
  paintFinish(!finished);
  dispatchEvent(new Event('learn:changed'));
});
paintFinish(false);

// ---------- wide pictures and tables say that they scroll ----------
const wide = [...document.querySelectorAll('.diagram-scroll, .table-scroll')];
const paintWide = () => { for (const el of wide) el.classList.toggle('scrolls', el.scrollWidth > el.clientWidth + 4); };
paintWide();
addEventListener('resize', paintWide);

// ---------- playgrounds ----------
const widgets = import.meta.glob('/src/content/courses/*/playground/*.js');
for (const el of document.querySelectorAll('[data-playground]')) {
  const load = widgets[`/src/content/courses/${course}/playground/${el.dataset.playground}.js`];
  const fail = () => { el.textContent = 'This part didn’t load. The lesson works without it.'; };
  if (load) load().then((m) => { m.default(el); tieLabels(el, el.dataset.playground); }).catch((e) => { console.error(e); fail(); });
  else fail();
}
