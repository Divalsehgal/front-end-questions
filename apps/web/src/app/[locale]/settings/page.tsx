import { pageMeta, toMetadata } from '../../../seo';
import { Settings } from '../ClientPages';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/settings', (await params).locale));

export default function Page() {
  return <Settings />;
}
