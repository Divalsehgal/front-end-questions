import { Button, Card, Kbd, useModKey } from '@fe-grind/ui';
import { Check, Eye, Lightbulb } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

export function AnswerForm({
  answer,
  onAnswer,
  onCheck,
  onGiveUp,
  onHint,
  lineCount,
  busy,
}: Readonly<{
  answer: string;
  onAnswer: (v: string) => void;
  onCheck: () => void;
  onGiveUp: () => void;
  onHint: () => void;
  lineCount: number | null;
  busy: boolean;
}>) {
  const t = useTranslations('Output');
  const mod = useModKey();
  const id = useId();
  return (
    <Card className="p-4">
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {t('label')}
      </label>
      <p id={`${id}-help`} className="mb-2 text-xs text-text-muted">
        {t.rich('help', { c: (chunks) => <code className="font-mono">{chunks}</code> })}
      </p>
      <textarea
        id={id}
        aria-describedby={`${id}-help`}
        value={answer}
        onChange={(e) => onAnswer(e.target.value)}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && answer.trim()) onCheck();
        }}
        rows={Math.max(4, answer.split('\n').length + 1)}
        spellCheck={false}
        placeholder={'1\n7\nouter undefined'}
        className="w-full resize-y rounded-lg border border-line-strong bg-code p-3 font-mono text-sm leading-6 focus:border-brand"
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button onClick={onCheck} disabled={!answer.trim() || busy}>
          <Check size={16} aria-hidden /> {t('check')}
        </Button>
        <span className="text-xs text-text-muted">
          <Kbd>{mod}</Kbd> <Kbd>Enter</Kbd>
        </span>
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" onClick={onHint} disabled={lineCount !== null}>
            <Lightbulb size={16} aria-hidden /> {lineCount === null ? t('hint') : t('hintLines', { count: lineCount })}
          </Button>
          <Button variant="ghost" onClick={onGiveUp} disabled={busy}>
            <Eye size={16} aria-hidden /> {t('show')}
          </Button>
        </div>
      </div>
    </Card>
  );
}
