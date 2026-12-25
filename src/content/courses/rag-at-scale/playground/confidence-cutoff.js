// 40 past questions with known outcomes. Move the cut-off and count what you gain and lose.
// Each pair is [confidence, would the answer be right?]. Made-up data.
export const HISTORY = [
  [0.31, 0], [0.36, 0], [0.40, 0], [0.44, 0], [0.46, 1], [0.49, 0], [0.52, 0], [0.54, 0], [0.55, 1], [0.57, 0],
  [0.58, 0], [0.60, 1], [0.61, 0], [0.62, 1], [0.63, 0], [0.64, 1], [0.66, 1], [0.67, 0], [0.68, 1], [0.69, 1],
  [0.70, 1], [0.71, 1], [0.72, 0], [0.73, 1], [0.74, 1], [0.75, 1], [0.76, 1], [0.77, 1], [0.78, 0], [0.79, 1],
  [0.80, 1], [0.81, 1], [0.82, 1], [0.84, 1], [0.85, 1], [0.86, 1], [0.88, 1], [0.90, 1], [0.92, 1], [0.95, 1],
];

export function count(cut) {
  const c = { good: 0, wrong: 0, lost: 0, saved: 0 };
  for (const [score, right] of HISTORY) {
    if (score >= cut) right ? c.good++ : c.wrong++;
    else right ? c.lost++ : c.saved++;
  }
  return c;
}

export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Cut-off: <output></output>
        <input type="range" min="30" max="96" value="65" style="width:100%"></label>
      <div data-d style="display:flex;flex-wrap:wrap;gap:5px" aria-hidden="true"></div>
      <div style="color:var(--muted)">Each square is one question, lowest confidence first. Green is right, red is wrong, faded is refused.</div>
      <dl data-t style="margin:0;display:grid;grid-template-columns:1fr auto;gap:6px 12px"></dl>
    </div>`;
  const slider = el.querySelector('input');
  function draw() {
    const cut = slider.value / 100;
    const c = count(cut);
    el.querySelector('output').textContent = cut.toFixed(2);
    el.querySelector('[data-d]').innerHTML = HISTORY.map(([s, right]) =>
      `<span style="width:20px;height:20px;border-radius:4px;background:var(${right ? '--good' : '--bad'});opacity:${s >= cut ? 1 : 0.22}"></span>`).join('');
    const answered = c.good + c.wrong;
    el.querySelector('[data-t]').innerHTML = [
      ['Answered and right', c.good], ['Answered and wrong', c.wrong],
      ['Refused, and rightly so', c.saved], ['Refused, though it would have been right', c.lost],
      ['Wrong among the answered', answered ? Math.round((100 * c.wrong) / answered) + '%' : 'none answered'],
    ].map(([k, v]) => `<dt>${k}</dt><dd style="margin:0;font-weight:600;text-align:right">${v}</dd>`).join('');
  }
  slider.addEventListener('input', draw);
  draw();
}
