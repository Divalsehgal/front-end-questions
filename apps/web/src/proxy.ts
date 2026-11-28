import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Serves English pages at / by rewriting to /en internally; skips Next internals and files (anything with a dot).
export default createMiddleware(routing);

// Next reads the matcher statically, so it must stay a plain string literal.
// eslint-disable-next-line unicorn/prefer-string-raw
export const config = { matcher: '/((?!_next|_vercel|.*\\..*).*)' };
