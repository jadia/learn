// Rate one card again and again, and watch the numbers the site keeps for it.
// The rules are those of src/lib/srs.js, for a card that is rated on the day it is due.
export default function mount(el) {
  const FIRST = { hard: 1, good: 2, easy: 5 };
  const NAMES = { forgot: 'Forgot', hard: 'Hard', good: 'Good', easy: 'Easy' };
  const COLOUR = { forgot: 'var(--bad)', hard: 'var(--warn)', good: 'var(--good)', easy: 'var(--accent)' };
  const fresh = () => ({ gap: 0, ease: 2.5, streak: 0, lapses: 0 });
  let card = fresh(), day = 0, history = [];

  function rate(c, grade) {
    if (grade === 'forgot') {
      const knew = c.streak > 0;
      return { gap: 0, ease: Math.max(1.3, c.ease - (knew ? 0.2 : 0)), streak: 0, lapses: c.lapses + (knew ? 1 : 0) };
    }
    let gap = FIRST[grade], ease = c.ease;
    if (c.streak > 0) {
      const hard = Math.max(c.gap + 1, Math.round(c.gap * 1.2));
      const good = Math.max(hard + 1, Math.round(c.gap * c.ease));
      const easy = Math.max(good + 1, Math.round(c.gap * c.ease * 1.3));
      gap = { hard, good, easy }[grade];
      if (grade === 'hard') ease = Math.max(1.3, ease - 0.15);
      if (grade === 'easy') ease += 0.15;
    }
    return { gap: Math.min(gap, 365), ease: Math.round(ease * 100) / 100, streak: c.streak + 1, lapses: c.lapses };
  }
  const span = (n) => (n === 0 ? 'this session' : n === 1 ? '1 day' : `${n} days`);

  el.innerHTML = `
    <p style="margin:0" aria-live="polite">It is <strong data-day></strong> and the card is due. How did it go?</p>
    <div data-grades role="group" aria-label="Rate the card" style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin:.7rem 0"></div>
    <div data-state style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem"></div>
    <p style="margin:.9rem 0 .3rem;font-weight:600">What you did</p>
    <ol data-history style="margin:0;padding:0;list-style:none;display:grid;gap:.3rem"></ol>
    <button type="button" data-reset style="min-height:44px;margin-top:.8rem">Start with a new card</button>`;
  const grades = el.querySelector('[data-grades]');
  for (const g of Object.keys(NAMES)) {
    const b = Object.assign(document.createElement('button'), { type: 'button' });
    b.style.cssText = `min-height:56px;padding:.3rem;line-height:1.3;border-color:${COLOUR[g]};color:${COLOUR[g]}`;
    b.dataset.grade = g;
    b.addEventListener('click', () => {
      card = rate(card, g);
      history.unshift({ day, g, gap: card.gap });
      day += card.gap;
      draw();
    });
    grades.append(b);
  }
  el.querySelector('[data-reset]').addEventListener('click', () => { card = fresh(); day = 0; history = []; draw(); });

  function draw() {
    el.querySelector('[data-day]').textContent = `day ${day}`;
    for (const b of grades.children) b.innerHTML = `<b>${NAMES[b.dataset.grade]}</b><br><span style="color:var(--muted);font-size:.9rem;font-weight:400">${span(rate(card, b.dataset.grade).gap)}</span>`;
    const cells = [['Gap', span(card.gap)], ['Ease', card.ease.toFixed(2)], ['Streak', card.streak], ['Lapses', card.lapses]];
    el.querySelector('[data-state]').innerHTML = cells.map(([k, v]) =>
      `<div style="padding:.5rem .7rem;border:1px solid var(--border);border-radius:8px"><span style="color:var(--muted)">${k}</span><br><strong>${k === 'Gap' && !history.length ? 'none yet' : v}</strong></div>`).join('');
    el.querySelector('[data-history]').innerHTML = history.slice(0, 6).map((h) =>
      `<li>Day ${h.day}: <strong style="color:${COLOUR[h.g]}">${NAMES[h.g]}</strong>, back ${h.gap ? `in ${span(h.gap)}` : 'this session'}</li>`).join('') || '<li style="color:var(--muted)">Nothing yet. Press a rating.</li>';
  }
  draw();
}
