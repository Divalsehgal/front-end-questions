// Both vitest projects: Next's router modules (and next-intl's locale-aware ones), swapped for the
// memory router in ./navigation, and translations read straight from the English messages (the app's and the design system's).
import { afterEach, vi } from 'vitest';
import { setRoute } from './navigation';
import type * as NextIntl from 'next-intl';

vi.mock('next/navigation', () => import('./navigation'));
vi.mock('next/link', async () => ({ default: (await import('./navigation')).Link }));
vi.mock('../i18n/navigation', () => import('./navigation'));
vi.mock('next-intl', async (original) => {
  const { createTranslator } = await import('use-intl');
  const messages = { ...(await import('@fe-grind/ui/messages/en.json')).default, ...(await import('../../messages/en.json')).default };
  return {
    ...(await original<typeof NextIntl>()),
    useTranslations: (namespace?: string) => createTranslator({ locale: 'en', messages, namespace: namespace as never }),
    useLocale: () => 'en',
    useMessages: () => messages,
  };
});

afterEach(() => setRoute('/'));
