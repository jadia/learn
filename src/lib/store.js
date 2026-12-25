// All progress lives in this browser, under one localStorage key.
// Shape: {
//   v: 1,
//   lessons: { 'course/lesson': { done?: 'YYYY-MM-DD', quiz?: { best, total }, seen: ms } },
//   cards:   { 'course/card-id': see srs.js },
//   log:     { 'YYYY-MM-DD': number of card ratings }
// }
import { introduce, isDue, rate, day } from './srs.js';

export const KEY = 'learn:v1';
const empty = () => ({ v: 1, lessons: {}, cards: {}, log: {} });

export function load(storage = globalThis.localStorage) {
  try {
    const data = JSON.parse(storage.getItem(KEY));
    return data && data.v === 1 ? { ...empty(), ...data } : empty();
  } catch {
    return empty();
  }
}

export function save(data, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false; // private window or full storage: the page still works, it just forgets
  }
}

/** Read, change, write. Always re-reads, so two open tabs don't undo each other. */
export function update(change, storage = globalThis.localStorage) {
  const data = load(storage);
  change(data);
  save(data, storage);
  return data;
}

export const markSeen = (lesson, storage) =>
  update((d) => { d.lessons[lesson] = { ...d.lessons[lesson], seen: Date.now() }; }, storage);

export const recordQuiz = (lesson, right, total, storage) =>
  update((d) => {
    const old = d.lessons[lesson]?.quiz;
    const best = old && old.total === total ? Math.max(old.best, right) : right;
    d.lessons[lesson] = { ...d.lessons[lesson], quiz: { best, total } };
  }, storage);

/** Finishing a lesson puts every card of it that was never rated into the rotation. */
export const finishLesson = (lesson, cardKeys, storage, today = day()) =>
  update((d) => {
    d.lessons[lesson] = { ...d.lessons[lesson], done: d.lessons[lesson]?.done ?? today };
    for (const k of cardKeys) d.cards[k] ??= introduce(today);
  }, storage);

export const undoLesson = (lesson, storage) =>
  update((d) => { if (d.lessons[lesson]) delete d.lessons[lesson].done; }, storage);

export const rateCard = (key, grade, storage, today = day()) =>
  update((d) => {
    d.cards[key] = rate(d.cards[key], grade, today);
    d.log[today] = (d.log[today] ?? 0) + 1;
  }, storage);

/** Keys that are due and still exist on the site. */
export const dueKeys = (data, known, today = day()) => known.filter((k) => isDue(data.cards[k], today));

/** Joins progress from two devices. The later rating of a card wins, nothing finished is lost. */
export function merge(a, b) {
  const out = { ...empty(), lessons: { ...a.lessons }, cards: { ...a.cards }, log: { ...a.log } };
  for (const [k, l] of Object.entries(b.lessons ?? {})) {
    const m = { ...out.lessons[k] };
    const done = [m.done, l.done].filter(Boolean).sort()[0];
    if (done) m.done = done;
    if (l.quiz && (!m.quiz || l.quiz.best > m.quiz.best)) m.quiz = l.quiz;
    m.seen = Math.max(m.seen ?? 0, l.seen ?? 0);
    out.lessons[k] = m;
  }
  for (const [k, c] of Object.entries(b.cards ?? {})) {
    if (!out.cards[k] || c.t > out.cards[k].t) out.cards[k] = c;
  }
  for (const [k, n] of Object.entries(b.log ?? {})) out.log[k] = Math.max(out.log[k] ?? 0, n);
  return out;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Reads a progress file. Throws a sentence that can be shown when it isn't one. */
export function parseBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error("That file isn't a progress file from this site."); }
  if (!data || data.v !== 1 || typeof data.lessons !== 'object' || typeof data.cards !== 'object') {
    throw new Error("That file isn't a progress file from this site.");
  }
  const clean = empty();
  for (const [k, l] of Object.entries(data.lessons)) {
    if (!l || typeof l !== 'object') continue;
    const o = {};
    if (DATE.test(l.done)) o.done = l.done;
    if (Number.isFinite(l.quiz?.best) && Number.isFinite(l.quiz?.total)) o.quiz = { best: l.quiz.best, total: l.quiz.total };
    if (Number.isFinite(l.seen)) o.seen = l.seen;
    clean.lessons[k] = o;
  }
  for (const [k, c] of Object.entries(data.cards)) {
    if (c && DATE.test(c.d) && [c.i, c.e, c.n, c.l, c.t].every(Number.isFinite)) {
      clean.cards[k] = { i: c.i, e: c.e, n: c.n, l: c.l, d: c.d, t: c.t };
    }
  }
  for (const [k, n] of Object.entries(data.log ?? {})) if (DATE.test(k) && Number.isFinite(n)) clean.log[k] = n;
  return clean;
}
