'use client';
import { ALL, hrefOf, SUBJECTS } from '@fe-grind/content/registry';
import { Button, Card, Chips, Page, PageHeader, ToggleChips } from '@fe-grind/ui';
import { Timer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { useContentText } from '../../content/useContentText';
import { useRouter } from '../../i18n/navigation';
import { KIND_ORDER } from '../../questions/kinds';
import { useProgress } from '../../state/progress';
import { startSession } from '../../state/session';
import { pickRound } from './pickRound';
import type { Kind } from '@fe-grind/content/types';

const SIZES = ['5', '10', '15', '20'] as const;
// Kinds that fit a timed round; machine coding is too long to mix in by default.
const QUICK: Kind[] = ['output', 'quiz', 'flashcard', 'order'];
const MOCK_KINDS = KIND_ORDER.filter((k) => k !== 'code' && k !== 'ui');

export function MockSetup() {
  const t = useTranslations('Mock');
  const tk = useTranslations('Kinds');
  const ct = useContentText();
  const subjectOptions = SUBJECTS.map((s) => ({ value: s.slug, label: ct.subject(s) }));
  const id = useId();
  const progress = useProgress();
  const router = useRouter();
  const [size, setSize] = useState<(typeof SIZES)[number]>('10');
  const [subjects, setSubjects] = useState(SUBJECTS.map((s) => s.slug));
  const [kinds, setKinds] = useState<Kind[]>(QUICK);
  const [withCode, setWithCode] = useState(false);

  const pool = ALL.filter((e) => subjects.includes(e.subject.slug) && kinds.includes(e.q.kind));

  const start = () => {
    const drills = withCode ? ALL.filter((e) => subjects.includes(e.subject.slug) && e.q.kind === 'code') : [];
    const picked = pickRound(pool, progress, Number(size), drills);
    if (!picked.length) return;
    startSession(
      'mock',
      picked.map((e) => e.key),
    );
    router.push(hrefOf(picked[0].key));
  };

  return (
    <Page width="narrow">
      <PageHeader title={t('title')} description={t('description')} />
      <Card className="space-y-6 p-5">
        <div>
          <p id={`${id}-size`} className="mb-2 text-sm font-medium">
            {t('questions')}
          </p>
          <Chips labelledBy={`${id}-size`} value={size} onChange={setSize} options={SIZES.map((n) => ({ value: n, label: n }))} />
        </div>
        <div>
          <p id={`${id}-subjects`} className="mb-2 text-sm font-medium">
            {t('subjects')}
          </p>
          <ToggleChips labelledBy={`${id}-subjects`} options={subjectOptions} selected={subjects} onChange={setSubjects} />
        </div>
        <div>
          <p id={`${id}-kinds`} className="mb-2 text-sm font-medium">
            {t('types')}
          </p>
          <ToggleChips
            labelledBy={`${id}-kinds`}
            options={MOCK_KINDS.map((k) => ({ value: k, label: tk(`${k}Plural`) }))}
            selected={kinds}
            onChange={setKinds}
          />
        </div>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={withCode} onChange={() => setWithCode(!withCode)} className="size-4 accent-brand" />
          <span>{t('withCode')}</span>
        </label>
        <div className="flex items-center gap-3">
          <Button onClick={start} disabled={!pool.length && !withCode}>
            <Timer size={16} aria-hidden /> {t('start')}
          </Button>
          <span className="text-xs text-text-muted" aria-live="polite">
            {t('matching', { count: pool.length })}
          </span>
        </div>
      </Card>
    </Page>
  );
}
