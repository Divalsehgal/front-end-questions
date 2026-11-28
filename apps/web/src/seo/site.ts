import { routing } from '../i18n/routing';

// Public identity of the site. SITE_URL comes from next.config.ts (env SITE_URL at build time),
// so canonical URLs, the sitemap and Open Graph tags all follow a domain change automatically.
const FALLBACK = 'https://front-end-grind.vercel.app/';

/** Absolute site root, always ending in "/". */
export const SITE_URL = withSlash(process.env.NEXT_PUBLIC_SITE_URL || FALLBACK);
/** The name search engines see (titles, og:site_name, schema.org): what people actually type into search. */
export const SITE_NAME = 'Front End Grind';
/** Other spellings people use; schema.org alternateName and the home title carry them. */
export const SITE_ALT_NAMES = ['FE Grind', 'Frontend Grind'];
export const AUTHOR = 'Dival Sehgal';
/** Public profiles of the author: lets search and answer engines tie the site to a real person. */
export const AUTHOR_PROFILES = ['https://github.com/Divalsehgal'];
export const REPO_URL = 'https://github.com/Divalsehgal/front-end-questions';
export const OG_IMAGE = 'og-image.png';
export const SITE_DESCRIPTION =
  'Free frontend interview practice: JavaScript, TypeScript, React, Next.js, HTML, CSS, DSA, system design and more. Quizzes, output prediction, coding drills and machine coding. No login.';

/** Routes that only make sense with local progress; kept out of the index and the sitemap. */
export const NOINDEX_ROUTES = ['/review', '/mock', '/session', '/settings', '/architecture', '/verify'];

function withSlash(url: string) {
  return url.endsWith('/') ? url : `${url}/`;
}

/** Router path (no base) with exactly one trailing slash: "/q/js/x" -> "/q/js/x/". "/" stays "/". */
export function normalizePath(path: string) {
  const clean = `/${trimSlashes(path.split(/[?#]/)[0])}`;
  return clean === '/' ? '/' : `${clean}/`;
}

/** Drops leading and trailing "/" (a loop, not /^\/+|\/+$/g, which is quadratic on long runs of "/"). */
function trimSlashes(s: string) {
  let start = 0;
  let end = s.length;
  while (start < end && s[start] === '/') start++;
  while (end > start && s[end - 1] === '/') end--;
  return s.slice(start, end);
}

/** Absolute URL for a router path in a locale, e.g. "/s/react" -> "https://…/s/react/" (English) or "https://…/fr/s/react/". */
export const absoluteUrl = (path: string, locale: string = routing.defaultLocale) =>
  SITE_URL + (locale === routing.defaultLocale ? '' : `${locale}/`) + normalizePath(path).slice(1);

export const isNoindex = (path: string) => NOINDEX_ROUTES.some((r) => normalizePath(path) === `${r}/`);
