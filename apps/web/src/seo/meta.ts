import { fullEntry, loadedSubject } from '@fe-grind/content/loader';
import { getSubject, keyOf, type FullEntry } from '@fe-grind/content/registry';
import { shortSubject } from './faq';
import { aboutJsonLd, homeJsonLd, questionJsonLd, questionLead, subjectJsonLd } from './jsonld';
import { DEFAULT_LOCALE, localizeMeta } from './locales';
import { absoluteUrl, isNoindex, normalizePath, SITE_ALT_NAMES, SITE_DESCRIPTION, SITE_NAME } from './site';
import { fitFirst, stripMarkdown, truncate } from './text';
import type { SubjectMeta } from '@fe-grind/content/types';

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

export type PageMeta = {
  title: string;
  description: string;
  /** Absolute canonical URL; null for pages that should not be indexed. */
  canonical: string | null;
  noindex: boolean;
  ogType: 'website' | 'article';
  jsonLd: object[];
  /** The language the page is served in (./locales); English when absent. */
  locale?: string;
  /** hreflang → absolute URL of the same page in each language, when it has more than one. */
  alternates?: Record<string, string>;
};

const SUFFIX = ` | ${SITE_NAME}`;

/**
 * "{main} — {qualifier}{suffix}", dropping parts (then truncating main) until it fits in 60 characters.
 * Search keywords outrank the brand: Google shows the site name above the result anyway.
 */
export function pageTitle(main: string, qualifiers: string[]) {
  const plain = stripMarkdown(main);
  const options = [...qualifiers.flatMap((q) => [`${plain} — ${q}${SUFFIX}`, `${plain} — ${q}`]), `${plain}${SUFFIX}`];
  const fit = options.find((o) => o.length <= TITLE_MAX);
  return fit ?? `${truncate(plain, TITLE_MAX - SUFFIX.length)}${SUFFIX}`;
}

export const metaDescription = (...parts: string[]) => truncate(stripMarkdown(parts.filter(Boolean).join(' ')), DESCRIPTION_MAX);

/**
 * The question's own words first (never its answer: the snippet should make people want to try it);
 * short ones get context so the snippet still says what the page is.
 */
function questionDescription(e: FullEntry, subject: string) {
  const plain = stripMarkdown(questionLead(e));
  const lead = /[.?!:]$/.test(plain) ? plain : `${plain}.`;
  const title = stripMarkdown(e.q.title);
  const named = lead.includes(title) ? 'A' : `${title}: a`;
  const context = `${named} free ${subject} interview question on ${stripMarkdown(e.topic.title)}. Try it, then check the answer and explanation.`;
  return metaDescription(lead, lead.length < 100 ? context : '');
}

function questionMeta(e: FullEntry, path: string): PageMeta {
  const subject = shortSubject(e.subject);
  return {
    title: pageTitle(e.q.title, [`${subject} interview question`, subject]),
    description: questionDescription(e, subject),
    canonical: absoluteUrl(path),
    noindex: false,
    ogType: 'article',
    jsonLd: questionJsonLd(e),
  };
}

function subjectMeta(s: SubjectMeta, path: string): PageMeta {
  const count = s.topics.reduce((n, t) => n + t.questions.length, 0);
  return {
    title: fitFirst([`${s.title} interview questions & practice${SUFFIX}`, `${shortSubject(s)} interview questions${SUFFIX}`], TITLE_MAX),
    description: metaDescription(`${count} free ${shortSubject(s)} interview questions with answers and explanations.`, s.blurb),
    canonical: absoluteUrl(path),
    noindex: false,
    ogType: 'website',
    jsonLd: subjectJsonLd(s),
  };
}

const HOME: PageMeta = {
  title: `${SITE_NAME} (${SITE_ALT_NAMES[0]}): free frontend interview practice`,
  description: truncate(SITE_DESCRIPTION, DESCRIPTION_MAX),
  canonical: absoluteUrl('/'),
  noindex: false,
  ogType: 'website',
  jsonLd: homeJsonLd(),
};

const ABOUT: PageMeta = {
  title: `About ${SITE_NAME}: who builds it and how it works`,
  description: metaDescription(`What ${SITE_NAME} is, who builds it, how answers are checked, where your progress lives and how to report a mistake.`),
  canonical: absoluteUrl('/about'),
  noindex: false,
  ogType: 'website',
  jsonLd: aboutJsonLd(absoluteUrl('/about')),
};

const NOINDEX_TITLES: Record<string, string> = {
  review: 'Review',
  mock: 'Mock round',
  session: 'Session summary',
  settings: 'Settings',
  architecture: 'Architecture',
  verify: 'Verify content',
};

/**
 * Everything <head> needs for a router path (without the deploy base or locale prefix), served in `locale`.
 * Unknown paths get the home meta, noindexed. A translated question or subject must be loaded first (loadSubject).
 */
export function pageMeta(pathname: string, locale = DEFAULT_LOCALE): PageMeta {
  const path = normalizePath(pathname);
  return localizeMeta(baseMeta(path, locale), path, locale);
}

function baseMeta(path: string, locale: string): PageMeta {
  const [section, a, b] = path.split('/').filter(Boolean);
  if (!section) return HOME;
  if (section === 'about' && !a) return ABOUT;
  if (section === 'q' && a && b && !path.split('/')[4]) {
    // Question pages need their subject loaded (see Seo and packages/content/src/loader.ts).
    const entry = fullEntry(keyOf(a, b), locale);
    if (entry) return questionMeta(entry, path);
  }
  if (section === 's' && a && !b) {
    const subject = loadedSubject(a, locale) ?? getSubject(a);
    if (subject) return subjectMeta(subject, path);
  }
  const title = isNoindex(path) ? `${NOINDEX_TITLES[section]}${SUFFIX}` : `Page not found${SUFFIX}`;
  return { ...HOME, title, canonical: null, noindex: true, jsonLd: [] };
}
