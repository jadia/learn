// What fits into a study week once things take as long as they really take. Same rules as 14-week-plan.py.
export default function mount(el) {
  const LESSON = 10, PROBLEM = 30;
  el.innerHTML = `
    <label style="display:block">Minutes on a study day: <output data-o="min"></output>
      <input type="range" min="15" max="180" step="15" value="60" data-in="min" style="min-height:44px"></label>
    <label style="display:block">Study days a week: <output data-o="days"></output>
      <input type="range" min="2" max="7" value="5" data-in="days" style="min-height:44px"></label>
    <label style="display:block">Things take longer than you guess by: <output data-o="stretch"></output>
      <input type="range" min="1" max="3" step="0.5" value="2" data-in="stretch" style="min-height:44px"></label>
    <div data-week style="display:grid;gap:.35rem;margin:.9rem 0"></div>
    <p style="margin:0;display:flex;flex-wrap:wrap;gap:.2rem 1rem;color:var(--muted)">${[['accent', 'reviews'], ['good', 'lesson'], ['warn', 'problem']].map(([c, t]) =>
      `<span><span style="display:inline-block;width:.8rem;height:.8rem;border-radius:3px;background:var(--${c})"></span> ${t}</span>`).join('')}</p>
    <p data-say aria-live="polite" style="margin:.7rem 0 0"></p>`;
  const get = (k) => Number(el.querySelector(`[data-in="${k}"]`).value);
  function draw() {
    const minutes = get('min'), days = get('days'), stretch = get('stretch');
    el.querySelector('[data-o="min"]').textContent = minutes;
    el.querySelector('[data-o="days"]').textContent = days;
    el.querySelector('[data-o="stretch"]').textContent = `${stretch}×`;
    const reviews = Math.min(minutes, Math.max(10, Math.round(minutes * 0.2)));
    const blocks = [];
    for (let kind = 0, left = (minutes - reviews) * days; ; kind++) { // lesson, problem, lesson, ...
      const cost = (kind % 2 ? PROBLEM : LESSON) * stretch;
      if (cost > left) break;
      left -= cost;
      blocks.push({ kind: kind % 2 ? 'warn' : 'good', left: cost });
    }
    const lessons = blocks.filter((b) => b.kind === 'good').length, problems = blocks.length - lessons;
    let html = '';
    for (let d = 1, i = 0; d <= days; d++) {
      let room = minutes - reviews;
      let bar = `<i style="width:${(100 * reviews) / minutes}%;background:var(--accent)"></i>`;
      while (room > 0.01 && i < blocks.length) { // a long block can run on into the next day
        const part = Math.min(room, blocks[i].left);
        bar += `<i style="width:${(100 * part) / minutes}%;background:var(--${blocks[i].kind})"></i>`;
        room -= part; blocks[i].left -= part;
        if (blocks[i].left < 0.01) i++;
      }
      html += `<div style="display:grid;grid-template-columns:3.2rem 1fr;gap:.5rem;align-items:center"><span>Day ${d}</span><span style="display:flex;gap:2px;height:22px;border-radius:5px;overflow:hidden;background:var(--border)">${bar}</span></div>`;
    }
    el.querySelector('[data-week]').innerHTML = html;
    const count = (n, word) => `<strong>${n} ${word}${n === 1 ? '' : 's'}</strong>`;
    el.querySelector('[data-say]').innerHTML = `That fits ${count(lessons, 'lesson')} and ${count(problems, 'coding problem')}, with ${reviews} minutes of review each day.`;
  }
  for (const input of el.querySelectorAll('input')) input.addEventListener('input', draw);
  draw();
}
