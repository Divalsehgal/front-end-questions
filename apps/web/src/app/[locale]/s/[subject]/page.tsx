import { loadSubject } from '@fe-grind/content/loader';
import { subjectHref, SUBJECTS } from '@fe-grind/content/registry';
import { notFound } from 'next/navigation';
import { SubjectPage } from '../../../../screens/SubjectPage';
import { JsonLd, pageMeta, toMetadata } from '../../../../seo';

type Props = Readonly<{ params: Promise<{ locale: string; subject: string }> }>;

const metaFor = async (params: Props['params']) => {
  const { locale, subject } = await params;
  await loadSubject(subject, locale); // a translated subject's titles and blurb
  return pageMeta(subjectHref(subject), locale);
};

// Every page is prerendered and an unknown one must 404 before rendering, so blocking costs nothing.
export const instant = false;
export const generateStaticParams = () => SUBJECTS.map((s) => ({ subject: s.slug }));
export const generateMetadata = async ({ params }: Props) => toMetadata(await metaFor(params));

export default async function Subject({ params }: Props) {
  const { subject } = await params;
  // Every subject is prerendered; an unknown one renders on request and must 404.
  if (!SUBJECTS.some((s) => s.slug === subject)) notFound();
  return (
    <>
      <JsonLd meta={await metaFor(params)} />
      <SubjectPage />
    </>
  );
}
