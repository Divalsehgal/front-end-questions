// Full subjects (question bodies and code fixtures), one lazily loaded chunk per subject, so a page
// downloads only the subject it shows. Reads are synchronous once loaded; ./useSubject suspends
// the server render and hydration until the subject is in, so the HTML always has the full question.
// Server routes and tests seed everything up front via ./bank.
import { hasOverrides, loadOverrides, localizeSubject } from './localize';
import { entriesFrom, getSubject, SUBJECTS, type FullEntry } from './registry';
import type { Subject } from './types';

// One chunk per subject (keep in step with ./subjects/index.ts: loader.test.tsx checks).
export const SUBJECT_CHUNKS: Record<string, () => Promise<Record<string, unknown>>> = {
  css: () => import('./subjects/css'),
  dsa: () => import('./subjects/dsa'),
  html: () => import('./subjects/html'),
  javascript: () => import('./subjects/javascript'),
  'machine-coding': () => import('./subjects/machine-coding'),
  nextjs: () => import('./subjects/nextjs'),
  nodejs: () => import('./subjects/nodejs'),
  patterns: () => import('./subjects/patterns'),
  react: () => import('./subjects/react'),
  security: () => import('./subjects/security'),
  'system-design': () => import('./subjects/system-design'),
  testing: () => import('./subjects/testing'),
  typescript: () => import('./subjects/typescript'),
};
const loaded = new Map<string, Subject>();
const byKey = new Map<string, FullEntry>();
const inflight = new Map<string, Promise<Subject | undefined>>();
const listeners = new Set<() => void>();

const isSubject =
  (slug: string) =>
  (v: unknown): v is Subject =>
    typeof v === 'object' && v !== null && (v as Subject).slug === slug && Array.isArray((v as Subject).topics);

// English subjects are cached by slug; a translated one as "<locale>/<slug>". A locale without
// a translation file for the subject reads the English one.
const scope = (slug: string, locale?: string) => (hasOverrides(locale, slug) ? `${locale}/` : '');

function store(prefix: string, subjects: Subject[]) {
  for (const s of subjects) {
    loaded.set(prefix + s.slug, s);
    for (const e of entriesFrom([s])) byKey.set(prefix + e.key, e);
  }
  listeners.forEach((l) => l());
}

/** Makes subjects available synchronously (prerender, tests, and each chunk as it arrives). */
export const provideSubjects = (subjects: Subject[]) => store('', subjects);

export const loadedSubject = (slug: string, locale?: string) => loaded.get(scope(slug, locale) + slug);
/** The full entry for a key, or undefined until its subject has loaded. */
export const fullEntry = (key: string, locale?: string) => byKey.get(scope(key.split(':')[0], locale) + key);

/** The subject in full, translated where the locale has a translation file for it. */
export function loadSubject(slug: string, locale?: string): Promise<Subject | undefined> {
  const prefix = scope(slug, locale);
  if (!prefix) return loadEnglish(slug);
  const hit = loaded.get(prefix + slug);
  if (hit) return Promise.resolve(hit);
  let pending = inflight.get(prefix + slug);
  if (!pending) {
    pending = Promise.all([loadEnglish(slug), loadOverrides(locale ?? '', slug)])
      .then(([en, overrides]) => {
        if (!en) return undefined;
        const subject = localizeSubject(en, overrides);
        store(prefix, [subject]);
        return subject;
      })
      .finally(() => inflight.delete(prefix + slug));
    inflight.set(prefix + slug, pending);
  }
  return pending;
}

function loadEnglish(slug: string): Promise<Subject | undefined> {
  const hit = loaded.get(slug);
  if (hit) return Promise.resolve(hit);
  const chunk = Object.hasOwn(SUBJECT_CHUNKS, slug) ? SUBJECT_CHUNKS[slug] : undefined;
  if (!chunk) return Promise.resolve(undefined);
  let pending = inflight.get(slug);
  if (!pending) {
    pending = chunk()
      .then((mod) => {
        const subject = Object.values(mod).find(isSubject(slug));
        if (subject) provideSubjects([subject]);
        return subject;
      })
      .finally(() => inflight.delete(slug));
    inflight.set(slug, pending);
  }
  return pending;
}

export const loadAllSubjects = () => Promise.all(SUBJECTS.map((s) => loadSubject(s.slug)));

/** The subject a router path (without the deploy base) needs in full: question pages only. */
export function subjectForPath(pathname: string) {
  const slug = /^\/q\/([^/]+)\/[^/]+\/?$/.exec(pathname)?.[1];
  return slug && getSubject(slug) ? slug : undefined;
}

/** Re-renders `listener` whenever a subject arrives (./useSubject). */
export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
