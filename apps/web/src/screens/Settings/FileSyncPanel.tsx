import { Button, Card } from '@fe-grind/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { disconnectFile, isAbort, useFileSync } from '../../state/storage/fileSync';
import { connectProgressFile, reconnectProgressFile } from '../../state/sync';

/** Connect, reconnect or stop syncing progress to a file on disk. */
export function FileSyncPanel() {
  const t = useTranslations('FileSync');
  const { status, name } = useFileSync();
  const [error, setError] = useState('');

  const attempt = async (action: () => Promise<unknown>) => {
    setError('');
    try {
      await action();
    } catch (err) {
      if (!isAbort(err)) setError(t('useFailed'));
    }
  };
  const reconnect = () =>
    attempt(async () => {
      if (!(await reconnectProgressFile())) setError(t('denied'));
    });

  return (
    <Card className="px-5 py-4 text-sm">
      <p>{t(status, { name: name ?? '' })}</p>
      <div className="mt-3 flex flex-wrap gap-2 empty:hidden">
        {status === 'off' && <Button onClick={() => void attempt(connectProgressFile)}>{t('choose')}</Button>}
        {status === 'needs-permission' && <Button onClick={() => void reconnect()}>{t('reconnect', { name: name ?? '' })}</Button>}
        {status === 'error' && <Button onClick={() => void attempt(connectProgressFile)}>{t('chooseAgain')}</Button>}
        {status !== 'off' && status !== 'unsupported' && (
          <Button variant="ghost" onClick={() => void disconnectFile()}>
            {t('stop')}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-error">
          {error}
        </p>
      )}
    </Card>
  );
}
