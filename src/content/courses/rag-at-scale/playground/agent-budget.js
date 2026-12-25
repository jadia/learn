// Each step of an agent sends the whole conversation again. See what that costs.
export function bill({ steps, add, price, cached }) {
  let full = 0;
  let paid = 0;
  for (let s = 1; s <= steps; s++) {
    const all = s * add;
    full += all;
    paid += cached ? add + (all - add) * 0.1 : all; // repeated part at a tenth of the price
  }
  return { full, last: steps * add, cost: (paid * price) / 1e6, seconds: steps * 1.5 };
}
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Steps: <output data-o="steps"></output>
        <input type="range" data-i="steps" min="1" max="30" value="10" style="width:100%"></label>
      <label>Tokens each step adds: <output data-o="add"></output>
        <input type="range" data-i="add" min="500" max="10000" step="500" value="3000" style="width:100%"></label>
      <label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px"> Repeated part at a tenth of the price</label>
      <div data-bars style="display:flex;align-items:flex-end;gap:2px;height:90px" aria-hidden="true"></div>
      <div style="color:var(--muted)">One bar for each step: how much the model reads.</div>
      <dl style="margin:0;display:grid;grid-template-columns:1fr auto;gap:6px 12px"></dl>
      <div style="color:var(--muted)">Assumes $2 per million tokens in and 1.5 seconds a step. The text the model writes costs extra.</div>
    </div>`;
  const get = (k) => Number(el.querySelector(`[data-i="${k}"]`).value);
  const box = el.querySelector('input[type="checkbox"]');
  const num = (n) => Math.round(n).toLocaleString('en-US');
  function draw() {
    const steps = get('steps');
    const add = get('add');
    const b = bill({ steps, add, price: 2, cached: box.checked });
    el.querySelector('[data-o="steps"]').textContent = steps;
    el.querySelector('[data-o="add"]').textContent = num(add);
    el.querySelector('[data-bars]').innerHTML = Array.from({ length: steps }, (_, i) =>
      `<span style="flex:1;height:${((i + 1) / steps) * 100}%;background:var(--accent);border-radius:2px 2px 0 0"></span>`).join('');
    el.querySelector('dl').innerHTML = [
      ['Read in the last step', num(b.last)], ['Read in all steps', num(b.full)],
      ['Input cost per question', `$${b.cost.toFixed(3)}`], ['For 10,000 questions', `$${num(b.cost * 10000)}`],
      ['Time', `about ${b.seconds.toFixed(0)} s`],
    ].map(([k, v]) => `<dt>${k}</dt><dd style="margin:0;font-weight:600;text-align:right">${v}</dd>`).join('');
  }
  el.addEventListener('input', draw);
  draw();
}
