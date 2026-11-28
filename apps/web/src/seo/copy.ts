// The SEO text (titles, descriptions, FAQ, JSON-LD) per language, for server code without a
// request-scoped translator (metadata, JSON-LD). Server only: it bundles every locale's messages.
// Client code passes its own useTranslations() to the builders in ./faq instead.
import { createTranslator } from 'next-intl';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import pt from '../../messages/pt.json';
import ru from '../../messages/ru.json';
import type { Translate } from './faq';
import type { Locale } from 'next-intl';

const MESSAGES: Record<Locale, typeof en> = { en, ru, es, pt };
const cache = new Map<string, Translate>();

export function seoText(locale: string): Translate {
  let t = cache.get(locale);
  if (!t) {
    const known = (Object.hasOwn(MESSAGES, locale) ? locale : 'en') as Locale;
    t = createTranslator({ locale: known, messages: MESSAGES[known] }) as unknown as Translate;
    cache.set(locale, t);
  }
  return t;
}
