// More candidates raise the ceiling and the waiting time.
// The found-share curve is made up, with the shape you usually see: quick gains, then flat.
export const found = (n) => 0.97 * (1 - Math.exp(-n / 28)) + 0.0002 * n;
export const wait = (n, speed) => (n / speed) * 1000;
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Candidates sent to the reranker: <output></output>
        <input type="range" min="10" max="150" step="5" value="50" style="width:100%"></label>
      <label>Reranker
        <select style="width:100%"><option value="170">Hosted service (about 170 chunks a second)</option>
          <option value="1800">Tiny 2021 model on a GPU (1,800)</option><option value="80">Tiny model in a browser (about 80)</option></select></label>
      <dl style="margin:0;display:grid;grid-template-columns:1fr auto;gap:6px 12px" aria-live="polite"></dl>
      <p data-s style="margin:0;font-weight:600"></p>
    </div>`;
  const slider = el.querySelector('input');
  const select = el.querySelector('select');
  function draw() {
    const n = +slider.value;
    el.querySelector('output').textContent = n;
    const ms = wait(n, +select.value);
    const gain = (found(Math.min(150, n + 10)) - found(n)) * 100;
    el.querySelector('dl').innerHTML = [
      ['Answer is among the candidates', `${(found(n) * 100).toFixed(0)}%`], ['Time to rerank', `${Math.round(ms).toLocaleString('en')} ms`],
    ].map(([k, v]) => `<dt>${k}</dt><dd style="margin:0;font-weight:600">${v}</dd>`).join('');
    el.querySelector('[data-s]').textContent = n >= 145
      ? 'You are at the flat end of the curve.'
      : `Ten more would find the answer for ${gain.toFixed(1)}% more questions and add ${Math.round(wait(10, +select.value))} ms.`;
  }
  slider.addEventListener('input', draw);
  select.addEventListener('input', draw);
  draw();
}
