import { Button, Card, cn, IconButton, PaneResizer, TabPanel, Tabs, type TabItem } from '@fe-grind/ui';
import { CodeEditor, LivePreview } from '@fe-grind/ui/code';
import { Code2, Eye, KeyRound, MonitorPlay, PanelRightClose, PanelRightOpen, Play, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ProjectEditor } from './ProjectEditor';
import type { UiQuestion } from '@fe-grind/content/types';

export type Pane = 'code' | 'preview' | 'reference';

/** Wide enough to show editor and preview side by side, like an online sandbox. */
const SPLIT_QUERY = '(min-width: 1280px)';
function subscribeSplit(onChange: () => void) {
  if (typeof matchMedia !== 'function') return () => undefined;
  const mq = matchMedia(SPLIT_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
const isSplit = () => typeof matchMedia === 'function' && matchMedia(SPLIT_QUERY).matches;

const paneTabs = (
  t: (key: 'code' | 'codePreview' | 'preview' | 'reference') => string,
  split: boolean,
  previewOpen: boolean,
  showReference: boolean,
): TabItem<Pane>[] => [
  { value: 'code', label: split && previewOpen ? t('codePreview') : t('code'), icon: <Code2 size={14} /> },
  ...(split ? [] : [{ value: 'preview' as const, label: t('preview'), icon: <MonitorPlay size={14} /> }]),
  ...(showReference ? [{ value: 'reference' as const, label: t('reference'), icon: <KeyRound size={14} /> }] : []),
];

/** Run state: with auto-run off, the preview keeps the last code you ran (Run or Cmd/Ctrl+Enter). */
function useRun(code: string, showPreview: () => void) {
  const [previewOpen, setPreviewOpen] = useState(true);
  const [autoRun, setAutoRun] = useState(true);
  const [ranCode, setRanCode] = useState(code);
  return {
    previewOpen,
    setPreviewOpen,
    autoRun,
    setAutoRun: (on: boolean) => {
      setAutoRun(on);
      setRanCode(code);
    },
    previewCode: autoRun ? code : ranCode,
    runNow: () => {
      setRanCode(code);
      setPreviewOpen(true);
      showPreview();
    },
  };
}

/** Right-hand side of a machine-coding question: editor, live preview and (once unlocked) the reference. */
export function Workspace({
  q,
  subject,
  code,
  onCode,
  pane,
  onPane,
  showReference,
  canReveal,
  onReveal,
  onReset,
  leading,
}: Readonly<{
  q: UiQuestion;
  subject: string;
  code: string;
  onCode: (v: string) => void;
  pane: Pane;
  onPane: (p: Pane) => void;
  showReference: boolean;
  canReveal: boolean;
  onReveal: () => void;
  onReset: () => void;
  /** Extra controls before the tabs (the problem-panel toggle). */
  leading?: ReactNode;
}>) {
  const t = useTranslations('Ui');
  const tabsId = useId();
  const split = useSyncExternalStore(subscribeSplit, isSplit, () => false);
  const view = split && pane === 'preview' ? 'code' : pane; // side by side, both are on screen
  const ext = q.framework === 'react' ? 'tsx' : 'html';
  const { previewOpen, setPreviewOpen, autoRun, setAutoRun, previewCode, runNow } = useRun(code, () => onPane('preview'));
  const sideBySide = split && previewOpen;
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        {leading}
        <Tabs id={tabsId} label={t('workspace')} value={view} onChange={onPane} tabs={paneTabs(t, split, previewOpen, showReference)} />
        <div className="ml-auto flex flex-wrap items-center gap-1">
          <RunControls
            autoRun={autoRun}
            onAutoRun={setAutoRun}
            onRun={runNow}
            previewOpen={split ? previewOpen : undefined}
            onTogglePreview={() => setPreviewOpen((o) => !o)}
          />
          {canReveal && (
            <Button variant="ghost" onClick={onReveal}>
              <Eye size={14} aria-hidden /> {t('solution')}
            </Button>
          )}
          <Button variant="ghost" onClick={onReset}>
            <RotateCcw size={14} aria-hidden /> {t('startFresh')}
          </Button>
        </div>
      </div>
      <TabPanel id={tabsId} value={view}>
        {/* Panes stay mounted (just hidden) so switching tabs doesn't rebuild the editor or preview. */}
        <div hidden={view === 'reference'} className="h-[75vh] min-h-96">
          <SplitPanes
            sideBySide={sideBySide}
            codeHidden={!split && view !== 'code'}
            previewHidden={split ? !previewOpen : view !== 'preview'}
            code={<AnswerEditor q={q} subject={subject} code={code} onCode={onCode} onRun={runNow} />}
            preview={<LivePreview framework={q.framework} code={previewCode} title={t('previewTitle', { title: q.title })} />}
          />
        </div>
        {showReference && q.solution && (
          <ReferencePane q={q} solution={q.solution} path={`file:///ui-ref-${subject}-${q.id}.${ext}`} hidden={view !== 'reference'} />
        )}
      </TabPanel>
    </Card>
  );
}

/** Editor and preview. Side by side, the editor's right edge drags to share the width between them. */
function SplitPanes({
  sideBySide,
  codeHidden,
  previewHidden,
  code,
  preview,
}: Readonly<{ sideBySide: boolean; codeHidden: boolean; previewHidden: boolean; code: ReactNode; preview: ReactNode }>) {
  const t = useTranslations('Ui');
  const [codeWidth, setCodeWidth] = useState<number | null>(null); // null: half each, until dragged
  return (
    <div className={cn('h-full', sideBySide && 'flex')}>
      <div
        hidden={codeHidden}
        style={sideBySide && codeWidth ? { width: codeWidth } : undefined}
        className={cn('relative h-full min-h-0', sideBySide && 'shrink-0', sideBySide && !codeWidth && 'w-1/2')}
      >
        {code}
        {sideBySide && <PaneResizer edge="right" size={codeWidth ?? undefined} min={320} reserve={280} label={t('resizePanes')} onResize={setCodeWidth} />}
      </div>
      <div hidden={previewHidden} className={cn('h-full min-h-0 min-w-0', sideBySide && 'flex-1 border-l border-line')}>
        {preview}
      </div>
    </div>
  );
}

/** Sandbox run controls: auto-run on edit (or run by hand), and showing / hiding the preview beside the code. */
function RunControls({
  autoRun,
  onAutoRun,
  onRun,
  previewOpen,
  onTogglePreview,
}: Readonly<{ autoRun: boolean; onAutoRun: (on: boolean) => void; onRun: () => void; previewOpen?: boolean; onTogglePreview: () => void }>) {
  const t = useTranslations('Ui');
  return (
    <>
      <label className="flex cursor-pointer items-center gap-1.5 px-2 text-xs text-text-muted">
        <input type="checkbox" role="switch" checked={autoRun} onChange={(e) => onAutoRun(e.target.checked)} className="accent-primary" />
        <span>{t('autoRun')}</span>
      </label>
      {!autoRun && (
        <Button variant="secondary" size="sm" onClick={onRun} title={t('runHint')}>
          <Play size={14} aria-hidden /> {t('run')}
        </Button>
      )}
      {previewOpen !== undefined && (
        <IconButton label={previewOpen ? t('hidePreview') : t('showPreview')} onClick={onTogglePreview} className="border-0 p-1.5">
          {previewOpen ? <PanelRightClose size={16} aria-hidden /> : <PanelRightOpen size={16} aria-hidden />}
        </IconButton>
      )}
    </>
  );
}

/** The unlocked reference: its code above, its preview below. */
function ReferencePane({ q, solution, path, hidden }: Readonly<{ q: UiQuestion; solution: string; path: string; hidden: boolean }>) {
  const t = useTranslations('Ui');
  return (
    <div hidden={hidden} className="grid h-[75vh] grid-rows-2">
      <CodeEditor path={path} label={t('referenceSolution')} value={solution} readOnly className="min-h-0" />
      <div className="min-h-0 border-t border-line">
        <LivePreview framework={q.framework} code={solution} title={t('referencePreview', { title: q.title })} />
      </div>
    </div>
  );
}

/** React answers get a multi-file project; vanilla ones are a single HTML document. */
function AnswerEditor({
  q,
  subject,
  code,
  onCode,
  onRun,
}: Readonly<{ q: UiQuestion; subject: string; code: string; onCode: (v: string) => void; onRun: () => void }>) {
  const t = useTranslations('Ui');
  const label = t('yourCode', { title: q.title });
  if (q.framework === 'react') return <ProjectEditor code={code} onCode={onCode} root={`file:///ui-${subject}-${q.id}`} label={label} onRun={onRun} />;
  return <CodeEditor path={`file:///ui-${subject}-${q.id}.html`} label={label} value={code} onChange={onCode} onRun={onRun} className="h-full" />;
}
