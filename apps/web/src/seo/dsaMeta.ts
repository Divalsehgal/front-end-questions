// Head meta for the DSA pattern pages (/dsa/...), in the shape the rest of the site uses.
import { seoText } from './copy';
import { DEFAULT_LOCALE, localizeMeta } from './locales';
import { absoluteUrl, SITE_NAME } from './site';
import type { PageMeta } from './meta';

const PAGES = {
  '/dsa/': { key: 'dsaTree' },
  '/dsa/patterns/': { key: 'dsaPatterns' },
  '/dsa/drill/': { key: 'dsaDrill', noindex: true },
  '/dsa/dry-run/': { key: 'dsaDryRun' },
} as const satisfies Record<string, { key: string; noindex?: boolean }>;

export function dsaMeta(path: keyof typeof PAGES, locale = DEFAULT_LOCALE): PageMeta {
  const page: { key: (typeof PAGES)[keyof typeof PAGES]['key']; noindex?: boolean } = PAGES[path];
  const t = seoText(locale);
  return localizeMeta(
    {
      title: `${t(`Seo.${page.key}`)} | ${SITE_NAME}`,
      description: t(`Seo.${page.key}Text`),
      canonical: page.noindex ? null : absoluteUrl(path),
      noindex: !!page.noindex,
      ogType: 'website',
      jsonLd: [],
    },
    path,
    locale,
  );
}
