import { notFound } from 'next/navigation';
import { pageMeta, toMetadata } from '../../../seo';
import { Verify } from '../ClientPages';

// Dev-only content health check: runs every question's checks (see src/screens/Verify).
type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(pageMeta('/verify', (await params).locale));

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <Verify />;
}
