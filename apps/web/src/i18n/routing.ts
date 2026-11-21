import { defineRouting } from 'next-intl/routing';

// Add a locale here (and messages/<locale>.json) to publish it under /<locale>/. English stays at the
// root with no prefix, so every existing URL keeps working.
export const routing = defineRouting({
  locales: ['en'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  // The URL alone picks the language: no Accept-Language redirects and no cookie, so pages stay cacheable.
  localeDetection: false,
  localeCookie: false,
});
