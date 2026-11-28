'use client';
import { getEntry, hrefOf } from '@fe-grind/content/registry';
import { Button, Card, inline, List, Page, PageHeader, useNow } from '@fe-grind/ui';
import { Redirect } from '@fe-grind/ui/lib/Redirect';
import { Check, Minus, RotateCcw, Timer, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useContentText } from '../../content/useContentText';
import { Link, useRouter } from '../../i18n/navigation';
import { endSession, startSession, useSession } from '../../state/session';

function ResultIcon({ result }: Readonly<{ result?: boolean }>) {
  const t = useTranslations('Summary');
  if (result === true) return <Check size={16} role="img" aria-label={t('correct')} className="shrink-0 text-success" />;
  if (result === false) return <X size={16} role="img" aria-label={t('missed')} className="shrink-0 text-error" />;
  return <Minus size={16} role="img" aria-label={t('notAnswered')} className="shrink-0 text-text-muted" />;
}

export function SessionSummary() {
  const t = useTranslations('Summary');
  const ct = useContentText();
  const session = useSession();
  const router = useRouter();
  const now = useNow();
  // Where "New round" / "Back to dashboard" is heading: once the session is cleared this
  // page would otherwise redirect to the dashboard before the navigation lands.
  const [leavingTo, setLeavingTo] = useState<string | null>(null);
  if (!session) return <Redirect to={leavingTo ?? '/'} />;

  const right = Object.values(session.results).filter(Boolean).length;
  const missed = session.keys.filter((k) => session.results[k] === false);
  const mins = Math.max(0, Math.round((now - session.startedAt) / 60000));

  return (
    <Page width="narrow">
      <PageHeader title={session.kind === 'mock' ? t('mockDone') : t('reviewDone')} />
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-5">
          <p className="text-3xl font-semibold">
            {right} <span className="text-lg text-text-muted">/ {session.keys.length}</span>
          </p>
          <p className="text-sm text-text-muted">{t('firstTry')}</p>
        </Card>
        <Card className="p-5">
          <p className="flex items-center gap-2 text-3xl font-semibold">
            <Timer aria-hidden className="text-brand-strong" /> {t('minutes', { count: mins })}
          </p>
          <p className="text-sm text-text-muted">{t('totalTime')}</p>
        </Card>
      </div>

      <Card className="mt-6">
        <List label={t('questions')}>
          {session.keys.map((k) => {
            const e = getEntry(k);
            if (!e) return null;
            return (
              <li key={k}>
                <Link href={hrefOf(k)} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-surface-muted">
                  <ResultIcon result={session.results[k]} />
                  <span className="min-w-0 flex-1 truncate">{inline(ct.question(k, e.q.title))}</span>
                  <span className="shrink-0 text-xs text-text-muted">{ct.subject(e.subject)}</span>
                </Link>
              </li>
            );
          })}
        </List>
      </Card>

      <div className="mt-6 flex flex-wrap gap-3">
        {missed.length > 0 && (
          <Button
            onClick={() => {
              startSession('review', missed);
              router.push(hrefOf(missed[0]));
            }}
          >
            <RotateCcw size={16} aria-hidden /> {t('retry', { count: missed.length })}
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={() => {
            const to = session.kind === 'mock' ? '/mock' : '/';
            setLeavingTo(to);
            endSession();
            router.push(to);
          }}
        >
          {session.kind === 'mock' ? t('newRound') : t('back')}
        </Button>
      </div>
    </Page>
  );
}
