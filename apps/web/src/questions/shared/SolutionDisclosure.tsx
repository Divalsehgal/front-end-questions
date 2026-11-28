import { CodeBlock } from '@fe-grind/ui/code';
import { useTranslations } from 'next-intl';
import { AnswerDisclosure } from './AnswerDisclosure';

/** A drill's reference solution, collapsed in the page until revealed (see AnswerDisclosure). */
export function SolutionDisclosure({ code, lang, onOpen }: Readonly<{ code?: string; lang?: string; onOpen: () => boolean }>) {
  const t = useTranslations('Answer');
  if (!code) return null;
  return (
    <AnswerDisclosure onOpen={onOpen} label={t('showSolution')}>
      <CodeBlock code={code} lang={lang} />
    </AnswerDisclosure>
  );
}
