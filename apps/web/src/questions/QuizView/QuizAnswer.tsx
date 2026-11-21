import { Callout, inline, useHydrated } from '@fe-grind/ui';
import { Prose } from '@fe-grind/ui/code';
import { Check, Lightbulb, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { AnswerDisclosure, shuffle } from '../shared';
import type { QuizQuestion } from '@fe-grind/content/types';

/**
 * The correct option indexes plus the options to show. Shuffled once per visit so you learn the
 * answer, not its position; prerendered HTML (and the hydration pass) keeps the authored order
 * so server and client markup match.
 */
export function useQuizOptions(q: QuizQuestion) {
  const correct = useMemo(() => new Set(Array.isArray(q.answer) ? q.answer : [q.answer]), [q]);
  const hydrated = useHydrated();
  const options = useMemo(() => {
    const all = q.options.map((text, i) => ({ text, correct: correct.has(i) }));
    return hydrated ? shuffle(all) : all;
  }, [q, correct, hydrated]);
  return { correct, options };
}

/** A one-paragraph explanation as "- " bullets, one per sentence or "; " clause; authored blocks (newlines, fences) stay as written. */
export function asBullets(why: string) {
  if (why.includes('\n')) return why;
  const parts = why.split(/(?<=[.!?])\s+(?=[A-Z*`(])|;\s+/).filter(Boolean);
  return parts.length > 1 ? parts.map((p) => `- ${p}`).join('\n') : why;
}

/** The correct option(s) and explanation, in the page but collapsed until revealed. */
export function QuizAnswer({ q, correct, onOpen }: Readonly<{ q: QuizQuestion; correct: Set<number>; onOpen: () => boolean }>) {
  const t = useTranslations('Quiz');
  return (
    <AnswerDisclosure onOpen={onOpen}>
      <p className="font-medium">{t('answer', { multi: String(correct.size > 1) })}</p>
      <ul className="list-disc space-y-1 pl-5">{q.options.flatMap((o, i) => (correct.has(i) ? [<li key={o}>{inline(o)}</li>] : []))}</ul>
      <Prose text={asBullets(q.why)} />
    </AnswerDisclosure>
  );
}

/** The verdict plus the explanation, announced when it appears. */
export function QuizResult({ why, isRight, revealed, multi }: Readonly<{ why: string; isRight: boolean; revealed: boolean; multi: boolean }>) {
  const t = useTranslations('Quiz');
  let title = multi ? t('wrongMulti') : t('wrong');
  if (revealed) title = t('revealed', { multi: String(multi) });
  if (isRight) title = t('correct');
  return (
    <Callout role="status" tone={isRight ? 'success' : 'error'} title={title} icon={isRight ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />}>
      <div className="flex gap-2">
        <Lightbulb size={16} aria-hidden className="mt-1.5 shrink-0 text-brand-strong" />
        <Prose text={asBullets(why)} className="min-w-0 flex-1" />
      </div>
    </Callout>
  );
}
