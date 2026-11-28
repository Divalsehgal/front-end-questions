'use client';
import { Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '../../i18n/navigation';
import { LOCALE_NAMES, routing } from '../../i18n/routing';
import { dismissLocaleHint } from './LocaleHint';

/** Switches to the same page in another language. */
export function LanguageSwitch() {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  return (
    <label className="flex items-center rounded-lg border border-line bg-surface text-text-muted shadow-sm hover:text-text-main">
      <Languages size={16} aria-hidden className="ml-1.5" />
      <span className="sr-only">{t('language')}</span>
      <select
        value={locale}
        onChange={(e) => {
          dismissLocaleHint();
          router.replace(pathname, { locale: e.target.value as typeof locale });
        }}
        className="cursor-pointer appearance-none bg-transparent py-1.5 pr-1.5 pl-1 text-xs font-medium"
      >
        {routing.locales.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
