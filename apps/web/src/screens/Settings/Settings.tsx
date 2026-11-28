import { Button, Card, Page, PageHeader, SectionTitle, TextField } from '@fe-grind/ui';
import { Database, HardDrive, ShieldCheck, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { updateProfile, useProfile } from '../../state/profile';
import { isPersisted, requestPersistence } from '../../state/storage/persist';
import { BackupPanel } from './BackupPanel';
import { FileSyncPanel } from './FileSyncPanel';

function PersistenceRow() {
  const t = useTranslations('Settings');
  const [persisted, setPersisted] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    void isPersisted().then((p) => live && setPersisted(p));
    return () => {
      live = false;
    };
  }, []);
  const ask = async () => setPersisted(await requestPersistence());

  return (
    <div className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm">
      <ShieldCheck size={18} aria-hidden className={persisted ? 'text-success' : 'text-text-muted'} />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{t(persisted ? 'protected' : 'notProtected')}</p>
        <p className="text-text-muted">{t(persisted ? 'protectedText' : 'notProtectedText')}</p>
      </div>
      {persisted === false && (
        <Button variant="secondary" size="sm" onClick={() => void ask()}>
          {t('ask')}
        </Button>
      )}
    </div>
  );
}

export function Settings() {
  const t = useTranslations('Settings');
  const { name } = useProfile();
  return (
    <Page width="narrow">
      <PageHeader title={t('title')} description={t('description')} />

      <SectionTitle icon={<User size={14} />}>{t('profile')}</SectionTitle>
      <Card className="p-5">
        <TextField
          label={t('name')}
          hint={t('nameHint')}
          value={name}
          onChange={(e) => updateProfile({ name: e.target.value })}
          maxLength={40}
          autoComplete="given-name"
        />
      </Card>

      <SectionTitle icon={<Database size={14} />}>{t('storage')}</SectionTitle>
      <Card>
        <p className="px-5 pt-4 text-sm text-text-muted">{t('storageText')}</p>
        <PersistenceRow />
      </Card>

      <SectionTitle icon={<HardDrive size={14} />}>{t('sync')}</SectionTitle>
      <FileSyncPanel />

      <BackupPanel />
    </Page>
  );
}
