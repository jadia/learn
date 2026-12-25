// Edit the answer and try to fool the fact lookup.
export const SOURCES = ['The notice period is 90 days, sent to Fernhill Estates.', 'Clause 7.3: end this lease with 60 days of notice.'];
export function check(answer, sources = SOURCES) {
  const facts = answer.match(/\d+(?:\.\d+)?(?:%| days| years)?|(?<=[a-z,] )[A-Z][a-z]+(?: [A-Z][a-z]+)*/g) || [];
  const text = sources.join(' ');
  const has = (f) => (/^\d/.test(f)
    ? new RegExp(`(?<![\\d.])${f.replace(/[.%]/g, '\\$&')}(?!\\d)`).test(text)
    : text.toLowerCase().includes(f.toLowerCase()));
  const missing = facts.filter((f) => !has(f));
  return { facts, missing, score: facts.length ? 1 - missing.length / facts.length : null };
}
const TRY = ['The notice period is 90 days.', 'The notice period is 120 days.', 'You can not leave with 90 days of notice.', 'You can leave any time.'];
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <div style="color:var(--muted)">Sources in the prompt:<br>${SOURCES.join('<br>')}</div>
      <label>The answer to check
        <textarea rows="3" style="width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text)"></textarea></label>
      <div data-b style="display:flex;flex-wrap:wrap;gap:8px"></div>
      <p data-s aria-live="polite" style="margin:0;font-weight:600"></p>
    </div>`;
  const box = el.querySelector('textarea');
  function draw() {
    const r = check(box.value);
    const s = el.querySelector('[data-s]');
    const bad = r.score !== null && r.score < 0.8;
    s.style.color = r.score === null ? 'var(--warn)' : bad ? 'var(--bad)' : 'var(--good)';
    s.textContent = r.score === null ? 'Nothing to check: no numbers or names found.'
      : `${bad ? 'Warning' : 'Pass'}: ${r.facts.length - r.missing.length} of ${r.facts.length} facts found.` +
        (r.missing.length ? ` Not in the sources: ${r.missing.join(', ')}.` : '');
  }
  const set = (t) => { box.value = t; draw(); };
  TRY.forEach((t, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = ['True', 'Invented number', 'Reversed meaning', 'Vague'][i];
    b.addEventListener('click', () => set(t));
    el.querySelector('[data-b]').append(b);
  });
  box.addEventListener('input', draw);
  set(TRY[0]);
}
