// How often two models found the right one of eight similar facts, by length of the text.
// MRCR v2, 8 needles, as collected by codingfleet.com in 2026.
export const LENGTHS = ['4,000 to 8,000', '8,000 to 16,000', '32,000 to 64,000', '64,000 to 128,000', '128,000 to 256,000', '256,000 to 512,000', '512,000 to 1 million'];
export const TOP = [8, 16, 64, 128, 256, 512, 1000]; // upper end, thousands of tokens
export const SCORES = { 'GPT-5.5': [98.1, 93.0, 90.0, 83.1, 87.5, 81.5, 74.0], 'GPT-5.4': [97.3, 91.4, 90.5, 86.0, 79.3, 57.5, 36.6] };
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Text length: <output></output> tokens
        <input type="range" min="0" max="${LENGTHS.length - 1}" value="0" style="width:100%"></label>
      <div data-b style="display:grid;gap:8px" aria-live="polite"></div>
      <p style="margin:0"></p>
    </div>`;
  const slider = el.querySelector('input');
  function draw() {
    const i = Number(slider.value);
    el.querySelector('output').textContent = LENGTHS[i];
    el.querySelector('[data-b]').innerHTML = Object.entries(SCORES).map(([name, s]) => `
      <div><div style="display:flex;justify-content:space-between"><span>${name}</span><strong>${s[i]}% right</strong></div>
        <div style="background:var(--border);border-radius:6px;height:16px"><div style="width:${s[i]}%;height:16px;border-radius:6px;background:var(--accent)"></div></div></div>`).join('');
    const cost = (TOP[i] * 1000 * 2) / 1e6;
    el.querySelector('p').textContent = `Reading that much costs up to $${cost < 0.1 ? cost.toFixed(3) : cost.toFixed(2)} per question at $2 per million tokens.`;
  }
  slider.addEventListener('input', draw);
  draw();
}
