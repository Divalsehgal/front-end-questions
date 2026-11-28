import { defineRouting } from 'next-intl/routing';

// Add a locale here (and messages/<locale>.json) to publish it under /<locale>/. English stays at the
// root with no prefix, so every existing URL keeps working.
export const routing = defineRouting({
  locales: ['en', 'ru', 'es', 'pt'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  // The URL alone picks the language: no Accept-Language redirects and no cookie, so pages stay cacheable.
  localeDetection: false,
  localeCookie: false,
});

/** Each language's name in itself, for the language switcher. */
export const LOCALE_NAMES: Record<(typeof routing.locales)[number], string> = { en: 'English', ru: 'Русский', es: 'Español', pt: 'Português' };
