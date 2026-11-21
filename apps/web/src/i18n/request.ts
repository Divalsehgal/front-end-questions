import { contentTitles } from '@fe-grind/content/localize';
import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {
    const param = await rootParams.locale();
    if (!hasLocale(routing.locales, param)) notFound();
    locale = param;
  }
  // The design system owns its strings (Common); the app owns the rest.
  // Translated question titles ride along for lists and search; English reads them from the manifest.
  const [app, ui, Content] = await Promise.all([
    import(`../../messages/${locale}.json`),
    import(`@fe-grind/ui/messages/${locale}.json`),
    locale === routing.defaultLocale ? undefined : contentTitles(locale),
  ]);
  return { locale, messages: { ...ui.default, ...app.default, ...(Content && { Content }) } };
});
