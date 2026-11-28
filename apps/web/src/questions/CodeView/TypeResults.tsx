import { Card, ResultHeader, withStableKeys } from '@fe-grind/ui';
import { ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { TypeIssue } from '@fe-grind/runtime/typecheck';

const issueKey = (issue: TypeIssue) => `${issue.inTypeTests ? 'tests' : 'code'}:${issue.line}:${issue.source}:${issue.shouldFail ?? issue.message}`;

export function TypeResults({ types, typeOnly }: Readonly<{ types: TypeIssue[]; typeOnly: boolean }>) {
  const t = useTranslations('Code');
  let summary = typeOnly ? t('typeTestsPass') : t('typesCorrect');
  if (types.length) summary = t('typeProblems', { count: types.length });
  return (
    <Card className="overflow-hidden">
      <ResultHeader ok={!types.length} icon={<ShieldCheck size={16} aria-hidden />}>
        {summary}
      </ResultHeader>
      <ul aria-label={t('typeProblemsLabel')}>
        {withStableKeys(types, issueKey).map(({ item: issue, key }) => (
          <li key={key} className="border-t border-line px-4 py-2.5 text-sm">
            <p className="mb-1 text-xs text-text-muted">{issue.inTypeTests ? t('typeTest') : t('yourLine', { line: issue.line })}</p>
            <code className="block font-mono text-xs break-all">{issue.source}</code>
            <p className="mt-1">
              {issue.shouldFail
                ? t.rich('shouldFail', { reason: issue.shouldFail, muted: (chunks) => <span className="text-text-muted">{chunks}</span> })
                : issue.message}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
