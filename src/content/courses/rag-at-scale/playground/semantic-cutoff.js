// Pairs of questions with made-up similarities. Which ones share an answer?
export const PAIRS = [
  [0.99, 'When does the gate open?', 'When does the gate open today?', true],
  [0.98, 'Can I park at Fernhill on Sunday?', 'Can I not park at Fernhill on Sunday?', false],
  [0.975, 'Notice period for Fernhill?', 'Notice period for Oakridge?', false],
  [0.97, 'How do I reset the scanner?', 'How can I reset the scanner?', true],
  [0.95, 'What does E-4417 mean?', 'What does E-4471 mean?', false],
  [0.92, 'Who approves overtime?', 'Whose approval do I need for overtime?', true],
  [0.86, 'When does the gate open?', 'Fernhill gate opening time?', true],
  [0.78, 'How do we end the lease?', 'Can we get out of the building early?', true],
];
export const tally = (cut) => PAIRS.reduce((t, [s, , , same]) => {
  if (s >= cut) same ? t.good++ : t.bad++; else if (same) t.lost++;
  return t;
}, { good: 0, bad: 0, lost: 0 });
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Reuse the answer above: <output></output>
        <input type="range" min="75" max="100" value="97" style="width:100%"></label>
      <p aria-live="polite" style="margin:0;font-weight:600"></p>
      <div data-r style="display:grid;gap:8px"></div>
    </div>`;
  const slider = el.querySelector('input');
  function draw() {
    const cut = slider.value / 100;
    const t = tally(cut);
    el.querySelector('output').textContent = cut.toFixed(2);
    el.querySelector('p').textContent = `${t.good} good reuses, ${t.bad} wrong answers served, ${t.lost} chances missed.`;
    el.querySelector('[data-r]').innerHTML = PAIRS.map(([s, a, b, same]) => {
      const hit = s >= cut;
      const color = hit ? (same ? '--good' : '--bad') : '--border';
      return `<div style="border-left:5px solid var(${color});padding:4px 10px;opacity:${hit ? 1 : 0.6}">
        ${a}<br>${b}<br><span style="color:var(--muted)">${s.toFixed(3)}, ${same ? 'same answer' : 'different answers'}, ${hit ? 'reused' : 'not reused'}</span></div>`;
    }).join('');
  }
  slider.addEventListener('input', draw);
  draw();
}
