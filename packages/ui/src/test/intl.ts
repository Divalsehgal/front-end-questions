// The design system's own tests (not the app's): components read their strings with next-intl,
// so they get the English messages without a provider.
import { vi } from 'vitest';

vi.mock('next-intl', async () => {
  const { createTranslator } = await import('use-intl');
  const messages = (await import('../../messages/en.json')).default;
  return { useTranslations: (namespace?: string) => createTranslator({ locale: 'en', messages, namespace: namespace as never }) };
});
