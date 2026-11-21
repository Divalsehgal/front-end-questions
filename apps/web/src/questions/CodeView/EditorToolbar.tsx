import { Button, Kbd, useModKey } from '@fe-grind/ui';
import { Eye, Loader2, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function EditorToolbar({
  running,
  typeOnly,
  hasTypeTests,
  canReveal,
  onRun,
  onCheckTypes,
  onReveal,
  onReset,
}: Readonly<{
  running: boolean;
  typeOnly: boolean;
  hasTypeTests: boolean;
  canReveal: boolean;
  onRun: () => void;
  onCheckTypes: () => void;
  onReveal: () => void;
  onReset: () => void;
}>) {
  const t = useTranslations('Code');
  const mod = useModKey();
  let RunIcon = typeOnly ? ShieldCheck : Play;
  if (running) RunIcon = Loader2;
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
      <Button onClick={onRun} disabled={running} aria-busy={running}>
        <RunIcon size={16} aria-hidden className={running ? 'animate-spin' : undefined} /> {typeOnly ? t('checkTypes') : t('runTests')}
      </Button>
      {hasTypeTests && !typeOnly && (
        <Button variant="secondary" onClick={onCheckTypes}>
          <ShieldCheck size={16} aria-hidden /> {t('checkTypes')}
        </Button>
      )}
      <span className="hidden text-xs text-text-muted sm:inline">
        <Kbd>{mod}</Kbd> <Kbd>Enter</Kbd>
      </span>
      <div className="ml-auto flex gap-1">
        {canReveal && (
          <Button variant="ghost" onClick={onReveal}>
            <Eye size={14} aria-hidden /> {t('showSolution')}
          </Button>
        )}
        <Button variant="ghost" onClick={onReset}>
          <RotateCcw size={14} aria-hidden /> {t('startFresh')}
        </Button>
      </div>
    </div>
  );
}
