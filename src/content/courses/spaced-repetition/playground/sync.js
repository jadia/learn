// One card, two devices without a connection. Compare two ways to join what happened.
export default function mount(el) {
  const NAMES = { forgot: 'Forgot', good: 'Good' };
  let log, clock;
  const next = (c, g) => (g === 'forgot' ? { gap: 0, streak: 0, lapses: c.lapses + (c.streak > 0 ? 1 : 0) }
    : { gap: c.streak ? Math.max(c.gap + 2, Math.round(c.gap * 2.5)) : 2, streak: c.streak + 1, lapses: c.lapses });
  const START = { gap: 5, streak: 2, lapses: 0 };
  const play = (events) => events.reduce((c, e) => next(c, e.g), START);
  const text = (c) => `${c.gap ? `back in ${c.gap} days` : 'back today'}, lapses ${c.lapses}`;

  el.innerHTML = `
    <p style="margin:0">A card has a gap of 5 days. Both devices are offline. Rate it on each, in any order.</p>
    ${['phone', 'laptop'].map((d) => `<div style="border:1px solid var(--border);border-radius:8px;padding:.7rem;margin-top:.7rem">
      <p style="margin:0 0 .5rem"><strong>${d === 'phone' ? 'Phone' : 'Laptop'}</strong>: <span data-${d}></span></p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem">${Object.entries(NAMES).map(([g, n]) => `<button type="button" data-d="${d}" data-g="${g}" style="min-height:44px">${n}</button>`).join('')}</div></div>`).join('')}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-top:.7rem">
      <button type="button" data-sync style="min-height:44px">Sync</button><button type="button" data-reset style="min-height:44px">Start again</button></div>
    <div data-out aria-live="polite" style="margin-top:.8rem"></div>`;
  const out = el.querySelector('[data-out]');
  const paint = () => ['phone', 'laptop'].forEach((d) => {
    const mine = log.filter((e) => e.d === d);
    el.querySelector(`[data-${d}]`).textContent = mine.length ? `${mine.map((e) => NAMES[e.g]).join(', then ')}, so ${text(play(mine))}` : 'not rated yet';
  });
  const reset = () => { log = []; clock = 0; out.innerHTML = ''; paint(); };
  for (const b of el.querySelectorAll('[data-g]')) b.addEventListener('click', () => { log.push({ d: b.dataset.d, g: b.dataset.g, t: ++clock }); out.innerHTML = ''; paint(); });
  el.querySelector('[data-reset]').addEventListener('click', reset);
  el.querySelector('[data-sync]').addEventListener('click', () => {
    if (!log.length) { out.innerHTML = '<p style="margin:0">Rate the card on a device first.</p>'; return; }
    const last = log.at(-1).d;
    const wins = play(log.filter((e) => e.d === last)), all = play(log);
    const lost = log.filter((e) => e.d !== last).length;
    out.innerHTML = `<p style="margin:0"><strong>The later state wins:</strong> ${text(wins)}. ${lost ? `${lost} ${lost === 1 ? 'rating' : 'ratings'} from the ${last === 'phone' ? 'laptop' : 'phone'} lost.` : 'Nothing lost.'}</p>
      <p style="margin:.5rem 0 0"><strong>Replay every rating in order:</strong> ${text(all)}. Nothing lost.</p>`;
  });
  reset();
}
