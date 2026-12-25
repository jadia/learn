// Follows every internal link, image and script of the built site, #anchors included.
// Run after npm run build: npm run check:links
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const BASE = '/learn';
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const pages = walk(dist).filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((p) => [p, readFileSync(p, 'utf8')]));
const broken = [];
let links = 0;

for (const [page, text] of html) {
  const path = `${BASE}/${relative(dist, page).replace(/index\.html$/, '')}`;
  const visible = text.replace(/<pre[\s\S]*?<\/pre>/g, '');
  for (const [, raw] of visible.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(raw.replace(/&amp;/g, '&').replace(/&#38;/g, '&'), `https://jadia.dev${path}`);
    if (url.origin !== 'https://jadia.dev') continue;
    links++;
    if (!url.pathname.startsWith(`${BASE}/`)) { broken.push(`${path} -> ${raw} (leaves ${BASE}/)`); continue; }
    let target = join(dist, decodeURIComponent(url.pathname.slice(BASE.length)));
    if (url.pathname.endsWith('/')) target = join(target, 'index.html');
    if (!existsSync(target) || statSync(target).isDirectory()) { broken.push(`${path} -> ${raw}`); continue; }
    if (url.hash && target.endsWith('.html')) {
      const id = decodeURIComponent(url.hash.slice(1));
      if (!html.get(target)?.includes(`id="${id}"`)) broken.push(`${path} -> ${raw} (no such heading)`);
    }
  }
}
for (const b of broken) console.error(`BROKEN   ${b}`);
console.log(`Followed ${links} internal links on ${pages.length} pages: ${broken.length} broken.`);
process.exit(broken.length ? 1 : 0);
