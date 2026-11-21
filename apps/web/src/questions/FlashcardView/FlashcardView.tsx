import { Button, Callout, Card, inline, Kbd } from '@fe-grind/ui';
import { CodeBlock, Prose } from '@fe-grind/ui/code';
import { Check, Eye, Repeat2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { AnswerDisclosure, useFirstVerdict, useShortcuts, type ViewProps } from '../shared';
import type { FlashcardQuestion } from '@fe-grind/content/types';

export function FlashcardView({ q, onResult }: Readonly<ViewProps<FlashcardQuestion>>) {
  const t = useTranslations('Flashcard');
  const [revealed, setRevealed] = useState(false);
  const [rated, setRated] = useState<boolean | null>(null);
  const verdict = useFirstVerdict(onResult);

  const rate = (knew: boolean) => {
    setRated(knew);
    verdict(knew);
  };

  useShortcuts((e) => {
    if (!revealed && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      setRevealed(true);
    } else if (revealed && rated === null && (e.key === '1' || e.key === '2')) {
      rate(e.key === '1');
    }
  });

  return (
    <div className="space-y-5">
      <Card className="p-6">
        <p className="mb-2 flex items-center gap-2 text-sm font-medium text-text-muted">
          <Repeat2 size={14} aria-hidden /> {t('recall')}
        </p>
        <p className="text-lg leading-8 font-medium">{inline(q.front)}</p>
        {q.code && (
          <div className="mt-4">
            <CodeBlock code={q.code} />
          </div>
        )}
      </Card>

      {!revealed ? (
        <>
          <div className="flex items-center gap-3">
            <Button onClick={() => setRevealed(true)}>
              <Eye size={16} aria-hidden /> {t('reveal')}
            </Button>
            <span className="text-xs text-text-muted">{t.rich('revealKey', { k: (chunks) => <Kbd>{chunks}</Kbd> })}</span>
          </div>
          {/* Same as "Reveal answer" (you rate yourself next); here so the answer is in the page's HTML. */}
          <AnswerDisclosure
            onOpen={() => {
              setRevealed(true);
              return true;
            }}
          >
            <Prose text={q.back} />
          </AnswerDisclosure>
        </>
      ) : (
        <>
          <section aria-label={t('answer')} className="rounded-lg border border-brand/40 bg-surface p-6">
            <Prose text={q.back} />
          </section>
          {rated === null ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium">{t('prompt')}</span>
              <Button variant="success" onClick={() => rate(true)}>
                <Check size={16} aria-hidden /> {t('knew')}
              </Button>
              <Button variant="secondary" onClick={() => rate(false)}>
                <X size={16} aria-hidden /> {t('notReally')}
              </Button>
              <span className="text-xs text-text-muted">
                <Kbd>1</Kbd> / <Kbd>2</Kbd>
              </span>
            </div>
          ) : (
            <Callout role="status" tone={rated ? 'success' : 'warn'}>
              {rated ? t('knewText') : t('missedText')}
            </Callout>
          )}
        </>
      )}
    </div>
  );
}
