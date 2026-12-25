// Turn the question's arrow and watch which text it points at.
export const TEXTS = [
  ['Ending the lease', 72], ['Moving to a new building', 38], ['Cleaning the warehouse', 8],
];
export const cosine = (a, b) => Math.cos(((a - b) * Math.PI) / 180);
const COLORS = ['--good', '--warn', '--bad'];

export default function mount(el) {
  const arrow = (deg, color, width) => {
    const x = 30 + 200 * Math.cos((deg * Math.PI) / 180);
    const y = 230 - 200 * Math.sin((deg * Math.PI) / 180);
    return `<line x1="30" y1="230" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(${color})" stroke-width="${width}"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="var(${color})"/>`;
  };
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Direction of the question: <output></output> degrees
        <input type="range" min="0" max="90" value="62" style="width:100%"></label>
      <svg viewBox="0 0 260 250" style="width:100%;max-width:300px;justify-self:center" role="img" aria-label="Three text arrows and the question arrow"></svg>
      <div data-r style="display:grid;gap:6px" aria-live="polite"></div>
      <p style="margin:0;color:var(--muted)">The thick arrow is the question. All arrows have length 1, so only the angle counts.</p>
    </div>`;
  const slider = el.querySelector('input');
  function draw() {
    const d = +slider.value;
    el.querySelector('output').textContent = d;
    el.querySelector('svg').innerHTML = TEXTS.map(([, t], i) => arrow(t, COLORS[i], 2)).join('') + arrow(d, '--accent', 5);
    const rows = TEXTS.map(([name, t], i) => ({ name, i, c: cosine(d, t) })).sort((a, b) => b.c - a.c);
    el.querySelector('[data-r]').innerHTML = rows.map((r, n) => `
      <div style="display:flex;gap:8px;align-items:center">
        <span style="width:12px;height:12px;border-radius:6px;background:var(${COLORS[r.i]})"></span>
        <span style="flex:1">${n + 1}. ${r.name}</span><strong>${r.c.toFixed(2)}</strong></div>`).join('');
  }
  slider.addEventListener('input', draw);
  draw();
}
