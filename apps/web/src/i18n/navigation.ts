import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// Locale-aware Link and router: hrefs stay "/review" and gain the /<locale> prefix outside English.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
