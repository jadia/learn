// Slide the weight between keyword and vector search and watch the order change.
const QUESTIONS = [
  {
    text: 'How much notice do we give to leave Fernhill?',
    rows: [
      // name, vector score 0..1, keyword score 0..1, is it the right chunk?
      ['Fernhill lease, clause 7.3', 0.95, 1.0, true],
      ['Handbook: resigning', 1.0, 0.0, false],
      ['Oakridge lease, clause 7.3', 0.93, 0.0, false],
      ['Fernhill parking', 0.0, 0.53, false],
    ],
  },
  {
    text: 'What does E-4417 mean?',
    rows: [
      ['Manual: error E-4417', 0.35, 1.0, true],
      ['Manual: warning lights', 1.0, 0.1, false],
      ['Manual: starting up', 0.85, 0.0, false],
      ['Cold room alarms', 0.6, 0.0, false],
    ],
  },
  {
    text: 'Can I bring my dog to work?',
    rows: [
      ['Handbook: animals on site', 1.0, 0.0, true],
      ['Handbook: bring your badge to work', 0.3, 1.0, false],
      ['Handbook: travel to work', 0.45, 0.7, false],
      ['Site guide: gates', 0.0, 0.2, false],
    ],
  },
];

export const rank = (rows, alpha) =>
  rows.map(([name, v, k, right]) => ({ name, right, score: alpha * v + (1 - alpha) * k }))
    .sort((a, b) => b.score - a.score);

export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Question
        <select style="width:100%">${QUESTIONS.map((q, i) => `<option value="${i}">${q.text}</option>`).join('')}</select></label>
      <label>Vector weight: <output></output>
        <input type="range" min="0" max="100" value="50" style="width:100%"></label>
      <div style="display:flex;justify-content:space-between;color:var(--muted)"><span>keywords only</span><span>vectors only</span></div>
      <ol style="list-style:none;margin:0;padding:0;display:grid;gap:8px"></ol>
      <p aria-live="polite" style="margin:0;font-weight:600"></p>
    </div>`;
  const select = el.querySelector('select');
  const slider = el.querySelector('input');
  function draw() {
    const alpha = slider.value / 100;
    const question = QUESTIONS[+select.value];
    el.querySelector('output').textContent = alpha.toFixed(2);
    const ranked = rank(question.rows, alpha);
    el.querySelector('ol').innerHTML = ranked.map((r, i) => `
      <li><div style="display:flex;justify-content:space-between;gap:8px">
        <span>${i + 1}. ${r.name}${r.right ? ' (the answer)' : ''}</span><span>${r.score.toFixed(2)}</span></div>
        <div style="height:10px;border-radius:5px;background:var(--border)">
          <div style="height:10px;border-radius:5px;width:${(r.score * 100).toFixed(0)}%;background:var(${r.right ? '--good' : '--muted'})"></div>
        </div></li>`).join('');
    const wins = QUESTIONS.filter((q) => rank(q.rows, alpha)[0].right).length;
    el.querySelector('p').textContent = `At this weight, ${wins} of ${QUESTIONS.length} questions get the right chunk first.`;
  }
  select.addEventListener('input', draw);
  slider.addEventListener('input', draw);
  draw();
}
