import { describe, expect, it } from 'vitest';
import { suggestedLocale } from './LocaleHint';

describe('suggestedLocale', () => {
  const all = ['en', 'ru', 'es', 'pt'];
  it('offers the browser language when the page exists in it', () => {
    expect(suggestedLocale(['ru-RU', 'en'], 'en', all)).toBe('ru');
  });
  it('uses the first supported language only', () => {
    expect(suggestedLocale(['fr-FR', 'es-MX', 'ru'], 'en', all)).toBe('es');
    expect(suggestedLocale(['en-GB', 'ru'], 'en', all)).toBeUndefined();
  });
  it('stays quiet when already in that language, untranslated or unsupported', () => {
    expect(suggestedLocale(['ru'], 'ru', all)).toBeUndefined();
    expect(suggestedLocale(['ru'], 'en', ['en'])).toBeUndefined();
    expect(suggestedLocale(['de', 'fr'], 'en', all)).toBeUndefined();
  });
  it('offers English back to an English browser on a translated page', () => {
    expect(suggestedLocale(['en-US'], 'ru', all)).toBe('en');
  });
});
