// After a coding problem: how far did you get, and what happens next?
export default function mount(el) {
  const RESULTS = [
    ['I read the solution', 'Forgot', 1, 'Tomorrow, write it from an empty file. If you only read it again, you practise reading.', 'the first idea you were missing'],
    ['I needed a hint', 'Hard', 1, 'Tomorrow, solve it again and stop before the point where you took the hint.', 'the hint, turned into a question'],
    ['I solved it', 'Good', 2, 'Solve it again in two days, then after five, then thirteen.', 'the words in the problem that gave the pattern away'],
    ['Solved, fast and clean', 'Easy', 5, 'Leave it for five days. Spend tomorrow on something harder.', 'nothing, unless a detail surprised you'],
  ];
  el.innerHTML = `
    <p style="margin:0 0 .6rem">Think of the last coding problem you did. How far did you get?</p>
    <div role="group" aria-label="How far you got" style="display:grid;gap:.45rem"></div>
    <div data-out aria-live="polite" style="margin-top:.9rem"></div>`;
  const group = el.querySelector('[role="group"]');
  RESULTS.forEach(([text, grade, gap, next, card], i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
    b.style.cssText = 'min-height:44px;text-align:left';
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      [...group.children].forEach((o, j) => o.setAttribute('aria-pressed', i === j));
      const day = new Date(); day.setDate(day.getDate() + gap);
      el.querySelector('[data-out]').innerHTML = `
        <p style="margin:0"><strong>Rate it ${grade}.</strong> Next try: ${day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}.</p>
        <p style="margin:.5rem 0 0">${next}</p>
        <p style="margin:.5rem 0 0"><strong>On the card:</strong> ${card}.</p>`;
    });
    group.append(b);
  });
}
