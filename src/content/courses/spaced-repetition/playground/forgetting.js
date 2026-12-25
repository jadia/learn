// Drop reviews onto a month and watch the forgetting curve change.
// A toy model: recall halves every "half-life", and a review makes that 2.5 times longer.
export default function mount(el) {
  const DAYS = 30, GROW = 2.5, OPTIONS = [1, 2, 4, 7, 14, 21];
  const on = new Set();
  let half = 3;

  el.innerHTML = `
    <label style="display:block">Half forgotten after <output data-half></output>
      <input type="range" min="1" max="10" step="1" value="3" style="min-height:44px"></label>
    <p style="margin:.6rem 0 .4rem">Tap a day to review on it:</p>
    <div data-days role="group" aria-label="Review days" style="display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem"></div>
    <svg viewBox="0 0 320 200" role="img" style="display:block;width:100%;max-width:27rem;height:auto;margin:1rem auto .4rem"></svg>
    <p data-say aria-live="polite" style="margin:0"></p>`;

  const svg = el.querySelector('svg');
  const x = (d) => 38 + (d / DAYS) * 272;
  const y = (r) => 164 - r * 146;

  function curve(reviews) {
    let h = half, from = 0;
    const points = [], dots = [];
    for (let t = 0; t <= DAYS * 4; t++) {
      const day = t / 4;
      const r = 2 ** (-(day - from) / h);
      points.push([day, r]);
      if (reviews.includes(day)) { from = day; h *= GROW; points.push([day, 1]); dots.push(day); }
    }
    return { points, dots, end: points.at(-1)[1] };
  }
  const path = (points) => points.map(([d, r], i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(r).toFixed(1)}`).join('');

  function draw() {
    const none = curve([]);
    const mine = curve([...on].sort((a, b) => a - b));
    const end = Math.round(mine.end * 100);
    const base = none.end < 0.01 ? 'under 1%' : `${Math.round(none.end * 100)}%`;
    el.querySelector('[data-half]').textContent = half === 1 ? '1 day' : `${half} days`;
    svg.innerHTML = `
      <path d="M38 14V164H312" fill="none" stroke="var(--border)" stroke-width="2"/>
      <path d="M38 ${y(0.5)}H312" stroke="var(--border)" stroke-dasharray="3 5"/>
      <text x="32" y="${y(1) + 5}" text-anchor="end" font-size="14" fill="var(--muted)">all</text>
      <text x="32" y="${y(0.5) + 5}" text-anchor="end" font-size="14" fill="var(--muted)">half</text>
      <text x="38" y="186" font-size="14" fill="var(--muted)">Day 0</text>
      <text x="312" y="186" text-anchor="end" font-size="14" fill="var(--muted)">Day 30</text>
      <path d="${path(none.points)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="6 6"/>
      <path d="${path(mine.points)}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>
      ${mine.dots.map((d) => `<circle cx="${x(d)}" cy="${y(1)}" r="5" fill="var(--surface)" stroke="var(--accent)" stroke-width="3"/>`).join('')}`;
    svg.setAttribute('aria-label', `Recall over 30 days with ${on.size} ${on.size === 1 ? 'review' : 'reviews'}, ending at ${end}%`);
    el.querySelector('[data-say]').innerHTML = on.size
      ? `With ${on.size} ${on.size === 1 ? 'review' : 'reviews'} you would still recall <strong>${end < 1 ? 'under 1' : end}%</strong> on day 30. With none, ${base}.`
      : `With no review, ${base} is left on day 30. Tap a day above.`;
  }

  for (const d of OPTIONS) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: `Day ${d}` });
    b.style.cssText = 'min-height:44px;padding:.4rem';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      if (on.has(d)) on.delete(d); else on.add(d);
      b.setAttribute('aria-pressed', on.has(d));
      draw();
    });
    el.querySelector('[data-days]').append(b);
  }
  el.querySelector('input').addEventListener('input', (e) => { half = Number(e.target.value); draw(); });
  draw();
}
