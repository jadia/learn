// One index card at a time: the prompt sits above the red line, and the answer
// is written on the ruled lines below it once you ask for it.
import { load, rateCard } from '../lib/store.js';
import { day, preview, GRADES } from '../lib/srs.js';

const LABEL = { again: 'Forgot', hard: 'Hard', good: 'Good', easy: 'Easy' };

/**
 * @param {HTMLElement} el
 * @param {{k:string,f:string,b:string,from?:string,u?:string}[]} cards
 * @param {{ onDone?: (counts: Record<string, number>, el: HTMLElement) => void, keys?: 'page'|'deck' }} options
 */
export function mountDeck(el, cards, { onDone, keys = 'deck' } = {}) {
  const queue = [...cards];
  const total = cards.length;
  const settled = new Set();
  const counts = { again: 0, hard: 0, good: 0, easy: 0 };
  let open = false;

  el.innerHTML = `
    <div class="deck-top"><p class="meta" data-count aria-live="polite"></p><p class="meta" data-from></p></div>
    <div class="index-card" tabindex="-1">
      <div class="ic-front" data-front></div>
      <div class="ic-back" data-back aria-live="polite"></div>
    </div>
    <div class="deck-actions" data-actions></div>
    <p class="keys meta">Keyboard: <kbd>Space</kbd> shows the answer, <kbd>1</kbd> to <kbd>4</kbd> rate it</p>`;
  const $ = (name) => el.querySelector(`[data-${name}]`);
  const card = el.querySelector('.index-card');

  function show(focus) {
    open = false;
    const c = queue[0];
    $('count').textContent = `${settled.size} of ${total} done`;
    $('from').innerHTML = '';
    if (c.from) $('from').append(Object.assign(document.createElement('a'), { href: c.u, textContent: c.from }));
    $('front').innerHTML = c.f;
    $('back').innerHTML = '<span class="ic-wait">Say your answer first</span>';
    card.classList.remove('open');
    $('actions').innerHTML = '<button type="button" class="btn" data-show>Show answer</button>';
    $('show').addEventListener('click', reveal);
    if (focus) $('show').focus({ preventScroll: true });
  }

  function reveal() {
    if (open) return;
    open = true;
    const c = queue[0];
    const today = day();
    const state = load().cards[c.k];
    $('back').innerHTML = `<span>${c.b}</span>`;
    card.classList.add('open');
    $('actions').innerHTML = `<div class="grades" role="group" aria-label="How did it go?">${GRADES.map((g, i) =>
      `<button type="button" class="grade ${g}" data-grade="${g}"><b>${LABEL[g]}</b><small>${preview(state, g, today)}</small><kbd aria-hidden="true">${i + 1}</kbd></button>`).join('')}</div>`;
    for (const b of el.querySelectorAll('.grade')) b.addEventListener('click', () => grade(b.dataset.grade));
    el.querySelector('.grade.good').focus({ preventScroll: true });
  }

  function grade(g) {
    const c = queue.shift();
    rateCard(c.k, g);
    if (g === 'again') queue.splice(Math.min(3, queue.length), 0, c); // soon, but not straight away
    else { settled.add(c.k); counts[g] += 1; }
    if (g === 'again') counts.again += 1;
    dispatchEvent(new Event('learn:changed'));
    if (queue.length) show(true);
    else {
      removeEventListener('keydown', onKey);
      el.innerHTML = '';
      onDone?.(counts, el);
    }
  }

  function onKey(e) {
    if (!card.isConnected) return removeEventListener('keydown', onKey);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (keys === 'deck' && !el.contains(document.activeElement)) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    const onControl = document.activeElement?.closest('button, a');
    if (!open && e.key === ' ' && !(onControl && !el.contains(onControl))) { e.preventDefault(); reveal(); }
    else if (open && /^[1-4]$/.test(e.key)) { e.preventDefault(); grade(GRADES[e.key - 1]); }
  }
  addEventListener('keydown', onKey);
  show(false);
}
