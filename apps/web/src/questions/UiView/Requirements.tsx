import { Button, Card, inline, withStableKeys } from '@fe-grind/ui';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

export function Requirements({
  items,
  done,
  onToggle,
  submitted,
  onSubmit,
}: Readonly<{
  items: string[];
  done: Set<number>;
  onToggle: (i: number) => void;
  submitted: boolean;
  onSubmit: () => void;
}>) {
  const t = useTranslations('Ui');
  const id = useId();
  return (
    <Card className="overflow-hidden">
      <p id={id} className="border-b border-line px-4 py-3 text-sm font-semibold">
        {t('requirements', { done: done.size, total: items.length })}
      </p>
      <ul aria-labelledby={id}>
        {withStableKeys(items).map(({ item: r, key }, i) => (
          <li key={key} className="border-b border-line last:border-0">
            <label className="flex w-full cursor-pointer items-start gap-3 px-4 py-2.5 text-sm hover:bg-surface-muted has-disabled:cursor-default">
              <input type="checkbox" checked={done.has(i)} disabled={submitted} onChange={() => onToggle(i)} className="mt-0.5 size-4 shrink-0 accent-brand" />
              <span className={done.has(i) ? 'text-text-muted line-through' : ''}>{inline(r)}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">
        {!submitted ? (
          <>
            <Button onClick={onSubmit} disabled={done.size < items.length}>
              <Check size={16} aria-hidden /> {t('markDone')}
            </Button>
            <span className="text-xs text-text-muted">{t('tickHint')}</span>
          </>
        ) : (
          <output className="flex items-center gap-2 text-sm font-medium text-success">
            <Check size={16} aria-hidden /> {t('done')}
          </output>
        )}
      </div>
    </Card>
  );
}
