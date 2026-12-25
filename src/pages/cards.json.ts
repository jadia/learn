// Every card and lesson on the site, for the review page and the home page.
import { courses } from '../lib/content';
import { inline } from '../lib/inline.js';

export const GET = () =>
  new Response(JSON.stringify({
    lessons: courses.flatMap((c) => c.lessons.map((l) => ({ k: l.key, t: l.title, u: l.url, m: l.minutes, n: l.number, of: c.lessons.length, c: c.title }))),
    cards: courses.flatMap((c) => c.lessons.flatMap((l) => l.cards.map((card) => ({
      k: `${c.slug}/${card.id}`, f: inline(card.front), b: inline(card.back), from: `${c.title}: ${l.title}`, u: l.url,
    })))),
  }), { headers: { 'Content-Type': 'application/json' } });
