// Where a page lives in each language and how search engines learn about the other versions
// (canonical + hreflang). English sits at the root; other locales under /<locale>/ (src/i18n/routing.ts).
import { hasOverrides } from '@fe-grind/content/localize';
import { routing } from '../i18n/routing';
import { absoluteUrl, normalizePath } from './site';
import type { PageMeta } from './meta';

export const DEFAULT_LOCALE: string = routing.defaultLocale;
const OG_LOCALES: Record<string, string> = { en: 'en_US', ru: 'ru_RU', es: 'es_ES', pt: 'pt_BR' };
export const ogLocale = (locale: string) => OG_LOCALES[locale] ?? locale;

/**
 * The locales a page exists in. Question and subject pages count as translated only where their
 * subject has a translation file; elsewhere the localized URL still works but points its canonical
 * at English, so search engines don't index a French page with an English body.
 */
export function pageLocales(path: string, locales: readonly string[] = routing.locales): string[] {
  const [section, slug] = normalizePath(path).split('/').filter(Boolean);
  if ((section === 'q' || section === 's') && slug) return locales.filter((l) => l === DEFAULT_LOCALE || hasOverrides(l, slug));
  return [...locales];
}

/** hreflang links (plus x-default) for a page, or undefined when it exists in one language only. */
export function languageAlternates(path: string, locales: readonly string[]) {
  if (locales.length < 2) return undefined;
  return { ...Object.fromEntries(locales.map((l) => [l, absoluteUrl(path, l)])), 'x-default': absoluteUrl(path) };
}

/** A page's URL in `locale` where it is translated, else its English URL. */
export const canonicalUrl = (path: string, locale: string, locales = pageLocales(path)) =>
  absoluteUrl(path, locales.includes(locale) ? locale : DEFAULT_LOCALE);

/** The meta as served in `locale`: its canonical is that locale's URL (English where untranslated), with hreflang links. */
export function localizeMeta(meta: PageMeta, path: string, locale: string, locales = pageLocales(path)): PageMeta {
  if (!meta.canonical) return { ...meta, locale };
  return {
    ...meta,
    locale,
    canonical: canonicalUrl(path, locale, locales),
    alternates: languageAlternates(path, locales),
  };
}
