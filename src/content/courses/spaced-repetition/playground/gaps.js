// See how the ease changes the review days, and what one miss does. Same sums as 04-growing-gaps.py.
export default function mount(el) {
  el.innerHTML = `
    <label style="display:block">Ease: <output data-ease></output>
      <input type="range" min="1.3" max="3.5" step="0.1" value="2.5" data-in="ease" style="min-height:44px"></label>
    <label style="display:block;margin-top:.4rem">Forget it at review: <output data-miss></output>
      <input type="range" min="0" max="5" step="1" value="0" data-in="miss" style="min-height:44px"></label>
    <svg viewBox="0 0 320 96" role="img" style="display:block;width:100%;max-width:27rem;height:auto;margin:.6rem auto"></svg>
    <p style="margin:0">Reviews on day <output data-days></output></p>
    <p data-say aria-live="polite" style="margin:.4rem 0 0"></p>`;
  const ease = el.querySelector('[data-in="ease"]');
  const miss = el.querySelector('[data-in="miss"]');
  const svg = el.querySelector('svg');
  const YEAR = 365;

  function plan(factor, missAt) {
    let gap = 2, day = 0;
    const days = [];
    for (let n = 1; day + gap <= YEAR; n++) {
      day += gap;
      const forgot = n === missAt;
      days.push({ day, forgot });
      gap = forgot ? 2 : Math.max(gap + 1, Math.round(gap * factor));
    }
    return days;
  }
  const x = (day) => 14 + Math.sqrt(day / YEAR) * 292; // early days get more room

  function draw() {
    const factor = Number(ease.value);
    const missAt = Number(miss.value);
    const days = plan(factor, missAt);
    el.querySelector('[data-ease]').textContent = factor.toFixed(1);
    el.querySelector('[data-miss]').textContent = missAt || 'never';
    el.querySelector('[data-days]').textContent = `${days.slice(0, 6).map((d) => d.day).join(', ')}${days.length > 6 ? ' …' : ''}`;
    svg.innerHTML = `<path d="M14 40H306" stroke="var(--border)" stroke-width="4" stroke-linecap="round"/>
      ${days.map((d) => `<circle cx="${x(d.day).toFixed(1)}" cy="40" r="${d.forgot ? 8 : 6}" fill="${d.forgot ? 'var(--bad)' : 'var(--accent)'}"/>`).join('')}
      ${[[0, 'today'], [30, '1 month'], [120, '4 months'], [365, '1 year']].map(([d, t]) =>
        `<path d="M${x(d)} 54v8" stroke="var(--muted)"/><text x="${d === 0 ? 4 : d === 365 ? 316 : x(d)}" y="82" text-anchor="${d === 0 ? 'start' : d === 365 ? 'end' : 'middle'}" font-size="14" fill="var(--muted)">${t}</text>`).join('')}`;
    svg.setAttribute('aria-label', `${days.length} reviews in the first year`);
    el.querySelector('[data-say]').innerHTML = `<strong>${days.length} reviews</strong> in the first year.${missAt ? ' The red dot is the miss, and the gaps start again from there.' : ''}`;
  }
  ease.addEventListener('input', draw);
  miss.addEventListener('input', draw);
  draw();
}
