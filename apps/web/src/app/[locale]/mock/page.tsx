import { pageMeta, toMetadata } from '../../../seo';
import { MockSetup } from '../ClientPages';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/mock', (await params).locale));

export default function Page() {
  return <MockSetup />;
}
