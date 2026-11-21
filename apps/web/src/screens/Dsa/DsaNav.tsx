'use client';
import { cn } from '@fe-grind/ui/lib';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '../../i18n/navigation';

export const DSA_VIEWS = [
  { href: '/dsa/', label: 'tree' as const },
  { href: '/dsa/patterns/', label: 'patterns' as const },
  { href: '/dsa/drill/', label: 'drill' as const },
  { href: '/dsa/dry-run/', label: 'dryRun' as const },
];

const slash = (p: string) => (p.endsWith('/') ? p : `${p}/`);

/** The four DSA views as links: same place on every view, so switching never moves the page. */
export function DsaNav() {
  const tx = useTranslations('Dsa');
  const path = slash(usePathname());
  return (
    <nav aria-label={tx('views')} className="flex w-fit gap-0.5 rounded-lg bg-surface-muted p-1">
      {DSA_VIEWS.map((v) => {
        const on = path === v.href;
        return (
          <Link
            key={v.href}
            href={v.href}
            aria-current={on ? 'page' : undefined}
            className={cn(
              'rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors',
              on ? 'bg-surface text-text-main shadow-sm' : 'text-text-muted hover:text-text-main',
            )}
          >
            {tx(v.label)}
          </Link>
        );
      })}
    </nav>
  );
}
