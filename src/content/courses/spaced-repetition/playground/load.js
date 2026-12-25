// How a number of new cards a day turns into daily reviews over a year. Same model as 07-review-load.py.
export default function mount(el) {
  el.innerHTML = `
    <label style="display:block">New cards a day: <output data-o="new"></output>
      <input type="range" min="1" max="30" value="10" data-in="new" style="min-height:44px"></label>
    <label style="display:block">Share you forget: <output data-o="miss"></output>
      <input type="range" min="0" max="30" value="10" data-in="miss" style="min-height:44px"></label>
    <label style="display:block">Seconds for a card: <output data-o="sec"></output>
      <input type="range" min="4" max="30" value="12" data-in="sec" style="min-height:44px"></label>
    <svg viewBox="0 0 320 178" role="img" style="display:block;width:100%;max-width:27rem;height:auto;margin:.6rem auto"></svg>
    <p data-say aria-live="polite" style="margin:0"></p>`;
  const get = (k) => Number(el.querySelector(`[data-in="${k}"]`).value);
  const svg = el.querySelector('svg');
  const DAYS = 365;

  function year(fresh, miss) {
    let seed = 7;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const due = Array.from({ length: DAYS + 366 }, () => []);
    const done = [];
    for (let day = 0; day < DAYS; day++) {
      const today = due[day];
      let n = today.length;
      for (let i = 0; i < fresh; i++) today.push({ gap: 0, ease: 2.5, streak: 0 });
      for (const c of today) {
        if (c.streak && random() < miss) { c.streak = 0; c.gap = 0; c.ease = Math.max(1.3, c.ease - 0.2); n++; }
        if (!c.streak) c.gap = 2;
        else c.gap = Math.min(365, Math.max(c.gap + 2, Math.round(c.gap * 1.2) + 1, Math.round(c.gap * c.ease)));
        c.streak++;
        due[day + c.gap].push(c);
      }
      done.push(n);
      due[day] = null;
    }
    return done;
  }

  function draw() {
    const fresh = get('new'), miss = get('miss') / 100, sec = get('sec');
    el.querySelector('[data-o="new"]').textContent = fresh;
    el.querySelector('[data-o="miss"]').textContent = `${get('miss')}%`;
    el.querySelector('[data-o="sec"]').textContent = sec;
    const load = year(fresh, miss);
    const weeks = Array.from({ length: 52 }, (_, w) => load.slice(w * 7, w * 7 + 7).reduce((a, b) => a + b, 0) / 7);
    const top = Math.max(...weeks);
    const month = Math.round(weeks[4]), end = Math.round((weeks[50] + weeks[51]) / 2);
    const minutes = Math.round(((end + fresh) * sec) / 60);
    svg.innerHTML = `${weeks.map((v, w) => { const h = Math.max(1, (v / top) * 120); return `<rect x="${8 + w * 5.86}" y="${148 - h}" width="4.6" height="${h}" fill="var(--accent)"/>`; }).join('')}
      <path d="M8 148H312" stroke="var(--border)" stroke-width="2"/>
      <text x="8" y="170" font-size="14" fill="var(--muted)">week 1</text>
      <text x="312" y="170" text-anchor="end" font-size="14" fill="var(--muted)">week 52</text>
      <text x="312" y="16" text-anchor="end" font-size="14" fill="var(--muted)">busiest: ${Math.round(top)} a day</text>`;
    svg.setAttribute('aria-label', `Reviews a day by week, from ${Math.round(weeks[0])} to ${end}`);
    el.querySelector('[data-say]').innerHTML = `About <strong>${month} reviews</strong> a day after a month and <strong>${end}</strong> after a year. With the new cards, that is about <strong>${minutes} minutes</strong> a day.`;
  }
  for (const input of el.querySelectorAll('input')) input.addEventListener('input', draw);
  draw();
}
