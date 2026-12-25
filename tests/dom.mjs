// Opens a built page in jsdom and runs its own scripts, so tests press the real buttons.
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

export async function open(path, stored) {
  const html = readFileSync(join(dist, path, 'index.html'), 'utf8');
  const { window } = new JSDOM(html, { url: `https://jadia.dev/learn/${path}`, pretendToBeVisual: true });
  if (stored) window.localStorage.setItem('learn:v1', JSON.stringify(stored));
  window.matchMedia ??= () => ({ matches: false });
  window.Element.prototype.scrollIntoView = () => {};
  const keep = ['document', 'localStorage', 'location', 'getSelection', 'innerHeight', 'requestAnimationFrame', 'MutationObserver', 'Event', 'File'];
  globalThis.window = window;
  for (const k of keep) Object.defineProperty(globalThis, k, { value: typeof window[k] === 'function' && k !== 'Event' && k !== 'File' ? window[k].bind(window) : window[k], configurable: true, writable: true });
  Object.defineProperty(globalThis, 'navigator', { value: window.navigator, configurable: true });
  for (const k of ['addEventListener', 'removeEventListener', 'dispatchEvent']) globalThis[k] = window[k].bind(window);
  globalThis.fetch = async (url) => ({ ok: true, json: async () => JSON.parse(readFileSync(join(dist, String(url).replace(/^\/learn\//, '')), 'utf8')) });
  const errors = [];
  console.error = (...a) => errors.push(a);
  for (const s of window.document.querySelectorAll('script[type="module"][src]')) {
    await import(pathToFileURL(join(dist, s.getAttribute('src').replace('/learn/', ''))));
  }
  await new Promise((r) => setTimeout(r, 60));
  return { window, document: window.document, errors, stored: () => JSON.parse(window.localStorage.getItem('learn:v1')) };
}

/** The first lesson of the site that has a quiz and at least two cards. Tests don't depend on a course. */
export function anyLesson() {
  const { lessons } = JSON.parse(readFileSync(join(dist, 'cards.json'), 'utf8'));
  for (const l of lessons) {
    const doc = new JSDOM(readFileSync(join(dist, l.k, 'index.html'), 'utf8')).window.document;
    const cards = JSON.parse(doc.getElementById('lesson-cards')?.textContent ?? '[]');
    if (doc.querySelector('[data-quiz]') && cards.length >= 2) return { ...l, path: `${l.k}/`, cards };
  }
  throw new Error('no lesson with a quiz and two cards');
}
