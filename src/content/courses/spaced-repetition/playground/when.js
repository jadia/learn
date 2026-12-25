// From "when do I need it?" to a gap. Same sums as 03-plan-for-a-date.py.
export default function mount(el) {
  const WAITS = [3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 120, 180, 270, 365];
  const gap = (days) => {
    const n = Math.min(Math.max(days, 7), 365);
    const at = Math.log(n / 7) / Math.log(365 / 7);
    return [0.2 + at * (0.05 - 0.2), 0.4 + at * (0.1 - 0.4)].map((share) => Math.max(1, Math.round(days * share)));
  };
  el.innerHTML = `
    <label style="display:block">You need it in <output data-wait></output>
      <input type="range" min="0" max="${WAITS.length - 1}" step="1" value="6" style="min-height:44px"></label>
    <svg viewBox="0 0 320 96" role="img" style="display:block;width:100%;max-width:27rem;height:auto;margin:.6rem auto"></svg>
    <p data-say aria-live="polite" style="margin:0"></p>`;
  const input = el.querySelector('input');
  const svg = el.querySelector('svg');
  const draw = () => {
    const wait = WAITS[input.value];
    const [low, high] = gap(wait);
    const x = (d) => 12 + (d / wait) * 296;
    const left = x(low), width = Math.max(x(high) - left, 6);
    const middle = Math.min(Math.max(left + width / 2, 62), 200);
    el.querySelector('[data-wait]').textContent = `${wait} days`;
    svg.innerHTML = `
      <path d="M12 52H308" stroke="var(--border)" stroke-width="6" stroke-linecap="round"/>
      <rect x="${left}" y="44" width="${width}" height="16" rx="5" fill="var(--accent)"/>
      <circle cx="12" cy="52" r="8" fill="var(--good)"/><circle cx="308" cy="52" r="8" fill="var(--warn)"/>
      <text x="${middle}" y="30" text-anchor="middle" font-size="15" font-weight="600" fill="var(--accent)">review here</text>
      <text x="4" y="86" font-size="14" fill="var(--muted)">learn</text>
      <text x="316" y="86" text-anchor="end" font-size="14" fill="var(--muted)">need it</text>`;
    const when = low === high ? `${low} ${low === 1 ? 'day' : 'days'}` : `${low} to ${high} days`;
    const share = [...new Set([low, high].map((d) => `${Math.round((100 * d) / wait)}%`))].join(' to ');
    svg.setAttribute('aria-label', `Review ${when} after learning`);
    el.querySelector('[data-say]').innerHTML = `Leave a gap of <strong>${when}</strong> before the review. That is ${share} of the wait.`;
  };
  input.addEventListener('input', draw);
  draw();
}
