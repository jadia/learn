// Say the whole design aloud in ten minutes, one step at a time.
export const STEPS = [
  [60, 'Ask', 'Documents, change rate, access, traffic, cost of a wrong answer'],
  [90, 'Size', '60 million chunks, 250 GB on SSD, about 16 GB in memory, 12 questions a second, 58 at peak'],
  [90, 'Ingest path', 'Events, clean, hash, chunk by headings, embed, index with version and access'],
  [150, 'Question path', 'Identify, cache, rewrite, hybrid search, rerank, evidence check, generate, verify'],
  [90, 'Two deep dives', 'Pick two: index choice, access filter, cut-off, updates'],
  [60, 'Failure', 'Reranker down, provider down, stuck ingestion, bad release'],
  [60, 'Quality and rollout', 'Golden set, first department, measure each addition, weak spots'],
];
export function stepAt(seconds) {
  let t = 0;
  for (let i = 0; i < STEPS.length; i++) {
    t += STEPS[i][0];
    if (seconds < t) return { i, left: t - seconds };
  }
  return { i: STEPS.length, left: 0 };
}
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-go>Start</button><button type="button" data-reset>Reset</button>
        <label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px"> Hide the hints</label></div>
      <p data-s style="margin:0;font-weight:600"></p>
      <ol style="margin:0;padding:0;list-style:none;display:grid;gap:8px"></ol>
    </div>`;
  const go = el.querySelector('[data-go]');
  const hide = el.querySelector('input');
  let spent = 0;
  let since = 0;
  let timer = null;
  const now = () => spent + (timer ? (Date.now() - since) / 1000 : 0);
  function draw() {
    const { i, left } = stepAt(now());
    el.querySelector('[data-s]').textContent = i === STEPS.length ? 'Time. What did you leave out?' : `${STEPS[i][1]}: ${clock(Math.ceil(left))} left`;
    el.querySelector('ol').innerHTML = STEPS.map(([sec, name, hint], n) => `
      <li style="border-left:5px solid var(${n === i ? '--accent' : n < i ? '--good' : '--border'});padding:4px 10px">
        <strong>${name}</strong> <span style="color:var(--muted)">${clock(sec)}</span>${hide.checked ? '' : `<br>${hint}`}</li>`).join('');
    if (i === STEPS.length) stop();
  }
  function stop() {
    if (!timer) return;
    spent = now();
    clearInterval(timer);
    timer = null;
    go.textContent = 'Continue';
  }
  go.addEventListener('click', () => {
    if (timer) { stop(); return; }
    if (stepAt(spent).i === STEPS.length) spent = 0;
    since = Date.now();
    timer = setInterval(() => { if (el.isConnected) draw(); else stop(); }, 500);
    go.textContent = 'Pause';
    draw();
  });
  el.querySelector('[data-reset]').addEventListener('click', () => { stop(); spent = 0; go.textContent = 'Start'; draw(); });
  hide.addEventListener('input', draw);
  draw();
}
