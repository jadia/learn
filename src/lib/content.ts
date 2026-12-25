// Finds every course by its files. Adding a course never needs a change here.
export interface Quiz { id: string; question: string; options: string[]; answer: number; why: string }
export interface Card { id: string; front: string; back: string }
export interface Lesson {
  course: string; slug: string; key: string; number: number; url: string;
  title: string; summary: string; minutes: number; objectives: string[];
  Content: any; headings: { depth: number; slug: string; text: string }[];
  quiz: Quiz[]; cards: Card[];
}
export interface Course {
  slug: string; url: string; title: string; topic: string; summary: string; level: string;
  prerequisites: string[]; sources: { title: string; author: string; url: string }[]; updated: string;
  lessons: Lesson[]; minutes: number;
}
export interface Topic { name: string; slug: string; hue: number; courses: Course[] }

const root = '/src/content/courses/';
const courseFiles = import.meta.glob('/src/content/courses/*/course.json', { eager: true, import: 'default' }) as Record<string, any>;
const lessonFiles = import.meta.glob('/src/content/courses/*/*.mdx', { eager: true }) as Record<string, any>;
const quizFiles = import.meta.glob('/src/content/courses/*/*.quiz.json', { eager: true, import: 'default' }) as Record<string, Quiz[]>;
const cardFiles = import.meta.glob('/src/content/courses/*/*.cards.json', { eager: true, import: 'default' }) as Record<string, Card[]>;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const link = (path = '') => `${base}/${path}`;
/** 45 -> "45 min", 370 -> "6 h 10 min" */
export const duration = (min: number) => min < 90 ? `${min} min` : [`${Math.floor(min / 60)} h`, min % 60 && `${min % 60} min`].filter(Boolean).join(' ');
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function lessonsOf(course: string): Lesson[] {
  return Object.entries(lessonFiles)
    .filter(([path]) => path.startsWith(`${root}${course}/`))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, mod], index) => {
      const stem = path.replace(/\.mdx$/, '');
      const slug = stem.split('/').pop()!.replace(/^\d+-/, '');
      return {
        course, slug, key: `${course}/${slug}`, number: index + 1, url: link(`${course}/${slug}/`),
        title: mod.frontmatter.title, summary: mod.frontmatter.summary,
        minutes: mod.frontmatter.minutes, objectives: mod.frontmatter.objectives ?? [],
        Content: mod.default, headings: mod.getHeadings(),
        quiz: quizFiles[`${stem}.quiz.json`] ?? [], cards: cardFiles[`${stem}.cards.json`] ?? [],
      };
    });
}

export const courses: Course[] = Object.entries(courseFiles)
  .map(([path, meta]) => {
    const slug = path.slice(root.length).split('/')[0];
    const lessons = lessonsOf(slug);
    return { ...meta, slug, url: link(`${slug}/`), lessons, minutes: lessons.reduce((n, l) => n + l.minutes, 0) };
  })
  .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));

export const topics: Topic[] = [...new Set(courses.map((c) => c.topic))]
  .sort((a, b) => a.localeCompare(b))
  .map((name, i) => ({ name, slug: slugify(name), hue: i % 5, courses: courses.filter((c) => c.topic === name) }));

export const topicOf = (course: Course) => topics.find((t) => t.name === course.topic)!;
