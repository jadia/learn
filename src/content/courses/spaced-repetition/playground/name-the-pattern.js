// Name the pattern from the words of a problem, one type at a time or mixed.
export default function mount(el) {
  const KINDS = ['Binary search', 'Sliding window', 'Breadth first', 'Heap', 'Dynamic programming'];
  const ITEMS = [
    [0, 'A log is sorted by time. Find the first entry after noon.', 'Sorted, and you want a boundary.'],
    [0, 'Packages must ship in order within 5 days. What is the smallest ship that can do it?', 'If a size works, every bigger size works too. That is a boundary to search for.'],
    [0, 'Find the square root of a big number, rounded down.', 'Too small, too small, too big: the answer sits on a boundary.'],
    [1, 'Find the longest run of requests that come from at most two users.', 'A run of neighbours, and a rule about what is inside it.'],
    [1, 'Which 60 seconds of the log had the most errors?', 'A stretch of fixed length that slides along.'],
    [1, 'Find the shortest part of a text that has all three tags.', 'Neighbours again. Grow until it fits, then shrink.'],
    [2, 'What is the fewest number of introductions between you and a stranger?', 'Fewest steps, and every step costs the same.'],
    [2, 'A patch spreads to neighbouring servers every minute. When do all have it?', 'It spreads in rings, one level a minute.'],
    [2, 'Find the shortest way out of a maze.', 'Fewest moves on a grid with equal steps.'],
    [3, 'Orders stream in. Keep the ten largest at any moment.', 'You keep asking for the smallest of the ten you hold.'],
    [3, 'Merge 50 sorted files into one.', 'At each step you need the smallest of 50 front items.'],
    [3, 'Always run the job with the highest priority next, while new jobs arrive.', 'The best item, again and again, from a changing set.'],
    [4, 'You can climb 1 or 2 stairs at a time. How many ways are there up 30 stairs?', 'The count for 30 comes from the counts for 29 and 28.'],
    [4, 'What is the fewest coins that make 63 when the coins are 1, 9 and 25?', 'Taking the biggest coin first can fail, so build up from smaller sums.'],
    [4, 'How many edits turn one word into another?', 'The answer for two words comes from their shorter beginnings.'],
  ];
  const shuffle = (list) => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  let mixed = true, queue, at, right, answered;

  el.innerHTML = `
    <div role="group" aria-label="Order" style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem">
      <button type="button" data-mode="mixed" style="min-height:44px;padding:.3rem">Mixed</button>
      <button type="button" data-mode="block" style="min-height:44px;padding:.3rem">One type</button></div>
    <p data-count style="margin:.8rem 0 .2rem;color:var(--muted)"></p>
    <p data-q aria-live="polite" style="margin:0 0 .8rem;font-size:1.08rem;font-weight:600;min-height:4.6em"></p>
    <div data-opts role="group" aria-label="Which pattern?" style="display:grid;gap:.45rem"></div>
    <div data-why aria-live="polite" style="margin-top:.8rem"></div>`;
  const $ = (n) => el.querySelector(`[data-${n}]`);

  function start() {
    if (mixed) {
      do queue = shuffle(ITEMS); while (queue.some((q, i) => i && q[0] === queue[i - 1][0]));
      queue = queue.slice(0, 8);
    } else {
      const kind = Math.floor(Math.random() * KINDS.length);
      queue = shuffle(ITEMS.filter((q) => q[0] === kind));
    }
    at = 0; right = 0;
    for (const b of el.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', (b.dataset.mode === 'mixed') === mixed);
    ask();
  }
  function button(text, act) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
    b.style.cssText = 'min-height:44px;text-align:left';
    b.addEventListener('click', act);
    return b;
  }
  function ask() {
    answered = false;
    $('why').replaceChildren();
    if (at === queue.length) {
      $('count').textContent = 'Done';
      $('q').textContent = mixed ? `${right} of ${queue.length} right. Each one made you choose.`
        : `${right} of ${queue.length} right. After the first, did you still read the question?`;
      return $('opts').replaceChildren(button('Go again', start));
    }
    $('count').textContent = `${at + 1} of ${queue.length}`;
    $('q').textContent = queue[at][1];
    $('opts').replaceChildren(...KINDS.map((name, i) => button(name, (e) => pick(i, e.currentTarget))));
  }
  function pick(i, b) {
    if (answered) return;
    answered = true;
    const [kind, , clue] = queue[at];
    const ok = i === kind;
    right += ok;
    b.style.borderColor = b.style.color = ok ? 'var(--good)' : 'var(--bad)';
    if (!ok) { const r = $('opts').children[kind]; r.style.borderColor = r.style.color = 'var(--good)'; }
    const p = document.createElement('p');
    p.style.margin = '0 0 .7rem';
    p.innerHTML = `<strong style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? 'Yes.' : `It’s ${KINDS[kind].toLowerCase()}.`}</strong> ${clue}`;
    $('why').replaceChildren(p, button(at + 1 === queue.length ? 'See how it went' : 'Next', () => { at++; ask(); }));
  }
  for (const b of el.querySelectorAll('[data-mode]')) b.addEventListener('click', () => { mixed = b.dataset.mode === 'mixed'; start(); });
  start();
}
