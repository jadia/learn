// Move the chunk size and overlap, and watch where the cuts land.
const TEXT =
  '7.2 Repairs. The tenant repairs doors and lights within 14 days. ' +
  '7.3 Ending the lease. Either party may end this lease early. The notice period is 90 days, given in writing. ' +
  '7.4 Deposit. The deposit is returned within 30 days of the last day.';
const ANSWER = 'The notice period is 90 days,';

export function chunk(words, size, overlap) {
  const step = Math.max(1, size - overlap);
  const out = [];
  for (let s = 0; s < words.length; s += step) {
    out.push([s, Math.min(words.length, s + size)]);
    if (s + size >= words.length) break;
  }
  return out;
}

export default function mount(el) {
  const words = TEXT.split(' ');
  const target = ANSWER.split(' ');
  const from = words.findIndex((_, i) => target.every((w, j) => words[i + j] === w));
  const to = from + target.length;

  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Chunk size: <output data-o="size"></output> words
        <input data-i="size" type="range" min="4" max="48" value="12" style="width:100%"></label>
      <label>Overlap: <output data-o="lap"></output> words
        <input data-i="lap" type="range" min="0" max="20" value="0" style="width:100%"></label>
      <p data-s aria-live="polite" style="margin:0;font-weight:600"></p>
      <div data-c style="display:grid;gap:8px"></div>
    </div>`;
  const q = (s) => el.querySelector(s);
  const size = q('[data-i=size]');
  const lap = q('[data-i=lap]');

  function draw() {
    const n = +size.value;
    lap.max = Math.floor(n / 2);
    const o = Math.min(+lap.value, +lap.max);
    q('[data-o=size]').textContent = n;
    q('[data-o=lap]').textContent = o;
    const chunks = chunk(words, n, o);
    const whole = chunks.filter(([a, b]) => a <= from && b >= to).length;
    const stored = chunks.reduce((t, [a, b]) => t + b - a, 0);
    const status = q('[data-s]');
    status.textContent = (whole ? 'The notice rule is whole.' : 'The notice rule is cut in two.') +
      ` ${chunks.length} chunks, ${Math.round((stored / words.length - 1) * 100)}% extra text stored.`;
    status.style.color = whole ? 'var(--good)' : 'var(--bad)';
    q('[data-c]').replaceChildren(...chunks.map(([a, b]) => {
      const box = document.createElement('div');
      box.style.cssText = 'border:1px solid var(--border);border-radius:8px;padding:8px 10px;background:var(--surface);line-height:1.5';
      for (let i = a; i < b; i++) {
        const w = document.createElement('span');
        w.textContent = words[i] + ' ';
        if (i >= from && i < to) w.style.cssText = 'background:var(--accent-soft);font-weight:600';
        box.append(w);
      }
      return box;
    }));
  }
  size.addEventListener('input', draw);
  lap.addEventListener('input', draw);
  draw();
}
