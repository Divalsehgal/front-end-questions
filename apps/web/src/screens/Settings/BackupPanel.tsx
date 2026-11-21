import { Button, Card, SectionTitle } from '@fe-grind/ui';
import { Download, Upload } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { importProgress } from '../../state/progress';
import { downloadBackup } from '../../state/storage/backup';
import type { ChangeEvent } from 'react';

/** Download progress as a JSON file, or merge one back in. */
export function BackupPanel() {
  const t = useTranslations('Backup');
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // picking the same file again should still fire change
    if (!file) return;
    try {
      const n = importProgress(await file.text());
      setMessage({ ok: true, text: t('restored', { count: n }) });
    } catch {
      setMessage({ ok: false, text: t('invalid', { file: file.name }) });
    }
  };

  return (
    <>
      <SectionTitle icon={<Download size={14} />}>{t('title')}</SectionTitle>
      <Card className="px-5 py-4 text-sm">
        <p>{t('text')}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={downloadBackup}>
            <Download size={16} aria-hidden /> {t('download')}
          </Button>
          <Button variant="secondary" onClick={() => input.current?.click()}>
            <Upload size={16} aria-hidden /> {t('restore')}
          </Button>
          <input ref={input} type="file" accept="application/json,.json" className="hidden" aria-label={t('file')} onChange={(e) => void restore(e)} />
        </div>
        {message && <output className={message.ok ? 'mt-3 block text-success' : 'mt-3 block text-error'}>{message.text}</output>}
      </Card>
    </>
  );
}
