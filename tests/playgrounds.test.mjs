// Mounts every playground of every course and moves every control in it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { tieLabels } from '../src/lib/labels.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '../src/content/courses');
const { window } = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true });
for (const k of ['window', 'document', 'Event', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle', 'HTMLElement', 'Node']) {
  globalThis[k] = k === 'window' ? window : typeof window[k] === 'function' && !/^[A-Z]/.test(k) ? window[k].bind(window) : window[k];
}
const seen = (el) => el.textContent + [...el.querySelectorAll('*')].map((n) => (n.getAttribute('style') ?? '') + (n.getAttribute('class') ?? '') + (n.getAttribute('aria-pressed') ?? '') + (n.getAttribute('d') ?? '')).join('|');
const bad = (el) => /\bNaN\b|undefined|\bnull\b|Infinity|\[object/.exec(el.textContent)?.[0];

for (const course of readdirSync(root)) {
  const dir = join(root, course, 'playground');
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    test(`${course}/${file}`, async () => {
      const { default: mount } = await import(pathToFileURL(join(dir, file)));
      const el = document.createElement('div');
      document.body.append(el);
      mount(el);
      tieLabels(el, file);
      assert.ok(el.textContent.trim(), 'shows something at once');
      const states = new Set([seen(el)]);
      const step = (what) => { states.add(seen(el)); assert.equal(bad(el), undefined, `${what} shows ${bad(el)}`); };
      step('the start');
      const fire = (n) => { for (const t of ['input', 'change']) n.dispatchEvent(new window.Event(t, { bubbles: true })); };
      for (const n of el.querySelectorAll('input[type=range], input[type=number]')) {
        const start = n.value;
        for (const v of [n.min, n.max, start]) if (v !== '') { n.value = v; fire(n); step(`${n.id || 'slider'} at ${v}`); }
      }
      for (const n of el.querySelectorAll('select')) for (const o of [...n.options]) { n.value = o.value; fire(n); step(`choice ${o.value}`); }
      for (const n of el.querySelectorAll('input[type=checkbox], input[type=radio]')) { n.click(); step('tick'); }
      for (const n of el.querySelectorAll('input[type=text], input:not([type]), textarea')) for (const v of ['', 'some words 90']) { n.value = v; fire(n); step(`text "${v}"`); }
      for (let i = 0; i < el.querySelectorAll('button').length; i++) { el.querySelectorAll('button')[i]?.click(); step(`button ${i + 1}`); }
      assert.ok(states.size > 1, 'the controls change something');
      for (const n of el.querySelectorAll('input, select, textarea')) assert.ok(n.labels?.length || n.getAttribute('aria-label') || n.getAttribute('aria-labelledby'), `control ${n.id || n.type} has a label`);
      el.remove();
    });
  }
}
// Widgets with a timer must not keep the test run alive.
test.after(() => { window.close(); setTimeout(() => process.exit(process.exitCode ?? 0), 50).unref(); });
