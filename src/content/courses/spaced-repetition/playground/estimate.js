// Back-of-the-envelope drills with new numbers each time. Same questions as 12-estimate-drill.py.
export default function mount(el) {
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const short = (n) => {
    for (const [size, name] of [[1e9, ' billion'], [1e6, ' million'], [1e3, ' thousand']]) if (n >= size) return `${Number((n / size).toPrecision(3))}${name}`;
    return String(Number(n.toPrecision(3)));
  };
  const MAKE = [
    () => {
      const users = pick([1, 5, 20, 50]), each = pick([5, 10, 40]);
      return { q: `${users} million users make ${each} requests a day each. How many requests a second on average?`, a: (users * 1e6 * each) / 86400,
        how: `${users} million × ${each} = ${short(users * each * 1e6)} a day. A day has 86,400 seconds, so call it 100,000 and divide.` };
    },
    () => {
      const rows = pick([1, 10, 200]), size = pick([200, 500, 2000]);
      return { q: `${rows} million new rows a day, ${size} bytes each. How many gigabytes after a year?`, a: (rows * 1e6 * size * 365) / 1e9,
        how: `${rows} million × ${size} bytes = ${short((rows * size) / 1000)} GB a day. Times 365, so call it 400.` };
    },
    () => {
      const peak = pick([8, 30, 90]), each = pick([500, 1000, 2000]);
      return { q: `${peak} thousand requests a second at peak. One server can take ${each}, and you keep it half busy. How many servers?`, a: (peak * 1000) / (each / 2),
        how: `Half busy means ${each / 2} each. Then divide ${peak},000 by ${each / 2}.` };
    },
  ];
  el.innerHTML = `
    <p data-q aria-live="polite" style="margin:0 0 .8rem;font-weight:600;font-size:1.08rem;min-height:4.6em"></p>
    <form style="display:grid;gap:.6rem">
      <label style="display:block">Your estimate<input inputmode="decimal" autocomplete="off" style="display:block;width:100%;min-height:44px;font-size:1rem;margin-top:.3rem"></label>
      <button style="min-height:44px">Check</button></form>
    <div data-out aria-live="polite" style="margin-top:.8rem"></div>`;
  const input = el.querySelector('input'), out = el.querySelector('[data-out]'), button = el.querySelector('form button');
  let now, turn = 0, done = false, right = 0, tried = 0;
  function next() {
    now = MAKE[turn++ % MAKE.length]();
    done = false;
    el.querySelector('[data-q]').textContent = now.q;
    input.value = ''; out.innerHTML = ''; button.textContent = 'Check';
  }
  el.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (done) { next(); return input.focus({ preventScroll: true }); }
    const guess = Number(input.value.replace(/[,\s]/g, ''));
    if (!input.value.trim() || !(guess > 0)) { out.innerHTML = '<p style="margin:0">Type a plain number, like 2500.</p>'; return; }
    const ok = guess >= now.a / 2 && guess <= now.a * 2;
    tried++; right += ok; done = true;
    button.textContent = 'Next question';
    out.innerHTML = `<p style="margin:0"><strong style="color:var(--${ok ? 'good' : 'bad'})">${ok ? 'Close enough.' : 'Off by more than double.'}</strong> It’s about ${short(now.a)}.</p>
      <p style="margin:.4rem 0 0">${now.how}</p><p style="margin:.4rem 0 0;color:var(--muted)">${right} of ${tried} close enough</p>`;
  });
  next();
}
