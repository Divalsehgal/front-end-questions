// The full bank on the server: question meta and JSON-LD need the question bodies.
import '@fe-grind/content/bank';
import { loadSubject } from '@fe-grind/content/loader';
import { ALL, getEntry, hrefOf, keyOf } from '@fe-grind/content/registry';
import { notFound } from 'next/navigation';
import { QuestionPage } from '../../../../../screens/QuestionPage';
import { JsonLd, pageMeta, toMetadata } from '../../../../../seo';

type Props = Readonly<{ params: Promise<{ locale: string; subject: string; id: string }> }>;

const metaFor = async (params: Props['params']) => {
  const { locale, subject, id } = await params;
  await loadSubject(subject, locale); // a translated question's prompt and title
  return pageMeta(hrefOf(keyOf(subject, id)), locale);
};

// Every page is prerendered and an unknown one must 404 before rendering, so blocking costs nothing.
export const instant = false;
export const generateStaticParams = () => ALL.map((e) => ({ subject: e.subject.slug, id: e.q.id }));
export const generateMetadata = async ({ params }: Props) => toMetadata(await metaFor(params));

export default async function Question({ params }: Props) {
  const { subject, id } = await params;
  // Every question is prerendered; an unknown one renders on request and must 404.
  if (!getEntry(keyOf(subject, id))) notFound();
  return (
    <>
      <JsonLd meta={await metaFor(params)} />
      <QuestionPage />
    </>
  );
}
