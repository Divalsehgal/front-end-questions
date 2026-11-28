import { pageMeta, toMetadata } from '../../../seo';
import { Architecture } from '../ClientPages';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/architecture', (await params).locale));

export default function Page() {
  return <Architecture />;
}
