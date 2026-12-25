// The same answers through two schedulers: the ease rule and the FSRS-6 memory model.
export default function mount(el) {
  const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629,
    1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
  const DECAY = -W[20], FACTOR = 0.9 ** (1 / DECAY) - 1, YEAR = 365;
  const limit = (d) => Math.min(10, Math.max(1, d));
  const firstD = (g) => W[4] - Math.exp(W[5] * (g - 1)) + 1;
  const good = [true, true, true, true, true];
  let wanted = 0.9;

  function model() {
    let s, d, gap = 0, day = 0;
    const days = [];
    for (let n = 0; ; n++) {
      const g = n === 0 || (good[n - 1] ?? true) ? 3 : 1;
      if (n === 0) { s = W[2]; d = limit(firstD(3)); } else {
        const r = (1 + (FACTOR * gap) / s) ** DECAY;
        s = g === 1
          ? Math.min(s / Math.exp(W[17] * W[18]), W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp((1 - r) * W[14]))
          : s * (1 + Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp((1 - r) * W[10]) - 1));
        d = limit(W[7] * firstD(4) + (1 - W[7]) * (d + ((10 - d) * -W[6] * (g - 3)) / 9));
      }
      gap = Math.max(1, Math.round((s / FACTOR) * (wanted ** (1 / DECAY) - 1)));
      day += gap;
      if (day > YEAR) return days;
      days.push({ day, ok: good[n] ?? true });
    }
  }
  function easeRule() {
    let gap = 2, ease = 2.5, day = 0;
    const days = [];
    for (let n = 0; ; n++) {
      day += gap;
      if (day > YEAR) return days;
      const ok = good[n] ?? true;
      days.push({ day, ok });
      if (ok) gap = Math.max(gap + 2, Math.round(gap * ease));
      else { ease = Math.max(1.3, ease - 0.2); gap = 2; }
    }
  }

  el.innerHTML = `
    <p style="margin:0 0 .5rem">The first five reviews. Tap one to change it to a miss.</p>
    <div data-answers role="group" aria-label="Answers" style="display:grid;grid-template-columns:repeat(5,1fr);gap:.4rem"></div>
    <label style="display:block;margin-top:.8rem">Aim to recall: <output data-wanted></output>
      <input type="range" min="80" max="97" step="1" value="90" style="min-height:44px"></label>
    <svg viewBox="0 0 320 178" role="img" style="display:block;width:100%;max-width:27rem;height:auto;margin:.6rem auto"></svg>
    <p data-say aria-live="polite" style="margin:0"></p>`;
  const svg = el.querySelector('svg');
  const x = (day) => 14 + Math.sqrt(day / YEAR) * 292;
  const row = (title, days, top) => `
    <text x="4" y="${top}" font-size="15" font-weight="600" fill="currentColor">${title}</text>
    <path d="M14 ${top + 24}H306" stroke="var(--border)" stroke-width="4" stroke-linecap="round"/>
    ${days.map((d) => `<circle cx="${x(d.day).toFixed(1)}" cy="${top + 24}" r="${d.ok ? 6 : 8}" fill="${d.ok ? 'var(--accent)' : 'var(--bad)'}"/>`).join('')}`;
  const list = (days) => days.slice(0, 5).map((d) => d.day).join(', ') + (days.length > 5 ? ' and on' : '');

  function draw() {
    const a = easeRule(), b = model();
    el.querySelector('[data-wanted]').textContent = `${Math.round(wanted * 100)}%`;
    svg.innerHTML = `${row('Ease rule', a, 18)}${row('Memory model', b, 88)}
      ${[[0, 'today'], [30, '1 month'], [120, '4 months'], [365, '1 year']].map(([d, t]) =>
        `<path d="M${x(d)} 130v8" stroke="var(--muted)"/><text x="${d === 0 ? 4 : d === 365 ? 316 : x(d)}" y="158" text-anchor="${d === 0 ? 'start' : d === 365 ? 'end' : 'middle'}" font-size="14" fill="var(--muted)">${t}</text>`).join('')}`;
    svg.setAttribute('aria-label', `Ease rule: ${a.length} reviews in a year. Memory model: ${b.length}.`);
    el.querySelector('[data-say]').innerHTML = `Ease rule: <strong>${a.length} reviews</strong> in the first year, on days ${list(a)}.<br>Memory model: <strong>${b.length} ${b.length === 1 ? 'review' : 'reviews'}</strong>, on days ${list(b)}.`;
  }
  good.forEach((_, i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button' });
    b.style.cssText = 'min-height:48px;padding:.2rem 0;font-size:.88rem';
    const paint = () => {
      b.textContent = good[i] ? 'Got it' : 'Miss';
      b.style.borderColor = b.style.color = good[i] ? 'var(--good)' : 'var(--bad)';
      b.setAttribute('aria-label', `Review ${i + 1}: ${good[i] ? 'got it' : 'missed'}`);
    };
    b.addEventListener('click', () => { good[i] = !good[i]; paint(); draw(); });
    paint();
    el.querySelector('[data-answers]').append(b);
  });
  el.querySelector('input').addEventListener('input', (e) => { wanted = Number(e.target.value) / 100; draw(); });
  draw();
}
