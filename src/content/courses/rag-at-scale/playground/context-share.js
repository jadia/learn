// How much of a library fits in one prompt?
export const share = (docs, perDoc, window) => Math.min(1, window / (docs * perDoc));
const DOCS = [20, 100, 1000, 10000, 100000, 1000000, 10000000];

export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Library: <output data-o="docs"></output> documents
        <input data-i="docs" type="range" min="0" max="6" value="6" style="width:100%"></label>
      <label>Average length: <output data-o="len"></output> tokens
        <input data-i="len" type="range" min="500" max="10000" step="500" value="2000" style="width:100%"></label>
      <label>Context window
        <select data-i="win" style="width:100%"><option value="200000">200,000 tokens</option><option value="1000000">1,000,000 tokens</option></select></label>
      <div style="height:14px;border-radius:7px;background:var(--border)"><div data-b style="height:14px;border-radius:7px;background:var(--accent)"></div></div>
      <p data-s aria-live="polite" style="margin:0;font-weight:600"></p>
    </div>`;
  const q = (s) => el.querySelector(s);
  function draw() {
    const docs = DOCS[+q('[data-i=docs]').value];
    const len = +q('[data-i=len]').value;
    const win = +q('[data-i=win]').value;
    q('[data-o=docs]').textContent = docs.toLocaleString('en');
    q('[data-o=len]').textContent = len.toLocaleString('en');
    const s = share(docs, len, win);
    q('[data-b]').style.width = `${s * 100}%`;
    q('[data-s]').textContent = s === 1
      ? 'Everything fits. You may not need retrieval at all.'
      : `${+(s * 100).toPrecision(2)}% fits. That is ${Math.floor(win / len).toLocaleString('en')} documents, so something has to choose them.`;
  }
  el.querySelectorAll('[data-i]').forEach((i) => i.addEventListener('input', draw));
  draw();
}
