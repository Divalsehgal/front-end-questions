'use client';

import { Page, PageHeader } from '@fe-grind/ui';
import { useTranslations } from 'next-intl';
import { DsaNav } from '../../../screens/Dsa/DsaNav';
import type { ReactNode } from 'react';

export default function DsaLayout({ children }: Readonly<{ children: ReactNode }>) {
  const t = useTranslations('Dsa');
  return (
    <Page width="wide">
      <PageHeader title={t('title')} description={t('description')} />
      <div className="mb-6">
        <DsaNav />
      </div>
      {children}
    </Page>
  );
}
