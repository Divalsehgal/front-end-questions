'use client';
import { ALL, subjectHref, SUBJECTS } from '@fe-grind/content/registry';
import { SubjectIcon } from '@fe-grind/ui/icons';
import { Kbd } from '@fe-grind/ui/Kbd';
import { cn, useModKey, useNow } from '@fe-grind/ui/lib';
import { toggleTheme, useTheme } from '@fe-grind/ui/theme';
import { Info, Languages, LayoutDashboard, Moon, Network, Search, PanelLeftClose, RotateCcw, Settings, Sun, Timer, Zap } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useContentText } from '../../content/useContentText';
import { Link, usePathname } from '../../i18n/navigation';
import { LOCALE_NAMES, routing } from '../../i18n/routing';
import { isDue, useProgress } from '../../state/progress';
import { setSidebarCollapsed, useSidebar } from '../../state/sidebar';
import { SidebarResizer } from './SidebarResizer';
import type { ComponentProps, CSSProperties } from 'react';

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-brand-soft text-brand-strong' : 'text-text-muted hover:bg-surface-muted hover:text-text-main',
  );

const trim = (path: string) => (path.endsWith('/') ? path.slice(0, -1) : path);

/** A link that knows when it points at the current page (or, unless `end`, one under it). */
function NavLink({
  to,
  end,
  className,
  ...rest
}: Readonly<Omit<ComponentProps<'a'>, 'className' | 'href'> & { to: string; end?: boolean; className: string | ((state: { isActive: boolean }) => string) }>) {
  const path = trim(usePathname());
  const target = trim(to);
  const isActive = path === target || (!end && target !== '' && path.startsWith(`${target}/`));
  return (
    <Link {...rest} href={to} className={typeof className === 'function' ? className({ isActive }) : className} aria-current={isActive ? 'page' : undefined} />
  );
}

function ThemeToggle() {
  const t = useTranslations('Nav');
  const dark = useTheme() === 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="rounded-lg p-1.5 text-text-muted hover:bg-surface-muted hover:text-text-main"
      aria-label={t(dark ? 'themeLight' : 'themeDark')}
    >
      {dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
    </button>
  );
}

/** The same page in each other language. shortcut: one link per locale; past three, use a menu. */
function LanguageSwitch() {
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const locale = useLocale();
  return (
    <span role="group" aria-label={t('language')} className="flex items-center text-text-muted">
      <Languages size={16} aria-hidden className="mx-1" />
      {routing.locales
        .filter((l) => l !== locale)
        .map((other) => (
          <Link
            key={other}
            href={pathname}
            locale={other}
            hrefLang={other}
            lang={other}
            title={LOCALE_NAMES[other]}
            aria-label={LOCALE_NAMES[other]}
            className="rounded-lg px-1 py-1.5 text-xs font-medium hover:bg-surface-muted hover:text-text-main"
          >
            <span aria-hidden>{other.toUpperCase()}</span>
          </Link>
        ))}
    </span>
  );
}

function SubjectLinks() {
  const t = useTranslations('Nav');
  const progress = useProgress();
  const ct = useContentText();
  return SUBJECTS.map((s) => {
    const keys = ALL.filter((e) => e.subject.slug === s.slug);
    const solved = keys.filter((e) => progress[e.key]?.status === 'correct').length;
    return (
      <NavLink key={s.slug} to={subjectHref(s.slug)} className={navClass}>
        <SubjectIcon name={s.icon} size={16} className="shrink-0" />
        <span className="truncate whitespace-nowrap">{ct.subject(s)}</span>
        <span className="ml-auto hidden shrink-0 text-xs text-text-muted tabular-nums md:inline">
          {solved}/{keys.length}
          <span className="sr-only"> {t('solvedSr')}</span>
        </span>
      </NavLink>
    );
  });
}

export function Sidebar({ onSearch }: Readonly<{ onSearch: () => void }>) {
  const t = useTranslations('Nav');
  const mod = useModKey();
  const progress = useProgress();
  const { width, collapsed } = useSidebar();
  const now = useNow(60_000);
  const due = ALL.filter((e) => isDue(progress[e.key], now)).length;
  return (
    <header
      style={{ '--sidebar-w': `${width}px` } as CSSProperties}
      className={cn(
        'relative flex shrink-0 flex-col border-b border-line bg-surface md:sticky md:top-0 md:h-screen md:w-(--sidebar-w) md:border-r md:border-b-0',
        collapsed && 'md:hidden',
      )}
    >
      {/* Must fit SIDEBAR_MIN: the name gives way before the buttons cross the sidebar's edge. */}
      <div className="flex items-center justify-between gap-2 px-4 py-4">
        <NavLink to="/" className="flex min-w-0 items-center gap-2 text-base font-semibold">
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-on-primary">
            <Zap size={16} />
          </span>
          <span className="truncate tracking-tight whitespace-nowrap">{t('brand')}</span>
        </NavLink>
        <div className="flex shrink-0 items-center gap-0.5">
          <LanguageSwitch />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setSidebarCollapsed(true)}
            className="hidden rounded-lg p-1.5 text-text-muted hover:bg-surface-muted hover:text-text-main md:block"
            aria-label={t('hideSidebar')}
            title={t('hideSidebarHint', { key: `${mod}+B` })}
          >
            <PanelLeftClose size={16} aria-hidden />
          </button>
        </div>
      </div>

      <nav aria-label={t('label')} className="flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] md:flex-col md:overflow-y-auto">
        <button type="button" onClick={onSearch} aria-keyshortcuts="Meta+K Control+K" className={navClass({ isActive: false })}>
          <Search size={16} aria-hidden /> <span className="whitespace-nowrap">{t('search')}</span>
          <span className="ml-auto hidden md:inline">
            <Kbd>{mod}+K</Kbd>
          </span>
        </button>
        <NavLink to="/" end className={navClass}>
          <LayoutDashboard size={16} aria-hidden /> <span className="whitespace-nowrap">{t('dashboard')}</span>
        </NavLink>
        <NavLink to="/review" className={navClass}>
          <RotateCcw size={16} aria-hidden /> <span className="whitespace-nowrap">{t('review')}</span>
          {due > 0 && (
            <span className="ml-auto rounded-full bg-error px-2 py-0.5 text-[11px] font-semibold text-on-status">
              {due}
              <span className="sr-only"> {t('dueSr')}</span>
            </span>
          )}
        </NavLink>
        <NavLink to="/mock" className={navClass}>
          <Timer size={16} aria-hidden /> <span className="whitespace-nowrap">{t('mock')}</span>
        </NavLink>
        <NavLink to="/dsa/" className={navClass}>
          <Network size={16} aria-hidden /> <span className="whitespace-nowrap">{t('dsa')}</span>
        </NavLink>
        <NavLink to="/about" className={navClass}>
          <Info size={16} aria-hidden /> <span className="whitespace-nowrap">{t('about')}</span>
        </NavLink>
        <NavLink to="/settings" className={navClass}>
          <Settings size={16} aria-hidden /> <span className="whitespace-nowrap">{t('settings')}</span>
        </NavLink>

        <p className="mt-6 mb-1 hidden px-3 text-xs font-medium text-text-muted md:block">{t('subjects')}</p>
        <SubjectLinks />
      </nav>
      <SidebarResizer />
    </header>
  );
}
