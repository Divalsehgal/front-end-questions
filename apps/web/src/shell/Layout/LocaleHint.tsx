'use client';
import { X } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useSyncExternalStore } from 'react';
import { Link, usePathname } from '../../i18n/navigation';
import { routing } from '../../i18n/routing';
import { pageLocales } from '../../seo/locales';

type Locale = (typeof routing.locales)[number];

const KEY = 'grind:locale-hint';

// Written in the suggested language: the visitor reads that one, not the page's.
const OPEN_IN: Record<Locale, string> = { en: 'Open in English', ru: 'Открыть на русском', es: 'Abrir en español', pt: 'Abrir em português' };
const DISMISS: Record<Locale, string> = { en: 'Dismiss', ru: 'Закрыть', es: 'Cerrar', pt: 'Fechar' };

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const isDismissed = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false; // storage blocked: treat as not dismissed
  }
};
// A string, so the snapshot compares equal between renders.
const browserLanguages = () => navigator.languages.join(',');

/** Called once the visitor has chosen a language themselves, so the hint never comes back. */
export function dismissLocaleHint() {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // storage blocked: the hint just shows again next visit
  }
  listeners.forEach((l) => l());
}

/** The browser's first supported language, when it differs from the page's and the page exists in it. */
export function suggestedLocale(browser: readonly string[], current: string, available: readonly string[]): Locale | undefined {
  const preferred = browser.map((l) => l.toLowerCase().split('-')[0]).find((l): l is Locale => (routing.locales as readonly string[]).includes(l));
  return preferred && preferred !== current && available.includes(preferred) ? preferred : undefined;
}

/** A one-click offer of the same page in the browser's language. Never redirects, so shared links and crawlers get what they asked for. */
export function LocaleHint() {
  const locale = useLocale();
  const pathname = usePathname();
  // The server renders no hint (dismissed, no languages): it can't know the browser's language, and the HTML must match.
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => true);
  const languages = useSyncExternalStore(subscribe, browserLanguages, () => '');
  const target = dismissed ? undefined : suggestedLocale(languages.split(','), locale, pageLocales(pathname));
  if (!target) return null;
  return (
    <div lang={target} className="flex items-center rounded-lg border border-line bg-surface text-xs font-medium text-text-muted shadow-sm">
      <Link href={pathname} locale={target} hrefLang={target} onClick={dismissLocaleHint} className="py-1.5 pr-1 pl-2.5 hover:text-text-main">
        {OPEN_IN[target]} →
      </Link>
      <button type="button" onClick={dismissLocaleHint} aria-label={DISMISS[target]} className="p-1.5 hover:text-text-main">
        <X size={14} aria-hidden />
      </button>
    </div>
  );
}
