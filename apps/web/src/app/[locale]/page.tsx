import { Dashboard } from '../../screens/Dashboard';
import { JsonLd, pageMeta, toMetadata } from '../../seo';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/', (await params).locale));

export default async function HomePage({ params }: Props) {
  return (
    <>
      <JsonLd meta={pageMeta('/', (await params).locale)} />
      <Dashboard />
    </>
  );
}
