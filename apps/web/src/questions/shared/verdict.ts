import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import type { Question } from '@fe-grind/content/types';

export type ViewProps<Q extends Question> = { q: Q; subject: string; onResult: (correct: boolean) => void };

/**
 * Only the first verdict per visit counts, so retrying after seeing the answer
 * can't turn a miss into a pass. Returns a function that reports once.
 */
export function useFirstVerdict(onResult: (correct: boolean) => void) {
  const done = useRef(false);
  return (correct: boolean) => {
    if (done.current) return;
    done.current = true;
    onResult(correct);
  };
}

/** Asks before revealing a solution; the returned check is false if the user backs out. Already-solved questions skip the prompt. */
export function useConfirmReveal() {
  const t = useTranslations('Answer');
  return (solved: boolean) => solved || window.confirm(t('revealConfirm'));
}
