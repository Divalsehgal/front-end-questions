import type messages from '../../messages/en.json';
import type { routing } from './routing';
import type uiMessages from '@fe-grind/ui/messages/en.json';

// Typed translation keys and locales: a missing or misspelled key is a type error.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages & typeof uiMessages;
  }
}
