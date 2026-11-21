import { describe, expect, it } from 'vitest';
import { languageAlternates, localizeMeta, ogLocale, pageLocales } from './locales';
import { pageMeta } from './meta';
import { absoluteUrl, SITE_URL } from './site';

describe('locale URLs', () => {
  it('keeps English at the root and prefixes other locales', () => {
    expect(absoluteUrl('/s/react', 'en')).toBe(`${SITE_URL}s/react/`);
    expect(absoluteUrl('/s/react', 'fr')).toBe(`${SITE_URL}fr/s/react/`);
    expect(absoluteUrl('/', 'fr')).toBe(`${SITE_URL}fr/`);
  });

  it('counts question and subject pages as translated only where the subject has a translation file', () => {
    expect(pageLocales('/about', ['en', 'fr'])).toEqual(['en', 'fr']);
    expect(pageLocales('/s/react/', ['en', 'fr'])).toEqual(['en']);
    expect(pageLocales('/q/react/x/', ['en', 'fr'])).toEqual(['en']);
  });

  it('lists hreflang links with x-default only when a page has more than one language', () => {
    expect(languageAlternates('/about', ['en'])).toBeUndefined();
    expect(languageAlternates('/about', ['en', 'fr'])).toEqual({
      en: `${SITE_URL}about/`,
      fr: `${SITE_URL}fr/about/`,
      'x-default': `${SITE_URL}about/`,
    });
  });

  it('points an untranslated page at the English canonical', () => {
    const meta = pageMeta('/about');
    expect(localizeMeta(meta, '/about', 'fr', ['en', 'fr']).canonical).toBe(`${SITE_URL}fr/about/`);
    expect(localizeMeta(meta, '/s/react', 'fr', ['en']).canonical).toBe(`${SITE_URL}s/react/`);
    expect(localizeMeta({ ...meta, canonical: null }, '/review', 'fr').canonical).toBeNull();
  });

  it('maps Open Graph locales', () => {
    expect(ogLocale('en')).toBe('en_US');
    expect(ogLocale('fr')).toBe('fr');
  });
});
