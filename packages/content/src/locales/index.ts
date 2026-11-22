// Translation files, one lazily loaded chunk per locale and subject (shape: SubjectOverrides in ../localize).
// To add one: create ./<locale>/<subject>.json, register it here, and add the locale to
// apps/web/src/i18n/routing.ts. localize.test.ts checks every file against the English bank.
import type { SubjectOverrides } from '../localize';

type Chunk = () => Promise<{ default: SubjectOverrides }>;

export const LOCALE_CHUNKS: Record<string, Record<string, Chunk>> = {
  es: {
    javascript: () => import('./es/javascript.json'),
    react: () => import('./es/react.json'),
  },
  ru: {
    javascript: () => import('./ru/javascript.json'),
    react: () => import('./ru/react.json'),
  },
};
