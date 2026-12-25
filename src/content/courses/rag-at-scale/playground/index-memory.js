// Size a vector index: documents, chunks, dimensions and number format in, gigabytes out.
export function sizes({ docs, chunks, dims, bits }) {
  const n = docs * 1e6 * chunks;
  const full = (n * dims * 4) / 1e9;
  const codes = bits === 32 ? full : (n * ((dims * bits) / 8 + 14)) / 1e9; // 14 bytes of corrections
  const links = (n * 128) / 1e9; // HNSW with M=16: 32 links of 4 bytes on the bottom layer
  return { n, full, links, memory: codes + links, disk: bits === 32 ? 0 : full };
}

export default function mount(el) {
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <label>Documents: <output data-o="docs"></output> million
        <input data-i="docs" type="range" min="1" max="100" value="10" style="width:100%"></label>
      <label>Chunks per document: <output data-o="chunks"></output>
        <input data-i="chunks" type="range" min="1" max="30" value="6" style="width:100%"></label>
      <label>Dimensions
        <select data-i="dims"><option>256</option><option>512</option><option selected>1024</option><option>1536</option><option>3072</option></select></label>
      <label>Kept in memory for each number
        <select data-i="bits"><option value="32">4 bytes, no compression</option><option value="8">1 byte</option><option value="4">4 bits</option><option value="1" selected>1 bit</option></select></label>
      <p data-n style="margin:0;font-weight:600"></p>
      <div data-r style="display:grid;gap:8px"></div>
      <p style="margin:0;color:var(--muted)">Data only. Real systems add ids, metadata, spare room and a second copy.</p>
    </div>`;
  const inputs = [...el.querySelectorAll('[data-i]')];
  function draw() {
    const v = Object.fromEntries(inputs.map((i) => [i.dataset.i, +i.value]));
    el.querySelector('[data-o=docs]').textContent = v.docs;
    el.querySelector('[data-o=chunks]').textContent = v.chunks;
    const s = sizes(v);
    const top = s.full + s.links;
    el.querySelector('[data-n]').textContent = `${(s.n / 1e6).toLocaleString('en')} million vectors`;
    el.querySelector('[data-r]').innerHTML = [
      ['In memory: codes and HNSW links', s.memory], ['On SSD: full vectors for re-scoring', s.disk], ['For comparison: everything in memory', s.full + s.links],
    ].map(([name, gb]) => `
      <div><div style="display:flex;justify-content:space-between;gap:8px"><span>${name}</span>
        <span style="white-space:nowrap">${gb && gb < 10 ? gb.toFixed(1) : Math.round(gb).toLocaleString('en')} GB</span></div>
        <div style="height:10px;border-radius:5px;background:var(--border)">
          <div style="height:10px;border-radius:5px;width:${(gb / top) * 100}%;background:var(--accent)"></div>
        </div></div>`).join('');
  }
  inputs.forEach((i) => i.addEventListener('input', draw));
  draw();
}
