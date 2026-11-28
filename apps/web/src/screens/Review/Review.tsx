'use client';
import { hrefOf } from '@fe-grind/content/registry';
import { Button, Card, EmptyState, inline, List, Page, PageHeader, SectionTitle, StatusDot, useNow } from '@fe-grind/ui';
import { CalendarClock, PartyPopper, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useContentText } from '../../content/useContentText';
import { Link, useRouter } from '../../i18n/navigation';
import { KIND_META } from '../../questions/kinds';
import { resetProgress, useProgress } from '../../state/progress';
import { startSession } from '../../state/session';
import { reviewSchedule } from './schedule';

export function Review() {
  const t = useTranslations('Review');
  const ct = useContentText();
  const progress = useProgress();
  const router = useRouter();
  const now = useNow(60_000);
  const { due, buckets } = reviewSchedule(progress, now);

  const start = () => {
    startSession(
      'review',
      due.map((e) => e.key),
    );
    router.push(hrefOf(due[0].key));
  };

  return (
    <Page width="narrow">
      <PageHeader title={t('title')} description={t('description')} />

      {due.length ? (
        <Card className="overflow-hidden">
          <div className="flex items-center gap-4 px-5 py-4">
            <p className="font-semibold">{t('dueNow', { count: due.length })}</p>
            <Button className="ml-auto" onClick={start}>
              <RotateCcw size={16} aria-hidden /> {t('start')}
            </Button>
          </div>
          <div className="border-t border-line">
            <List label={t('dueList')}>
              {due.map((e) => {
                const Icon = KIND_META[e.q.kind].icon;
                return (
                  <li key={e.key}>
                    <Link href={hrefOf(e.key)} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-surface-muted">
                      <StatusDot attempt={progress[e.key]} />
                      <Icon size={14} aria-hidden className="shrink-0 text-text-muted" />
                      <span className="min-w-0 flex-1 truncate">{inline(ct.question(e.key, e.q.title))}</span>
                      <span className="shrink-0 text-xs text-text-muted">{ct.subject(e.subject)}</span>
                    </Link>
                  </li>
                );
              })}
            </List>
          </div>
        </Card>
      ) : (
        <EmptyState icon={<PartyPopper />} title={t('caughtUp')}>
          {t('caughtUpText')}
        </EmptyState>
      )}

      <SectionTitle icon={<CalendarClock size={14} />}>{t('comingUp')}</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        {buckets.map((b) => (
          <Card key={b.label} className="p-4">
            <p className="text-xl font-semibold">{b.n}</p>
            <p className="text-xs text-text-muted">{t(b.label)}</p>
          </Card>
        ))}
      </div>

      <div className="mt-10 border-t border-line pt-6">
        <Button
          variant="ghost"
          onClick={() => {
            if (window.confirm(t('resetConfirm'))) resetProgress();
          }}
        >
          {t('reset')}
        </Button>
      </div>
    </Page>
  );
}
