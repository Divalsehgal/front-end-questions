// Sitemaps and robots.txt, driven by the registry: a new question gets a page and a
// sitemap entry without any extra step. One sitemap per subject, tied together by an index.
import { ALL, hrefOf, SUBJECTS, subjectHref } from '@fe-grind/content/registry';
import { languageAlternates, pageLocales } from './locales';
import { absoluteUrl, NOINDEX_ROUTES, SITE_URL } from './site';
import { escapeHtml } from './text';

export const SITEMAP_INDEX = 'sitemap.xml';
export const sitemapFile = (name: string) => `sitemaps/${name}.xml`;

/** Every router path that gets its own prerendered index.html (and a sitemap entry). */
export function prerenderPaths() {
  return ['/', '/about', ...SUBJECTS.map((s) => subjectHref(s.slug)), ...ALL.map((e) => hrefOf(e.key))];
}

export type Sitemaps = {
  /** dist-relative path -> XML. Includes the index at SITEMAP_INDEX. */
  files: Record<string, string>;
  /** Every absolute URL listed, in order. */
  urls: string[];
};

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8"?>';
const NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';

const XHTML = 'xmlns:xhtml="http://www.w3.org/1999/xhtml"';

type UrlEntry = { loc: string; lastmod: string; links?: Record<string, string> };
const hreflang = (links: UrlEntry['links']) =>
  Object.entries(links ?? {})
    .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escapeHtml(href)}"/>`)
    .join('');
const urlset = (entries: UrlEntry[]) =>
  [
    XML_HEAD,
    `<urlset ${NS} ${XHTML}>`,
    ...entries.map((e) => `  <url><loc>${escapeHtml(e.loc)}</loc><lastmod>${e.lastmod}</lastmod>${hreflang(e.links)}</url>`),
    '</urlset>',
    '',
  ].join('\n');

/** One URL per language the page exists in, each listing all of them (Google's sitemap hreflang). */
const localized = (path: string, lastmod: string): UrlEntry[] => {
  const locales = pageLocales(path);
  const links = languageAlternates(path, locales);
  return locales.map((l) => ({ loc: absoluteUrl(path, l), lastmod, links }));
};

/**
 * `lastmod(subject)` returns a W3C date (YYYY-MM-DD) for a subject's content, e.g. its last git
 * commit; `fallback` (the build date) is used only when nothing else is known. Each question URL
 * gets its own git `modified` date, so one edit doesn't mark a whole subject as changed (Google
 * ignores lastmod on sites where it proves unreliable). The home page and each sitemap in the
 * index take the newest date they cover.
 */
export function buildSitemaps(lastmod: (subject: string) => string | undefined, fallback: string): Sitemaps {
  const newest = (dates: string[]) => dates.reduce((a, b) => (b > a ? b : a), '');
  const subjects = SUBJECTS.map((s) => {
    const subjectDate = lastmod(s.slug);
    const questions = ALL.filter((e) => e.subject.slug === s.slug).map((e) => ({ path: hrefOf(e.key), lastmod: e.q.modified ?? subjectDate ?? fallback }));
    const own = subjectDate ?? (newest(questions.map((q) => q.lastmod)) || fallback);
    return { name: s.slug, entries: [{ path: subjectHref(s.slug), lastmod: own }, ...questions] };
  });
  const home = newest(subjects.flatMap((g) => g.entries.map((e) => e.lastmod))) || fallback;
  const groups = [
    {
      name: 'pages',
      entries: [
        { path: '/', lastmod: home },
        { path: '/about', lastmod: home },
      ],
    },
    ...subjects,
  ];
  const files: Record<string, string> = {};
  const urls = groups.map((g) => g.entries.flatMap((e) => localized(e.path, e.lastmod)));
  groups.forEach((g, i) => (files[sitemapFile(g.name)] = urlset(urls[i])));
  files[SITEMAP_INDEX] = [
    XML_HEAD,
    `<sitemapindex ${NS}>`,
    ...groups.map(
      (g) => `  <sitemap><loc>${escapeHtml(SITE_URL + sitemapFile(g.name))}</loc><lastmod>${newest(g.entries.map((e) => e.lastmod))}</lastmod></sitemap>`,
    ),
    '</sitemapindex>',
    '',
  ].join('\n');
  return { files, urls: urls.flat().map((u) => u.loc) };
}

/** robots.txt: everything crawlable except the progress-only routes, plus the sitemap index. */
export function robotsTxt() {
  const base = new URL(SITE_URL).pathname;
  return ['User-agent: *', 'Allow: /', ...NOINDEX_ROUTES.map((r) => `Disallow: ${base}${r.slice(1)}`), '', `Sitemap: ${SITE_URL}${SITEMAP_INDEX}`, ''].join(
    '\n',
  );
}
