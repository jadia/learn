// Guess the result of Roediger and Karpicke (2006), experiment 2, before seeing it.
export default function mount(el) {
  const REAL = [
    ['Read it about 14 times', 40],
    ['Read it about 3 times, then recalled it 3 times', 61],
  ];
  el.innerHTML = `
    <p style="margin:0 0 .8rem">Two groups learned a short text. A week later, how much could each group recall? Set your guesses first.</p>
    ${REAL.map(([name], i) => `<label style="display:block;margin-top:.6rem">${name}: <output data-g="${i}">50%</output>
      <input type="range" min="0" max="100" step="1" value="50" data-i="${i}" style="min-height:44px"></label>`).join('')}
    <button type="button" data-show style="min-height:44px;margin-top:.6rem">Show what happened</button>
    <div data-out aria-live="polite" style="margin-top:1rem"></div>`;
  const guess = [50, 50];
  for (const input of el.querySelectorAll('input')) input.addEventListener('input', () => {
    guess[input.dataset.i] = Number(input.value);
    el.querySelector(`[data-g="${input.dataset.i}"]`).textContent = `${input.value}%`;
  });
  const bar = (value, colour, text) => `<div style="display:grid;grid-template-columns:4.2rem 1fr 3rem;gap:.5rem;align-items:center;margin-top:.3rem">
    <span style="color:var(--muted)">${text}</span><span style="display:block;height:14px;border-radius:4px;background:var(--border)"><span style="display:block;height:100%;width:${value}%;border-radius:4px;background:${colour}"></span></span><strong>${value}%</strong></div>`;
  el.querySelector('[data-show]').addEventListener('click', () => {
    const better = guess[1] > guess[0] ? 'You picked the right winner.'
      : guess[1] === guess[0] ? 'You had them level.' : 'You picked the readers. So did the students themselves.';
    el.querySelector('[data-out]').innerHTML = REAL.map(([name, value], i) =>
      `<p style="margin:.8rem 0 0;font-weight:600">${name}</p>${bar(guess[i], 'var(--muted)', 'Guess')}${bar(value, 'var(--good)', 'Real')}`).join('')
      + `<p style="margin:1rem 0 0">${better} After five minutes the readers were ahead, 83% to 71%. A week turned it round.</p>`;
  });
}
