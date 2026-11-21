'use client';
import { ALL, hrefOf } from '@fe-grind/content/registry';
import { buttonClass, Card, inline, Page, PageHeader, SectionTitle, Stat, useNow } from '@fe-grind/ui';
import { ArrowRight, RotateCcw, Timer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ArchitectureWidget } from '../../architecture/ArchitectureWidget';
import { useContentText } from '../../content/useContentText';
import { Link } from '../../i18n/navigation';
import { useProfile } from '../../state/profile';
import { isDue, useProgress } from '../../state/progress';
import { SubjectStrip } from './SubjectRow';
import { weakTopics } from './weakTopics';

export function Dashboard() {
  const t = useTranslations('Dashboard');
  const ct = useContentText();
  const progress = useProgress();
  const attempted = ALL.filter((e) => progress[e.key]);
  const solved = attempted.filter((e) => progress[e.key].status === 'correct');
  const firstTry = attempted.filter((e) => progress[e.key].firstTry).length;
  const now = useNow(60_000);
  const due = ALL.filter((e) => isDue(progress[e.key], now)).length;
  const nextUp = ALL.find((e) => !progress[e.key]) ?? ALL.find((e) => progress[e.key]?.status === 'wrong');
  const weak = weakTopics(progress);
  const name = useProfile().name.trim();
  const started = attempted.length > 0;
  let greeting = started ? t('keepGoing') : t('start');
  if (name) greeting = started ? t('keepGoingName', { name }) : t('startName', { name });

  return (
    <Page>
      <PageHeader title={greeting} description={t('description')} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat value={`${solved.length} / ${ALL.length}`} label={t('solved')} />
        <Stat value={attempted.length ? `${Math.round((firstTry / attempted.length) * 100)}%` : '–'} label={t('accuracy')} />
        <Stat value={due} label={t('due')} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {nextUp && (
          <Link href={hrefOf(nextUp.key)} className={buttonClass('primary')}>
            {attempted.length ? t('continue') : t('first')} <ArrowRight size={16} aria-hidden />
          </Link>
        )}
        {due > 0 && (
          <Link href="/review" className={buttonClass('secondary')}>
            <RotateCcw size={16} aria-hidden /> {t('review', { count: due })}
          </Link>
        )}
        <Link href="/mock" className={buttonClass('secondary')}>
          <Timer size={16} aria-hidden /> {t('mock')}
        </Link>
      </div>

      <SectionTitle id="subjects">{t('subjects')}</SectionTitle>
      <SubjectStrip progress={progress} labelledBy="subjects" />

      {weak.length > 0 && (
        <>
          <SectionTitle id="weak-topics">{t('weakest')}</SectionTitle>
          <Card>
            <ul className="divide-y divide-line" aria-labelledby="weak-topics">
              {weak.map((w) => (
                <li key={`${w.subject.slug}-${w.topic.slug}`}>
                  <Link href={hrefOf(w.first)} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-surface-muted">
                    <span className="font-medium">{inline(ct.topic(w.subject.slug, w.topic))}</span>
                    <span className="text-text-muted">· {ct.subject(w.subject)}</span>
                    <span className="ml-auto rounded-full bg-error-soft px-2 py-0.5 text-xs font-medium text-error">{t('missed', { count: w.wrong })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      <SectionTitle>{t('underTheHood')}</SectionTitle>
      <ArchitectureWidget />
    </Page>
  );
}
