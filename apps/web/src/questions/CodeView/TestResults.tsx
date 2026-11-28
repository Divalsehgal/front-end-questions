import { Button, Card, ResultHeader } from '@fe-grind/ui';
import { Check, KeyRound, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { allPassed, type RunState } from './useCodeRun';

export function TestResults({ run, onCompare }: Readonly<{ run: NonNullable<RunState>; onCompare?: () => void }>) {
  const t = useTranslations('Code');
  const passed = run.results.filter((r) => r.ok).length;
  const ok = allPassed(run);
  let summary = ok ? t('allPassed', { count: passed }) : t('somePassed', { passed, total: run.results.length });
  if (run.fatal) summary = t('couldNotRun');
  return (
    <Card className="overflow-hidden">
      <ResultHeader ok={ok} icon={ok ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />}>
        {summary}
      </ResultHeader>
      {run.fatal && <pre className="px-4 py-3 font-mono text-sm whitespace-pre-wrap text-error">{run.fatal}</pre>}
      <ul aria-label={t('results')}>
        {run.results.map((r) => (
          <li key={r.name} className="border-t border-line px-4 py-2.5 text-sm">
            <div className="flex items-start gap-2">
              {r.ok ? (
                <Check size={16} role="img" aria-label={t('passed')} className="mt-0.5 shrink-0 text-success" />
              ) : (
                <X size={16} role="img" aria-label={t('failed')} className="mt-0.5 shrink-0 text-error" />
              )}
              <span className={r.ok ? '' : 'font-medium'}>{r.name}</span>
            </div>
            {r.error && <pre className="mt-1 ml-6 font-mono text-xs whitespace-pre-wrap text-error">{r.error}</pre>}
          </li>
        ))}
      </ul>
      {run.logs.length > 0 && (
        <div className="border-t border-line bg-code px-4 py-3">
          <p className="mb-1 text-xs font-medium text-text-muted">{t('console')}</p>
          <pre className="max-h-40 overflow-auto font-mono text-xs leading-5">{run.logs.join('\n')}</pre>
        </div>
      )}
      {ok && onCompare && (
        <div className="border-t border-line px-4 py-3">
          <Button variant="secondary" size="sm" onClick={onCompare}>
            <KeyRound size={14} aria-hidden /> {t('compare')}
          </Button>
        </div>
      )}
    </Card>
  );
}
