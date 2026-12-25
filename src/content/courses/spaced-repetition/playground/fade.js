// A worked example that you can fade: hide more lines, write them back in your head, tap to check.
export default function mount(el) {
  const LINES = [
    'def first_at_least(nums, target):',
    '    low, high = 0, len(nums)',
    '    while low < high:',
    '        mid = (low + high) // 2',
    '        if nums[mid] < target:',
    '            low = mid + 1',
    '        else:',
    '            high = mid',
    '    return low',
  ];
  const WHY = {
    1: 'high starts one past the end, because the answer may be "after everything".',
    2: 'The search is over when only one place is left.',
    3: 'Look at the middle of what is left.',
    4: 'Too small means the answer is further right.',
    5: 'mid itself is ruled out, so skip it.',
    7: 'mid could be the answer, so keep it.',
    8: 'low and high have met on the first place that is big enough.',
  };
  const ORDER = [5, 7, 3, 4, 1, 2, 8]; // the lines people get wrong go first
  const opened = new Set();
  el.innerHTML = `
    <label style="display:block">Lines hidden: <output></output>
      <input type="range" min="0" max="${ORDER.length}" value="2" style="min-height:44px"></label>
    <p style="margin:.2rem 0 .6rem;color:var(--muted)">Say what belongs in each gap, then tap it to check.</p>
    <div data-code style="display:grid;overflow-x:auto;border:1px solid var(--border);border-radius:8px;background:var(--bg);padding:.4rem 0;font-family:var(--mono);font-size:.76rem"></div>
    <p data-why aria-live="polite" style="margin:.7rem 0 0;min-height:3em"></p>`;
  const input = el.querySelector('input'), code = el.querySelector('[data-code]'), why = el.querySelector('[data-why]');
  function draw() {
    const hidden = new Set(ORDER.slice(0, Number(input.value)));
    el.querySelector('output').textContent = `${hidden.size} of ${ORDER.length}`;
    code.replaceChildren(...LINES.map((text, i) => {
      const indent = text.length - text.trimStart().length;
      if (hidden.has(i) && !opened.has(i)) {
        const b = Object.assign(document.createElement('button'), { type: 'button', textContent: '?' });
        b.setAttribute('aria-label', `Show line ${i + 1}`);
        b.style.cssText = `min-height:44px;margin:2px .6rem 2px calc(.6rem + ${indent}ch);padding:0 1rem;text-align:left;border-style:dashed`;
        b.addEventListener('click', () => { opened.add(i); why.textContent = WHY[i]; draw(); });
        return b;
      }
      const line = document.createElement('div');
      line.textContent = text;
      line.style.cssText = `white-space:pre;padding:.15rem .6rem;${hidden.has(i) ? 'color:var(--good);font-weight:600' : ''}`;
      return line;
    }));
  }
  input.addEventListener('input', () => { opened.clear(); why.textContent = ''; draw(); });
  draw();
}
