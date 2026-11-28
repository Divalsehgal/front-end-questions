// Translated question content. The English bank stays the single source of structure (ids, order,
// kinds, answers, code, tests, solutions); a locale only overrides prose, per subject, in
// ./locales/<locale>/<subject>.json. Anything missing falls back to English, so a half-translated
// subject still works.
import { LOCALE_CHUNKS } from './locales';
import type { SubjectMeta } from './types';

/** Fields a translation may replace. Code-bearing fields (code, starter, tests, typeTests, solution) never are. */
const TEXT = ['title', 'prompt', 'why', 'explanation', 'front', 'back'] as const;
/** Lists whose length (and, for quiz options and order items, position) is part of the answer. */
const LISTS = ['options', 'items', 'requirements'] as const;

type QuestionText = Partial<Record<(typeof TEXT)[number], string> & Record<(typeof LISTS)[number], string[]>>;
export type SubjectOverrides = {
  title?: string;
  blurb?: string;
  /** topic slug → title */
  topics?: Record<string, string>;
  /** question id → translated fields */
  questions?: Record<string, QuestionText>;
};

type AnyQuestion = { id: string } & Record<string, unknown>;

function localizeQuestion<Q extends AnyQuestion>(q: Q, text: QuestionText | undefined): Q {
  if (!text) return q;
  const out: Record<string, unknown> = { ...q };
  for (const f of TEXT) if (typeof q[f] === 'string' && typeof text[f] === 'string') out[f] = text[f];
  for (const f of LISTS) {
    const en = q[f];
    const tr = text[f];
    if (Array.isArray(en) && Array.isArray(tr) && tr.length === en.length) out[f] = tr;
  }
  return out as Q;
}

/** The subject with its overrides applied; works on the light manifest shape and on full subjects. */
export function localizeSubject<S extends SubjectMeta>(subject: S, o: SubjectOverrides | undefined): S {
  if (!o) return subject;
  return {
    ...subject,
    title: o.title ?? subject.title,
    blurb: o.blurb ?? subject.blurb,
    topics: subject.topics.map((t) => ({
      ...t,
      title: o.topics?.[t.slug] ?? t.title,
      questions: (t.questions as AnyQuestion[]).map((q) => localizeQuestion(q, o.questions?.[q.id])),
    })),
  };
}

/** What a translation file gets wrong against the English subject: stale ids, untranslatable fields, wrong list lengths. */
export function overrideProblems(subject: SubjectMeta, o: SubjectOverrides): string[] {
  const problems: string[] = [];
  const topics = new Set(subject.topics.map((t) => t.slug));
  for (const slug of Object.keys(o.topics ?? {})) if (!topics.has(slug)) problems.push(`unknown topic "${slug}"`);
  const questions = new Map(subject.topics.flatMap((t) => (t.questions as AnyQuestion[]).map((q) => [q.id, q])));
  for (const [id, text] of Object.entries(o.questions ?? {})) {
    const q = questions.get(id);
    if (!q) {
      problems.push(`unknown question "${id}"`);
      continue;
    }
    for (const [f, value] of Object.entries(text)) {
      const en = q[f];
      if (TEXT.includes(f as (typeof TEXT)[number]) && typeof en === 'string') continue;
      if (LISTS.includes(f as (typeof LISTS)[number]) && Array.isArray(en)) {
        if (!Array.isArray(value) || value.length !== en.length) problems.push(`${id}.${f}: needs ${en.length} entries`);
        continue;
      }
      problems.push(`${id}.${f}: not translatable`);
    }
  }
  return problems;
}

/** The titles lists and search need, without question bodies: shipped to the client with the UI messages. */
export type ContentTitles = {
  subjects: Record<string, { title?: string; blurb?: string }>;
  /** "subject/topic" → title */
  topics: Record<string, string>;
  /** "subject:id" → title */
  questions: Record<string, string>;
};

export function titlesOf(bySubject: Record<string, SubjectOverrides>): ContentTitles {
  const titles: ContentTitles = { subjects: {}, topics: {}, questions: {} };
  for (const [slug, o] of Object.entries(bySubject)) {
    titles.subjects[slug] = { title: o.title, blurb: o.blurb };
    for (const [topic, title] of Object.entries(o.topics ?? {})) titles.topics[`${slug}/${topic}`] = title;
    for (const [id, q] of Object.entries(o.questions ?? {})) if (q.title) titles.questions[`${slug}:${id}`] = q.title;
  }
  return titles;
}

export const hasOverrides = (locale: string | undefined, slug: string) =>
  !!locale && Object.hasOwn(LOCALE_CHUNKS, locale) && Object.hasOwn(LOCALE_CHUNKS[locale], slug);

export const loadOverrides = (locale: string, slug: string) =>
  hasOverrides(locale, slug) ? LOCALE_CHUNKS[locale][slug]().then((m) => m.default) : Promise.resolve(undefined);

const titleCache = new Map<string, Promise<ContentTitles>>();
/** Every translated title of a locale (server side: it loads all of the locale's override files). */
export function contentTitles(locale: string): Promise<ContentTitles> {
  let hit = titleCache.get(locale);
  if (!hit) {
    const slugs = Object.keys(LOCALE_CHUNKS[locale] ?? {});
    hit = Promise.all(slugs.map((s) => loadOverrides(locale, s))).then((all) => titlesOf(Object.fromEntries(slugs.map((s, i) => [s, all[i] ?? {}]))));
    titleCache.set(locale, hit);
  }
  return hit;
}

/** Title lookups with English fallback; `titles` undefined means English. */
export const contentText = (titles: ContentTitles | undefined) => ({
  subject: (s: { slug: string; title: string }) => titles?.subjects[s.slug]?.title ?? s.title,
  blurb: (s: { slug: string; blurb: string }) => titles?.subjects[s.slug]?.blurb ?? s.blurb,
  topic: (subject: string, t: { slug: string; title: string }) => titles?.topics[`${subject}/${t.slug}`] ?? t.title,
  question: (key: string, title: string) => titles?.questions[key] ?? title,
});
export type ContentText = ReturnType<typeof contentText>;
