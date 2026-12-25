// Is this advice current or outdated? Tap a guess, then read why.
export const CARDS = [
  ['Split every document into pieces of exactly 512 characters.', false, 'Cut at headings and clauses, with a size limit. Fixed cuts split rules in half.'],
  ['Run keyword search beside vector search.', true, 'Codes and names need exact matching. In a 2026 test on financial reports, joining both beat either one alone.'],
  ['An HNSW index needs all full vectors in memory.', false, 'Keep one bit per number in memory and re-score the best candidates from SSD.'],
  ['Set the temperature to 0, and the model stops making things up.', false, 'It only picks the likeliest word, which can be wrong. Some models no longer accept the setting.'],
  ['Fetch about 50 candidates, then rerank down to 10.', true, 'Still one of the biggest gains you can add to a plain search.'],
  ['Give the model search as a tool, with a limit on steps.', true, 'Common for questions with several parts. Simple questions keep the fixed path.'],
  ['With a million-token window, you no longer need retrieval.', false, 'Models mix up similar facts in very long prompts, and a full window can cost dollars per question.'],
  ['Use HyDE on every question.', false, 'Try the cheap search first. In one 2026 test, HyDE did worse than plain vector search.'],
  ['Filter by access rights inside the search.', true, 'The model must never receive text that the reader may not see. This one never went out of date.'],
  ['Start by buying a dedicated vector database.', false, 'If your data is in Postgres or Elasticsearch, start there. Move when you have measured a reason.'],
];
export default function mount(el) {
  let i = 0;
  let right = 0;
  let answered = false;
  function draw(guess) {
    if (i === CARDS.length) {
      el.innerHTML = `<div style="display:grid;gap:12px"><p style="margin:0;font-weight:600">${right} of ${CARDS.length} right.</p><button type="button" data-again>Go again</button></div>`;
      el.querySelector('[data-again]').addEventListener('click', () => { i = 0; right = 0; answered = false; draw(); });
      return;
    }
    const [text, current, why] = CARDS[i];
    const ok = guess === current;
    el.innerHTML = `
      <div style="display:grid;gap:12px">
        <div style="color:var(--muted)">${i + 1} of ${CARDS.length}</div>
        <p style="margin:0;font-weight:600;min-height:3em">${text}</p>
        ${answered ? `<p style="margin:0;border-left:5px solid var(${ok ? '--good' : '--bad'});padding-left:10px" aria-live="polite"><strong>${ok ? 'Right' : 'Not quite'}, it is ${current ? 'current' : 'outdated'}.</strong> ${why}</p>
        <button type="button" data-next>Next</button>`
    : '<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-g="1">Current</button><button type="button" data-g="0">Outdated</button></div>'}
      </div>`;
    el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
      const g = b.dataset.g === '1';
      answered = true;
      if (g === current) right++;
      draw(g);
    }));
    el.querySelector('[data-next]')?.addEventListener('click', () => { i++; answered = false; draw(); });
  }
  draw();
}
