// Which cleaning steps make "Clause 7.3" findable, and what do they damage?
export const RAW = 'Clause\u00a07.3: area 40 m\u00b2, cafe\u0301';
export function clean(text, { form, spaces }) {
  let t = form ? text.normalize(form) : text;
  if (spaces) t = t.replace(/\s+/g, ' ');
  return t;
}
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Normalization
        <select style="width:100%"><option value="">none</option><option>NFC</option><option>NFKC</option></select></label>
      <label style="display:flex;gap:10px;align-items:center;min-height:44px">
        <input type="checkbox" style="width:22px;height:22px"> Turn every kind of space into a normal one</label>
      <p data-t style="margin:0;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--surface);overflow-wrap:anywhere"></p>
      <dl style="margin:0;display:grid;grid-template-columns:1fr auto;gap:6px 12px"></dl>
      <p style="margin:0;color:var(--muted)">The dot marks a no-break space.</p>
    </div>`;
  const form = el.querySelector('select');
  const spaces = el.querySelector('input');
  function draw() {
    const t = clean(RAW, { form: form.value, spaces: spaces.checked });
    el.querySelector('[data-t]').textContent = t.replace(/\u00a0/g, '\u00b7');
    const rows = [
      ['Search "Clause 7.3" finds it', t.includes('Clause 7.3')],
      ['Search "caf\u00e9" finds it', t.includes('caf\u00e9')],
      ['"m\u00b2" kept its meaning', t.includes('m\u00b2')],
    ];
    el.querySelector('dl').innerHTML = rows.map(([k, ok]) =>
      `<dt>${k}</dt><dd style="margin:0;font-weight:600;color:var(${ok ? '--good' : '--bad'})">${ok ? 'yes' : 'no'}</dd>`).join('');
  }
  form.addEventListener('input', draw);
  spaces.addEventListener('input', draw);
  draw();
}
