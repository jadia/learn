// What does a day of questions cost in model calls? Prices are yours to fill in.
export function cost({ chunks, tokens, out, perDay, hits, inPrice, outPrice }) {
  const input = ((chunks * tokens + 500) * inPrice) / 1e6;
  const output = (out * outPrice) / 1e6;
  return { input, output, each: input + output, day: (input + output) * perDay * (1 - hits / 100) };
}
const DIALS = [
  ['chunks', 'Chunks in the prompt', 1, 30, 1, 10], ['tokens', 'Tokens per chunk', 100, 1000, 50, 400],
  ['out', 'Tokens in the answer', 50, 1500, 50, 300], ['hits', 'Cache hits, %', 0, 80, 5, 0],
];
export default function mount(el) {
  el.innerHTML = `<div style="display:grid;gap:12px">${DIALS.map(([k, l, a, b, s, v]) => `
      <label>${l}: <output data-o="${k}"></output>
        <input data-i="${k}" type="range" min="${a}" max="${b}" step="${s}" value="${v}" style="width:100%"></label>`).join('')}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <label>$ per million in <input data-i="inPrice" type="number" inputmode="decimal" min="0" step="0.1" value="2" style="width:100%;box-sizing:border-box;font-size:16px"></label>
        <label>$ per million out <input data-i="outPrice" type="number" inputmode="decimal" min="0" step="0.1" value="10" style="width:100%;box-sizing:border-box;font-size:16px"></label></div>
      <p data-s aria-live="polite" style="margin:0;font-weight:600"></p>
      <p style="margin:0;color:var(--muted)">For 1 million questions a day, plus 500 tokens of rules and question each time.</p></div>`;
  const inputs = [...el.querySelectorAll('[data-i]')];
  function draw() {
    const v = Object.fromEntries(inputs.map((i) => [i.dataset.i, Math.max(0, +i.value || 0)]));
    DIALS.forEach(([k]) => { el.querySelector(`[data-o=${k}]`).textContent = v[k].toLocaleString('en'); });
    const c = cost({ ...v, perDay: 1e6 });
    const part = c.each ? Math.round((c.input / c.each) * 100) : 0;
    el.querySelector('[data-s]').textContent = `$${c.each.toFixed(4)} per question, $${Math.round(c.day).toLocaleString('en')} a day. ${part}% of a call is input.`;
  }
  inputs.forEach((i) => i.addEventListener('input', draw));
  draw();
}
