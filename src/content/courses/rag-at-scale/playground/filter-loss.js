// Search first and filter after: how many results survive?
export const expected = (fetched, share) => fetched * share;
export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>This person may read <output data-o="share"></output>% of the chunks
        <input data-i="share" type="range" min="1" max="100" value="10" style="width:100%"></label>
      <label>Chunks fetched before filtering: <output data-o="n"></output>
        <input data-i="n" type="range" min="10" max="400" step="10" value="40" style="width:100%"></label>
      <div data-g style="display:flex;flex-wrap:wrap;gap:3px" aria-hidden="true"></div>
      <p aria-live="polite" style="margin:0;font-weight:600"></p>
    </div>`;
  const q = (s) => el.querySelector(s);
  function draw() {
    const share = q('[data-i=share]').value / 100;
    const n = +q('[data-i=n]').value;
    q('[data-o=share]').textContent = Math.round(share * 100);
    q('[data-o=n]').textContent = n;
    const left = expected(n, share);
    // spread the allowed ones evenly, so the picture matches the average
    q('[data-g]').innerHTML = Array.from({ length: n }, (_, i) => {
      const ok = Math.floor((i + 1) * share + 1e-9) > Math.floor(i * share + 1e-9);
      return `<span style="width:9px;height:9px;border-radius:2px;background:var(${ok ? '--good' : '--border'})"></span>`;
    }).join('');
    const need = Math.ceil(10 / share);
    q('p').textContent = left >= 10
      ? `About ${Math.round(left)} are left, enough for the 10 you wanted.`
      : `About ${left < 1 ? left.toFixed(1) : Math.round(left)} are left. To keep 10 you would have to fetch about ${need.toLocaleString('en')}.`;
  }
  el.querySelectorAll('input').forEach((i) => i.addEventListener('input', draw));
  draw();
}
