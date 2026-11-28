import { pageMeta, toMetadata } from '../../../seo';
import { Review } from '../ClientPages';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/review', (await params).locale));

export default function Page() {
  return <Review />;
}
