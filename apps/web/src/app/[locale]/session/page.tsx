import { pageMeta, toMetadata } from '../../../seo';
import { SessionSummary } from '../ClientPages';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/session', (await params).locale));

export default function Page() {
  return <SessionSummary />;
}
