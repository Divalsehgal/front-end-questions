import { Page, PageHeader, SectionTitle } from '@fe-grind/ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { AUTHOR, AUTHOR_PROFILES, JsonLd, pageMeta, REPO_URL, SITE_NAME, siteDates, siteFaq, toMetadata, type Translate } from '../../../seo';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/about', (await params).locale));

const link = 'font-medium text-brand-strong underline underline-offset-2';

export default async function AboutPage({ params }: Props) {
  const t = await getTranslations('About');
  const { modified } = siteDates();
  return (
    <Page width="narrow">
      <JsonLd meta={pageMeta('/about', (await params).locale)} />
      <PageHeader title={t('title', { site: SITE_NAME })} description={t('description')} />
      <div className="space-y-4 text-sm leading-6 text-text-muted">
        <p>
          {t.rich('intro', {
            site: SITE_NAME,
            name: AUTHOR,
            author: (chunks) => (
              <a href={AUTHOR_PROFILES[0]} className={link} rel="author">
                {chunks}
              </a>
            ),
            repo: (chunks) => (
              <a href={REPO_URL} className={link}>
                {chunks}
              </a>
            ),
          })}
        </p>
        <p>
          {t.rich('issue', {
            issue: (chunks) => (
              <a href={`${REPO_URL}/issues`} className={link}>
                {chunks}
              </a>
            ),
          })}
        </p>
        {modified && (
          <p>
            {t.rich('updated', {
              date: new Date(modified).toLocaleDateString(await getLocale(), { dateStyle: 'long', timeZone: 'UTC' }),
              time: (chunks) => <time dateTime={modified}>{chunks}</time>,
            })}
          </p>
        )}
      </div>

      <div>
        <SectionTitle id="faq">{t('faq')}</SectionTitle>
        <dl className="space-y-5 text-sm leading-6">
          {siteFaq((await getTranslations()) as unknown as Translate).map((f) => (
            <div key={f.q}>
              <dt className="font-semibold text-text-main">{f.q}</dt>
              <dd className="mt-1 text-text-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Page>
  );
}
