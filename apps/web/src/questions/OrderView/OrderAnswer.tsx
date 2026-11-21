import { Callout, inline } from '@fe-grind/ui';
import { Prose } from '@fe-grind/ui/code';
import { Lightbulb } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AnswerDisclosure } from '../shared';
import type { OrderQuestion } from '@fe-grind/content/types';

function CorrectOrder({ items }: Readonly<{ items: string[] }>) {
  return (
    <ol className="list-decimal space-y-1 pl-5">
      {items.map((x) => (
        <li key={x}>{inline(x)}</li>
      ))}
    </ol>
  );
}

/** The correct order and explanation, in the page but collapsed until revealed. */
export function OrderAnswer({ q, onOpen }: Readonly<{ q: OrderQuestion; onOpen: () => boolean }>) {
  const t = useTranslations('Order');
  return (
    <AnswerDisclosure onOpen={onOpen}>
      <p className="font-medium">{t('answer')}</p>
      <CorrectOrder items={q.items} />
      <Prose text={q.why} />
    </AnswerDisclosure>
  );
}

/** After checking (or revealing): the correct order when it differs, then the verdict and explanation. */
export function OrderResult({ q, allRight, revealed }: Readonly<{ q: OrderQuestion; allRight: boolean; revealed: boolean }>) {
  const t = useTranslations('Order');
  let title = revealed ? t('revealed') : t('wrong');
  if (allRight) title = t('right');
  return (
    <>
      {!allRight && (
        <Callout tone="neutral" title={t('correctOrder')}>
          <CorrectOrder items={q.items} />
        </Callout>
      )}
      <Callout role="status" tone={allRight ? 'success' : 'error'} title={title} icon={<Lightbulb size={16} aria-hidden />}>
        <Prose text={q.why} />
      </Callout>
    </>
  );
}
