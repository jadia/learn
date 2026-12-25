// Spaced repetition, kept small on purpose so it can be read in one sitting.
// It is the SM-2 idea that Anki grew from: each card has an interval (days) and
// an ease (how fast the interval grows). A good answer multiplies the interval
// by the ease; a miss starts the card again.
//
// Card state: { i: interval in days, e: ease, n: successful reviews in a row,
//               l: times forgotten, d: due date 'YYYY-MM-DD', t: last rated (ms) }

export const GRADES = ['again', 'hard', 'good', 'easy'];
const FIRST = { again: 0, hard: 1, good: 2, easy: 5 };
const MIN_EASE = 1.3;
const MAX_INTERVAL = 365;

/** Local calendar day as YYYY-MM-DD. */
export function day(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  return day(new Date(y, m - 1, d + n, 12));
}

export function daysBetween(a, b) {
  const at = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((at(b) - at(a)) / 86400000);
}

export const isDue = (state, today) => Boolean(state) && state.d <= today;

/** A card that joins the rotation without being rated: first seen again tomorrow. */
export function introduce(today, now = Date.now()) {
  return { i: 0, e: 2.5, n: 0, l: 0, d: addDays(today, 1), t: now };
}

/** The next state of a card after a rating. */
export function rate(state, grade, today, now = Date.now()) {
  const s = state ?? { i: 0, e: 2.5, n: 0, l: 0, d: today, t: 0 };

  // Extra practice before the due date must not stretch the interval.
  // Only a miss counts, because that is news.
  if (state && state.n > 0 && state.d > today && grade !== 'again') return state;

  if (grade === 'again') {
    return { i: 0, e: Math.max(MIN_EASE, s.e - (s.n > 0 ? 0.2 : 0)), n: 0, l: s.l + (s.n > 0 ? 1 : 0), d: today, t: now };
  }

  let i;
  let e = s.e;
  if (s.n === 0) {
    i = FIRST[grade];
  } else {
    const hard = Math.max(s.i + 1, Math.round(s.i * 1.2));
    const good = Math.max(hard + 1, Math.round(s.i * s.e));
    const easy = Math.max(good + 1, Math.round(s.i * s.e * 1.3));
    i = { hard, good, easy }[grade];
    if (grade === 'hard') e = Math.max(MIN_EASE, e - 0.15);
    if (grade === 'easy') e = e + 0.15;
  }
  i = Math.min(i, MAX_INTERVAL);
  return { i, e: Math.round(e * 100) / 100, n: s.n + 1, l: s.l, d: addDays(today, i), t: now };
}

/** Button label such as "2 days" for what a grade would do. */
export function preview(state, grade, today) {
  const next = rate(state, grade, today);
  const n = daysBetween(today, next.d);
  if (n <= 0) return 'this session';
  if (n === 1) return '1 day';
  if (n < 45) return `${n} days`;
  if (n < 360) return `${Math.round(n / 30)} months`;
  return '1 year';
}
