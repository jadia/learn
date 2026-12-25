// Pick four chunks with maximal marginal relevance, and move the balance.
export const CHUNKS = [
  { id: 'Clause 7.3, 90 days', rel: 0.95, topic: 'clause' },
  { id: 'Clause 7.3, saved twice', rel: 0.94, topic: 'clause' },
  { id: 'Clause 7.3, scanned copy', rel: 0.92, topic: 'clause' },
  { id: 'Clause 7.3, in an email', rel: 0.9, topic: 'clause' },
  { id: 'Exception: shorter if flooded', rel: 0.78, topic: 'exception' },
  { id: 'Where to send the notice', rel: 0.7, topic: 'address' },
  { id: 'Parking at Fernhill', rel: 0.35, topic: 'parking' },
  { id: 'Canteen menu', rel: 0.1, topic: 'menu' },
];
const alike = (a, b) => (a.topic === b.topic ? 0.97 : a.topic === 'menu' || b.topic === 'menu' ? 0.05 : 0.3);

export function choose(balance, k = 4) {
  const left = [...CHUNKS];
  const out = [];
  while (out.length < k) {
    const value = (c) => balance * c.rel - (1 - balance) * Math.max(0, ...out.map((o) => alike(c, o)));
    const next = left.reduce((a, b) => (value(b) > value(a) + 1e-9 ? b : a));
    out.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return out;
}

export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Balance: <output></output>
        <input type="range" min="0" max="100" step="5" value="100" style="width:100%"></label>
      <div style="display:flex;justify-content:space-between;color:var(--muted)"><span>variety</span><span>relevance</span></div>
      <ol style="margin:0;padding:0;list-style:none;display:grid;gap:6px"></ol>
      <p style="margin:0" aria-live="polite"></p>
    </div>`;
  const slider = el.querySelector('input');
  function draw() {
    const b = slider.value / 100;
    const picks = choose(b);
    el.querySelector('output').textContent = b.toFixed(2);
    el.querySelector('ol').innerHTML = CHUNKS.map((c) => {
      const n = picks.indexOf(c);
      return `<li style="border-left:5px solid var(${n < 0 ? '--border' : '--accent'});padding:4px 10px;opacity:${n < 0 ? 0.6 : 1}">
        ${n < 0 ? '' : `<strong>${n + 1}.</strong> `}${c.id} <span style="color:var(--muted)">${c.rel.toFixed(2)}</span></li>`;
    }).join('');
    const topics = new Set(picks.map((c) => c.topic));
    el.querySelector('p').textContent = topics.has('menu') || topics.has('parking')
      ? `${topics.size} topics among 4 picks, and some of them don't help at all.`
      : topics.size === 1 ? 'Four copies of the same clause. The exception is missing.' : `${topics.size} topics among 4 picks.`;
  }
  slider.addEventListener('input', draw);
  draw();
}
