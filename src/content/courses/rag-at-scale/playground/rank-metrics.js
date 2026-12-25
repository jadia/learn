// Tap results to mark them right or wrong, and see all three measures move.
export function metrics(right, k) {
  const total = right.filter(Boolean).length;
  if (!total) return { recall: 0, rr: 0, ndcg: 0 };
  const gain = (list) => list.slice(0, k).reduce((s, r, i) => s + (r ? 1 / Math.log2(i + 2) : 0), 0);
  const first = right.indexOf(true);
  return {
    recall: right.slice(0, k).filter(Boolean).length / total,
    rr: 1 / (first + 1),
    ndcg: gain(right) / gain([...right].sort((a, b) => b - a)),
  };
}
export default function mount(el) {
  const right = [false, true, false, false, true, false, false, false];
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <div>Tap a position to mark it as a chunk that holds the answer.</div>
      <div data-b style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"></div>
      <label>Look at the top <output></output>
        <input type="range" min="1" max="8" value="3" style="width:100%"></label>
      <dl style="margin:0;display:grid;grid-template-columns:1fr auto;gap:6px 12px" aria-live="polite"></dl>
    </div>`;
  const slider = el.querySelector('input');
  const buttons = right.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.cssText = 'min-height:44px;padding:.4rem .2rem;white-space:nowrap';
    b.addEventListener('click', () => { right[i] = !right[i]; draw(); });
    el.querySelector('[data-b]').append(b);
    return b;
  });
  function draw() {
    const k = +slider.value;
    el.querySelector('output').textContent = k;
    buttons.forEach((b, i) => {
      b.textContent = `${i + 1}${right[i] ? ' \u2713' : ''}`;
      b.setAttribute('aria-pressed', right[i]);
      b.setAttribute('aria-label', `Position ${i + 1}, ${right[i] ? 'right' : 'not right'}`);
      b.style.background = right[i] ? 'var(--good)' : 'var(--surface)';
      b.style.color = right[i] ? 'var(--bg)' : 'var(--text)';
      b.style.opacity = i < k ? 1 : 0.5;
    });
    const m = metrics(right, k);
    el.querySelector('dl').innerHTML = [
      [`Recall@${k}: found at all?`, m.recall], ['Reciprocal rank: how soon?', m.rr], [`nDCG@${k}: good order?`, m.ndcg],
    ].map(([a, v]) => `<dt>${a}</dt><dd style="margin:0;font-weight:600">${v.toFixed(2)}</dd>`).join('');
  }
  slider.addEventListener('input', draw);
  draw();
}
