// Loads pages in a phone-sized frame and lists what doesn't work there.
const $ = (id) => document.getElementById(id);
const frame = $('frame');

const open = (url) => new Promise((done) => {
  frame.onload = () => setTimeout(done, 350); // time for fonts, cards and playgrounds
  frame.src = `${url}?fresh=${Date.now()}`; // GitHub Pages lets browsers keep a page for 10 minutes
});

const name = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/)[0]}` : ''} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;

function audit() {
  const { document: doc, getComputedStyle: style } = frame.contentWindow;
  const root = doc.documentElement;
  const width = root.clientWidth;
  const found = [];
  if (root.scrollWidth > width) found.push(`PAGE SCROLLS SIDEWAYS: ${root.scrollWidth}px in ${width}px`);

  const inScroller = (el) => {
    for (let p = el.parentElement; p && p !== doc.body; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(style(p).overflowX)) return true;
    return false;
  };
  for (const el of doc.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > width + 1 || r.left < -1) && !inScroller(el) && !el.closest('.skip, svg')) found.push(`sticks out: ${name(el)}`);
  }
  // Links inside running text are exempt, as in the accessibility guidelines.
  if (width < 600) for (const el of doc.querySelectorAll('button, summary, select, input, a')) {
    const r = el.getBoundingClientRect();
    if (!r.width || el.matches('.skip') || (el.tagName === 'A' && el.closest('.prose p, .prose li, .sources li, .move p'))) continue;
    if (el.matches('[type=checkbox], [type=radio]') && el.closest('label')) continue;
    if (r.height < 40 || r.width < 40) found.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${name(el)}`);
  }
  for (const svg of doc.querySelectorAll('.diagram svg')) {
    const box = svg.viewBox.baseVal;
    const scale = box?.width ? svg.getBoundingClientRect().width / box.width : 1;
    const sizes = [...svg.querySelectorAll('text')].map((t) => parseFloat(style(t).fontSize) * scale);
    const least = Math.min(...sizes);
    if (least < 9.2) found.push(`tiny text ${least.toFixed(1)}px in: ${name(svg.closest('figure').querySelector('figcaption') ?? svg)}`);
    // A label has to stay inside its own box, and every label inside the drawing.
    const boxes = [...svg.querySelectorAll('rect')].map((x) => x.getBoundingClientRect());
    const all = svg.getBoundingClientRect();
    for (const t of svg.querySelectorAll('text')) {
      const r = t.getBoundingClientRect();
      const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
      const own = boxes.filter((b) => b.left <= x && x <= b.right && b.top <= y && y <= b.bottom).sort((a, b) => a.width - b.width)[0] ?? all;
      if (r.left < own.left - 0.5 || r.right > own.right + 0.5) found.push(`label wider than its box: "${t.textContent}"`);
      else if (own !== all && Math.min(r.left - own.left, own.right - r.right) < 2) found.push(`note: tight label: "${t.textContent}"`);
    }
    const wrap = svg.closest('.diagram-scroll');
    if (wrap.scrollWidth > wrap.clientWidth + 4) found.push(`note: diagram ${box.width} wide has to be swiped: ${name(svg.closest('figure').querySelector('figcaption') ?? svg)}`);
  }
  for (const p of doc.querySelectorAll('.playground-body')) if (p.scrollWidth > p.clientWidth + 1) found.push(`playground too wide: ${p.dataset.playground}`);
  return found;
}

$('page').addEventListener('change', async () => { await open($('page').value); $('report').textContent = audit().join('\n') || 'Nothing to fix on this page.'; });
$('width').addEventListener('change', () => { frame.width = $('width').value; if (frame.getAttribute('src')) $('page').dispatchEvent(new Event('change')); });
$('all').addEventListener('click', async () => {
  const lines = [];
  const pages = [...$('page').options].map((o) => o.value);
  for (const [i, url] of pages.entries()) {
    $('report').textContent = `Checking ${i + 1} of ${pages.length}…`;
    await open(url);
    const found = audit();
    if (found.length) lines.push(url, ...found.map((f) => `  ${f}`));
  }
  $('report').textContent = `${lines.join('\n')}\n\nChecked ${pages.length} pages at ${frame.width}px. ${lines.length ? '' : 'Nothing to fix.'}`.trim();
});
