// Walk a small neighbour graph one step at a time, as HNSW does on its bottom layer.
export const NODES = {
  A: [30, 40], B: [80, 95], C: [135, 70], D: [165, 118], E: [70, 165], F: [115, 215],
  G: [175, 200], H: [225, 215], I: [240, 60], J: [255, 150],
};
export const LINKS = { A: 'BC', B: 'ACE', C: 'ABDI', D: 'C', E: 'BF', F: 'EG', G: 'FH', H: 'GJ', I: 'CJ', J: 'IH' };
export const GOAL = [195, 172];
export const dist = (n) => Math.round(Math.hypot(NODES[n][0] - GOAL[0], NODES[n][1] - GOAL[1]));

// Every frame shows the two lists after one step.
export function walk(ef, start = 'A') {
  const near = (a, b) => dist(a) - dist(b);
  let todo = [start];
  let best = [start];
  const seen = new Set([start]);
  const frames = [{ at: null, todo: [...todo], best: [...best], seen: [...seen], say: `Start at ${start}. It is ${dist(start)} away from the question.` }];
  while (todo.length) {
    const at = todo.shift();
    const worst = best[best.length - 1];
    if (best.length >= ef && dist(at) > dist(worst)) {
      frames.push({ at, todo: [at, ...todo], best: [...best], seen: [...seen], done: true, say: `${at} is ${dist(at)} away, farther than everything in the best list. Stop. The answer is ${best[0]}.` });
      return frames;
    }
    const fresh = [...LINKS[at]].filter((n) => !seen.has(n));
    for (const n of fresh) {
      seen.add(n);
      if (best.length < ef || dist(n) < dist(best[best.length - 1])) {
        todo.push(n);
        best.push(n);
        best.sort(near);
        best = best.slice(0, ef);
      }
    }
    todo.sort(near);
    frames.push({ at, todo: [...todo], best: [...best], seen: [...seen], say: fresh.length ? `Visit ${at}. New neighbours: ${fresh.map((n) => `${n} (${dist(n)})`).join(', ')}.` : `Visit ${at}. All its neighbours were seen before.` });
  }
  const last = frames[frames.length - 1];
  frames.push({ ...last, at: null, done: true, say: `Nothing left to visit. The answer is ${best[0]}.` });
  return frames;
}

export default function mount(el) {
  const best = Object.keys(NODES).sort((a, b) => dist(a) - dist(b))[0];
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Keep the best (<code>ef</code>)
        <select><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
      <svg viewBox="0 0 285 245" role="img" aria-label="Ten linked points and a question mark" style="width:100%;max-width:360px"></svg>
      <p data-say style="margin:0;min-height:3.2em" aria-live="polite"></p>
      <div data-lists></div>
      <div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-next>Next step</button><button type="button" data-reset>Start again</button></div>
    </div>`;
  const pick = el.querySelector('select');
  let frames = walk(1);
  let i = 0;
  function draw() {
    const f = frames[i];
    const lines = Object.entries(LINKS).flatMap(([a, to]) => [...to].filter((b) => a < b).map((b) =>
      `<line x1="${NODES[a][0]}" y1="${NODES[a][1]}" x2="${NODES[b][0]}" y2="${NODES[b][1]}" stroke="var(--border)" stroke-width="2" />`));
    const dots = Object.entries(NODES).map(([n, [x, y]]) => {
      const kept = f.best.includes(n);
      const fill = kept ? '--accent-soft' : f.seen.includes(n) ? '--surface' : '--bg';
      return `<circle cx="${x}" cy="${y}" r="14" fill="var(${fill})" stroke="var(${n === f.at ? '--warn' : kept ? '--accent' : f.seen.includes(n) ? '--muted' : '--border'})" stroke-width="${n === f.at ? 4 : 2}" />
        <text x="${x}" y="${y + 5}" font-size="14" text-anchor="middle" fill="var(--text)">${n}</text>`;
    });
    el.querySelector('svg').innerHTML = `${lines.join('')}${dots.join('')}
      <text x="${GOAL[0]}" y="${GOAL[1] + 7}" font-size="22" font-weight="700" text-anchor="middle" fill="var(--good)">?</text>`;
    const verdict = !f.done ? '' : f.best[0] === best ? ` That is the true nearest. It looked at ${f.seen.length} of 10 points.` : ` But the true nearest is ${best}. The walk got stuck.`;
    el.querySelector('[data-say]').textContent = f.say + verdict;
    const list = (a) => a.length ? a.map((n) => `${n} (${dist(n)})`).join(', ') : 'empty';
    el.querySelector('[data-lists]').innerHTML = `<div>To visit: <strong>${list(f.todo)}</strong></div><div>Best so far: <strong>${list(f.best)}</strong></div>`;
    el.querySelector('[data-next]').disabled = i === frames.length - 1;
  }
  el.querySelector('[data-next]').addEventListener('click', () => { if (i < frames.length - 1) i++; draw(); });
  const reset = () => { frames = walk(Number(pick.value)); i = 0; draw(); };
  el.querySelector('[data-reset]').addEventListener('click', reset);
  pick.addEventListener('input', reset);
  draw();
}
