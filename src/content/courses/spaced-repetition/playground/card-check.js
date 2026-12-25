// Type a flashcard and get the same remarks as 08-check-your-cards.py gives.
export default function mount(el) {
  const START = [
    ['Explain consistent hashing', 'Servers and keys sit on a ring, a key goes to the next server clockwise, extra points even out the load, and a new server moves about 1/N of the keys'],
    ['Which keys move when a server joins the hash ring?', 'Only those between the new server and the server before it.'],
  ];
  function problems(front, back) {
    const found = [];
    const words = back.trim().split(/\s+/).filter(Boolean).length;
    if (words > 25 || (back.match(/,/g) ?? []).length >= 3) found.push('The answer holds several things. Make one card for each.');
    if (/^(is|are|does|do|can|should|was|has)\b/i.test(front)) found.push('A yes or no can be guessed. Ask why, when or what instead.');
    if (/\b(it|this|they)\b/i.test(front)) found.push('Name the thing. In review you won’t see the lesson around it.');
    if (/^(explain|describe|tell me about)\b/i.test(front)) found.push('Too open to check. Ask one precise question.');
    return found;
  }
  const area = 'display:block;width:100%;margin-top:.3rem;font-size:1rem;line-height:1.5;resize:vertical';
  el.innerHTML = `
    <label style="display:block">Front<textarea rows="2" data-f style="${area}"></textarea></label>
    <label style="display:block;margin-top:.7rem">Back<textarea rows="4" data-b style="${area}"></textarea></label>
    <div data-out aria-live="polite" style="margin-top:.8rem"></div>
    <div style="display:grid;gap:.5rem;margin-top:.8rem">
      <button type="button" data-weak style="min-height:44px">Load a weak card</button>
      <button type="button" data-good style="min-height:44px">Load a better one</button>
    </div>`;
  const front = el.querySelector('[data-f]'), back = el.querySelector('[data-b]');
  function draw() {
    const f = front.value.trim(), b = back.value.trim();
    const found = f && b ? problems(f, b) : null;
    el.querySelector('[data-out]').innerHTML = !found ? '<p style="margin:0;color:var(--muted)">Fill in both sides.</p>'
      : found.length ? `<p style="margin:0;font-weight:600;color:var(--warn)">${found.length === 1 ? 'One thing' : `${found.length} things`} to look at</p><ul style="margin:.4rem 0 0;padding-left:1.2rem">${found.map((t) => `<li>${t}</li>`).join('')}</ul>`
        : '<p style="margin:0;font-weight:600;color:var(--good)">Nothing to fix. Could you answer it in five seconds?</p>';
  }
  const load = (n) => { [front.value, back.value] = START[n]; draw(); };
  for (const t of [front, back]) t.addEventListener('input', draw);
  el.querySelector('[data-weak]').addEventListener('click', () => load(0));
  el.querySelector('[data-good]').addEventListener('click', () => load(1));
  load(0);
}
