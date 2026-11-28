// Translation files, one lazily loaded chunk per locale and subject (shape: SubjectOverrides in ../localize).
// To add one: create ./<locale>/<subject>.json, register it here, and add the locale to
// apps/web/src/i18n/routing.ts. localize.test.ts checks every file against the English bank.
import type { SubjectOverrides } from '../localize';

type Chunk = () => Promise<{ default: SubjectOverrides }>;

export const LOCALE_CHUNKS: Record<string, Record<string, Chunk>> = {
  es: {
    javascript: () => import('./es/javascript.json'),
    typescript: () => import('./es/typescript.json'),
    react: () => import('./es/react.json'),
    nextjs: () => import('./es/nextjs.json'),
    html: () => import('./es/html.json'),
    css: () => import('./es/css.json'),
    dsa: () => import('./es/dsa.json'),
    patterns: () => import('./es/patterns.json'),
    'system-design': () => import('./es/system-design.json'),
    security: () => import('./es/security.json'),
    testing: () => import('./es/testing.json'),
    nodejs: () => import('./es/nodejs.json'),
    'machine-coding': () => import('./es/machine-coding.json'),
  },
  pt: {
    javascript: () => import('./pt/javascript.json'),
    typescript: () => import('./pt/typescript.json'),
    react: () => import('./pt/react.json'),
    nextjs: () => import('./pt/nextjs.json'),
    html: () => import('./pt/html.json'),
    css: () => import('./pt/css.json'),
    dsa: () => import('./pt/dsa.json'),
    patterns: () => import('./pt/patterns.json'),
    'system-design': () => import('./pt/system-design.json'),
    security: () => import('./pt/security.json'),
    testing: () => import('./pt/testing.json'),
    nodejs: () => import('./pt/nodejs.json'),
    'machine-coding': () => import('./pt/machine-coding.json'),
  },
  ru: {
    javascript: () => import('./ru/javascript.json'),
    typescript: () => import('./ru/typescript.json'),
    react: () => import('./ru/react.json'),
    nextjs: () => import('./ru/nextjs.json'),
    html: () => import('./ru/html.json'),
    css: () => import('./ru/css.json'),
    dsa: () => import('./ru/dsa.json'),
    patterns: () => import('./ru/patterns.json'),
    'system-design': () => import('./ru/system-design.json'),
    security: () => import('./ru/security.json'),
    testing: () => import('./ru/testing.json'),
    nodejs: () => import('./ru/nodejs.json'),
    'machine-coding': () => import('./ru/machine-coding.json'),
  },
};
