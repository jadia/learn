// Validates every course before it can be published. Run: npm run check
// Errors fail the build. Warnings are advice about teaching quality.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parse as yaml } from 'yaml';

const repo = process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(repo, 'src/content/courses');
const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const COMPONENTS = ['Callout', 'Diagram', 'Term', 'Interview', 'Playground', 'Example'];
const CALLOUTS = ['idea', 'example', 'warning', 'remember'];
const VARS = ['bg', 'surface', 'border', 'text', 'muted', 'accent', 'accent-soft', 'good', 'warn', 'bad'];
const isText = (v) => typeof v === 'string' && v.trim().length > 0;

function json(path, name) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch (e) { err(name, `is not valid JSON (${e.message})`); return null; }
}

/** Strings in quiz and card files are shown as text, so HTML in them is a mistake. */
function plain(file, id, text) {
  if (/<\/?(b|i|em|strong|code|br|p|ul|li|span|div)\b[^>]*>/i.test(text.replace(/`[^`]*`/g, ''))) err(file, `"${id}" contains HTML. Use \`code\`, **bold** or *italic*`);
  if (((text.match(/`/g) ?? []).length) % 2) err(file, `"${id}" has an unclosed backtick`);
}

function checkCourse(slug) {
  const dir = join(root, slug);
  const files = readdirSync(dir);
  if (!SLUG.test(slug)) err(slug, 'folder name must be lower-case words joined by hyphens');
  if (['review', 'cards', 'phone', '404'].includes(slug)) err(slug, 'this name is used by the site itself');

  // course.json
  const at = `${slug}/course.json`;
  if (!files.includes('course.json')) return err(slug, 'course.json is missing');
  const meta = json(join(dir, 'course.json'), at);
  if (!meta) return;
  for (const k of ['title', 'topic', 'summary', 'level']) if (!isText(meta[k])) err(at, `"${k}" must be text`);
  if (!Array.isArray(meta.prerequisites)) err(at, '"prerequisites" must be a list');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.updated ?? '')) err(at, '"updated" must be YYYY-MM-DD');
  if (!Array.isArray(meta.sources) || meta.sources.length === 0) err(at, '"sources" needs at least the material the course builds on');
  else for (const s of meta.sources) if (!isText(s.title) || !/^https:\/\//.test(s.url ?? '')) err(at, `source "${s.title ?? '?'}" needs a title and an https url`);

  // lessons
  const lessons = files.filter((f) => f.endsWith('.mdx')).sort();
  if (!lessons.length) err(slug, 'has no lessons');
  const slugs = lessons.map((f) => f.replace(/^\d+-|\.mdx$/g, ''));
  slugs.forEach((s, i) => { if (slugs.indexOf(s) !== i) err(`${slug}/${lessons[i]}`, `another lesson is already called "${s}"`); });
  lessons.forEach((f, i) => {
    if (!/^\d{2}-/.test(f)) err(`${slug}/${f}`, 'file name must start with two digits, like 01-');
    else if (Number(f.slice(0, 2)) !== i + 1) err(`${slug}/${f}`, `is lesson ${i + 1} in order, so it should start with ${String(i + 1).padStart(2, '0')}`);
  });

  const cardIds = new Map();
  const quizIds = new Map();
  const usedWidgets = new Set();
  const usedExamples = new Set();

  for (const file of lessons) {
    const name = `${slug}/${file}`;
    const stem = file.slice(0, -4);
    const raw = readFileSync(join(dir, file), 'utf8').replace(/\r\n/g, '\n');
    const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
    if (!SLUG.test(stem)) err(name, 'file name must be lower-case words joined by hyphens');
    if (!fm) { err(name, 'has no frontmatter'); continue; }
    let front;
    try { front = yaml(fm[1]) ?? {}; } catch (e) { err(name, `frontmatter is not valid YAML (${e.message.split('\n')[0]})`); continue; }
    if (!isText(front.title)) err(name, 'frontmatter needs a title');
    if (!isText(front.summary)) err(name, 'frontmatter needs a summary');
    if (!Number.isInteger(front.minutes) || front.minutes < 1) err(name, '"minutes" must be a whole number');
    else if (front.minutes > 20) warn(name, `${front.minutes} minutes is long. Aim for 10 to 15 and split it`);
    if (!Array.isArray(front.objectives) || !front.objectives.length || !front.objectives.every(isText)) err(name, 'frontmatter needs a list of objectives (quote any that contain ": ")');

    const body = raw.slice(fm[0].length);
    const text = body.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
    if (/^import\s/m.test(text)) err(name, 'remove the import line. Components work without one');
    if (/^#\s/m.test(text)) err(name, 'start headings at ##. The page prints the title');
    if (!/^##\s/m.test(text)) warn(name, 'has no ## headings');

    for (const [, tag] of text.matchAll(/<([A-Z]\w*)/g)) if (!COMPONENTS.includes(tag)) err(name, `<${tag}> is not a component of this site`);
    for (const [, attrs] of text.matchAll(/<Callout\b([^>]*)>/g)) {
      const type = attrs.match(/type="([^"]*)"/)?.[1];
      if (type && !CALLOUTS.includes(type)) err(name, `<Callout type="${type}"> must be one of ${CALLOUTS.join(', ')}`);
    }
    for (const [, svg] of text.matchAll(/<Diagram\b[^>]*>([\s\S]*?)<\/Diagram>/g)) {
      const box = svg.match(/viewBox="[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)/);
      if (!box) err(name, 'a diagram svg has no viewBox');
      else if (Number(box[1]) > 720) err(name, `a diagram is ${box[1]} wide. 720 is the most, and 400 fits a phone`);
      else if (Number(box[1]) > 420) warn(name, `a diagram is ${box[1]} wide, so a phone has to swipe it. Stack it top to bottom within 400 if you can`);
      const fixed = svg.match(/(#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\()/i) ?? svg.match(/\b(?:fill|stroke|color|stop-color)\s*[=:]\s*["']?\s*(black|white|red|green|blue|gr[ae]y|orange|yellow|purple)\b/i);
      if (fixed) err(name, `a diagram uses the fixed colour ${fixed[1]}. Use var(--accent) and friends, so it works in dark mode`);
      for (const [, v] of svg.matchAll(/var\(--([\w-]+)/g)) if (!VARS.includes(v)) warn(name, `a diagram uses --${v}, which is not in the documented list`);
      for (const [, s] of svg.matchAll(/font-size="([\d.]+)/g)) if (Number(s) < 13) warn(name, `a diagram has text at size ${s}. Use 14 or more`);
      if (!/aria-label|<title>/.test(svg)) warn(name, 'a diagram has no aria-label');
    }
    for (const [, id] of text.matchAll(/<Playground\b[^>]*\bid="([^"]+)"/g)) {
      usedWidgets.add(id);
      if (!existsSync(join(dir, 'playground', `${id}.js`))) err(name, `playground/${id}.js does not exist`);
    }
    for (const [, f] of text.matchAll(/<Example\b[^>]*\bfile="([^"]+)"/g)) {
      usedExamples.add(f);
      if (!existsSync(join(repo, 'examples', slug, f))) err(name, `examples/${slug}/${f} does not exist`);
    }
    if (!/<Interview\b/.test(text)) warn(name, 'has no <Interview> question');

    // phone: code and tables that need a lot of sideways scrolling
    for (const [, code] of body.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)) {
      const longest = Math.max(...code.split('\n').map((l) => l.length));
      if (longest > 80) warn(name, `a code block has a ${longest} character line. Break lines at about 60, so a phone can show them`);
    }
    for (const [row] of text.matchAll(/^\|(?:\s*:?-+:?\s*\|)+\s*$/gm)) {
      const columns = row.split('|').length - 2;
      if (columns > 4) warn(name, `a table has ${columns} columns. Keep it to 3 or 4, or split it`);
    }

    // quiz
    const quizName = `${slug}/${stem}.quiz.json`;
    if (!files.includes(`${stem}.quiz.json`)) err(name, `${stem}.quiz.json is missing`);
    else {
      const quiz = json(join(dir, `${stem}.quiz.json`), quizName);
      if (quiz && !Array.isArray(quiz)) err(quizName, 'must be a list');
      else if (quiz) {
        if (quiz.length < 3) warn(quizName, 'has fewer than 3 questions');
        for (const q of quiz) {
          const id = q.id ?? '?';
          if (!SLUG.test(q.id ?? '')) err(quizName, `id "${id}" must be lower-case words joined by hyphens`);
          if (quizIds.has(q.id)) err(quizName, `id "${id}" is already used in ${quizIds.get(q.id)}`);
          quizIds.set(q.id, quizName);
          if (!isText(q.question) || !isText(q.why)) { err(quizName, `"${id}" needs a question and a why`); continue; }
          if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6 || !q.options.every(isText)) { err(quizName, `"${id}" needs 2 to 6 options`); continue; }
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err(quizName, `"${id}": answer must be the index of an option, starting at 0`);
          if (new Set(q.options).size !== q.options.length) err(quizName, `"${id}" has the same option twice`);
          for (const s of [q.question, q.why, ...q.options]) plain(quizName, id, s);
        }
        const good = quiz.filter((q) => Array.isArray(q.options) && q.options[q.answer]);
        if (good.length >= 4 && new Set(good.map((q) => q.answer)).size === 1) warn(quizName, 'the right answer is always in the same place');
        if (good.length >= 4 && good.every((q) => q.options.every((o, i) => i === q.answer || o.length < q.options[q.answer].length))) warn(quizName, 'the right answer is always the longest one');
      }
    }

    // cards
    const cardName = `${slug}/${stem}.cards.json`;
    if (!files.includes(`${stem}.cards.json`)) err(name, `${stem}.cards.json is missing`);
    else {
      const cards = json(join(dir, `${stem}.cards.json`), cardName);
      if (cards && !Array.isArray(cards)) err(cardName, 'must be a list');
      else if (cards) for (const c of cards) {
        const id = c.id ?? '?';
        if (!SLUG.test(c.id ?? '')) err(cardName, `id "${id}" must be lower-case words joined by hyphens`);
        if (cardIds.has(c.id)) err(cardName, `id "${id}" is already used in ${cardIds.get(c.id)}`);
        cardIds.set(c.id, cardName);
        if (!isText(c.front) || !isText(c.back)) { err(cardName, `"${id}" needs a front and a back`); continue; }
        plain(cardName, id, c.front); plain(cardName, id, c.back);
        if (c.back.length > 320) warn(cardName, `"${id}" has a long answer (${c.back.length} characters). One card, one idea`);
      }
    }
  }

  // files nobody uses
  for (const f of files) {
    const m = f.match(/^(.*)\.(quiz|cards)\.json$/);
    if (m && !files.includes(`${m[1]}.mdx`)) err(`${slug}/${f}`, 'has no lesson with the same name');
  }
  const widgets = join(dir, 'playground');
  if (existsSync(widgets)) for (const f of readdirSync(widgets).filter((x) => x.endsWith('.js'))) {
    const src = readFileSync(join(widgets, f), 'utf8');
    const label = `${slug}/playground/${f}`;
    if (!/export\s+default\s+(async\s+)?function|export\s*\{[^}]*\bas\s+default/.test(src)) err(label, 'must export default function mount(el)');
    if (/^\s*import\s|\bimport\(|\bfetch\(/m.test(src)) err(label, 'must not import or fetch anything');
    if (!usedWidgets.has(f.slice(0, -3))) warn(label, 'is not used by any lesson');
  }
  const examples = join(repo, 'examples', slug);
  if (existsSync(examples)) for (const f of readdirSync(examples).filter((x) => x.endsWith('.py'))) {
    if (!/^\d{2}-[a-z0-9-]+\.py$/.test(f)) err(`examples/${slug}/${f}`, 'name it like 01-chunk-a-document.py');
    const run = spawnSync('python3', ['-c', 'import ast,sys; ast.parse(open(sys.argv[1], encoding="utf-8").read())', join(examples, f)], { encoding: 'utf8' });
    const longest = Math.max(...readFileSync(join(examples, f), 'utf8').split('\n').map((l) => l.length));
    if (longest > 88) warn(`examples/${slug}/${f}`, `has a ${longest} character line. Keep lines under about 70, so a phone can show them`);
    if (!run.error && run.status !== 0) err(`examples/${slug}/${f}`, `is not valid Python (${run.stderr.trim().split('\n').pop()})`);
  }
  return lessons.length;
}

const courses = existsSync(root) ? readdirSync(root).filter((f) => statSync(join(root, f)).isDirectory()) : [];
let count = 0;
for (const c of courses) count += checkCourse(c) ?? 0;

for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.error(`ERROR    ${e}`);
console.log(`\nChecked ${courses.length} courses and ${count} lessons: ${errors.length} errors, ${warnings.length} warnings.`);
process.exit(errors.length ? 1 : 0);
