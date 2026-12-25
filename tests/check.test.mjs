import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

function run(files) {
  const repo = mkdtempSync(join(tmpdir(), 'learn-'));
  const dir = join(repo, 'src/content/courses/demo');
  mkdirSync(dir, { recursive: true });
  const base = {
    'course.json': JSON.stringify({ title: 'D', topic: 'T', summary: 's', level: 'Beginner', prerequisites: [], sources: [{ title: 'x', author: 'y', url: 'https://example.com' }], updated: '2026-12-25' }),
    '01-one.mdx': '---\ntitle: One\nsummary: s\nminutes: 5\nobjectives:\n  - do it\n---\n\n## A\n\ntext\n',
    '01-one.quiz.json': '[{"id":"q","question":"?","options":["a","b"],"answer":0,"why":"because"}]',
    '01-one.cards.json': '[{"id":"c","front":"f","back":"b"}]',
  };
  for (const [f, text] of Object.entries({ ...base, ...files })) if (text !== null) writeFileSync(join(dir, f), text);
  const r = spawnSync('node', ['scripts/check.mjs', repo], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}
const lesson = (body) => `---\ntitle: One\nsummary: s\nminutes: 5\nobjectives:\n  - do it\n---\n\n## A\n\n${body}\n`;

test('a good course passes', () => assert.equal(run({}).code, 0));

for (const [name, files, message] of [
  ['answer out of range', { '01-one.quiz.json': '[{"id":"q","question":"?","options":["a","b"],"answer":2,"why":"w"}]' }, /index of an option/],
  ['missing cards file', { '01-one.cards.json': null }, /cards\.json is missing/],
  ['duplicate card id', { '01-one.cards.json': '[{"id":"c","front":"f","back":"b"},{"id":"c","front":"f","back":"b"}]' }, /already used/],
  ['fixed colour in a diagram', { '01-one.mdx': lesson('<Diagram caption="x">\n<svg viewBox="0 0 10 10" aria-label="x"><rect fill="#fff" /></svg>\n</Diagram>') }, /fixed colour #fff/],
  ['unknown component', { '01-one.mdx': lesson('<Chart />') }, /not a component/],
  ['missing example file', { '01-one.mdx': lesson('<Example file="01-x.py" />') }, /does not exist/],
  ['wrong lesson number', { '03-two.mdx': lesson('x') }, /should start with 02/],
  ['no source', { 'course.json': '{"title":"D","topic":"T","summary":"s","level":"B","prerequisites":[],"sources":[],"updated":"2026-12-25"}' }, /"sources" needs/],
]) test(`rejects: ${name}`, () => { const r = run(files); assert.equal(r.code, 1, r.out); assert.match(r.out, message); });

test('components inside code blocks are not checked', () => assert.equal(run({ '01-one.mdx': lesson('```jsx\n<Chart />\n```') }).code, 0));
