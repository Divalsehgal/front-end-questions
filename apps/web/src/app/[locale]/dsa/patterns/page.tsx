import { DsaPatterns } from '../../../../screens/Dsa/DsaPatterns';
import { toMetadata } from '../../../../seo';
import { dsaMeta } from '../../../../seo/dsaMeta';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(dsaMeta('/dsa/patterns/', (await params).locale));

export default function Page() {
  return <DsaPatterns />;
}
