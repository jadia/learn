// The score of one word in one chunk, with every dial exposed.
export function score({ tf, len, n, k1, b }, N = 1000, avg = 100) {
  const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
  const norm = 1 - b + b * (len / avg);
  return { idf, repeat: (tf * (k1 + 1)) / (tf + k1 * norm), total: (idf * tf * (k1 + 1)) / (tf + k1 * norm) };
}
const DIALS = [
  ['tf', 'Times the word appears', 1, 20, 1, 1], ['len', 'Words in the chunk (average is 100)', 20, 400, 10, 100],
  ['n', 'Chunks that hold the word, of 1,000', 1, 1000, 1, 20], ['k1', 'k1', 0, 3, 0.1, 1.2], ['b', 'b', 0, 1, 0.05, 0.75],
];
export default function mount(el) {
  el.innerHTML = `<div style="display:grid;gap:12px">${DIALS.map(([k, label, min, max, step, v]) => `
      <label>${label}: <output data-o="${k}"></output>
        <input data-i="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${v}" style="width:100%"></label>`).join('')}
      <p data-s aria-live="polite" style="margin:0;font-size:1.15em;font-weight:600"></p>
      <button type="button">Back to the defaults</button></div>`;
  const inputs = [...el.querySelectorAll('[data-i]')];
  function draw() {
    const v = Object.fromEntries(inputs.map((i) => [i.dataset.i, +i.value]));
    inputs.forEach((i) => { el.querySelector(`[data-o=${i.dataset.i}]`).textContent = i.value; });
    const s = score(v);
    el.querySelector('[data-s]').textContent = `rarity ${s.idf.toFixed(2)} x repeats ${s.repeat.toFixed(2)} = ${s.total.toFixed(2)}`;
  }
  inputs.forEach((i) => i.addEventListener('input', draw));
  el.querySelector('button').addEventListener('click', () => {
    inputs.forEach((i, n) => { i.value = DIALS[n][5]; });
    draw();
  });
  draw();
}
