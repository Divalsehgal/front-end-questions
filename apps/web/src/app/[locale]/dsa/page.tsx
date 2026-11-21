import { DsaTree } from '../../../screens/Dsa/DsaTree';
import { toMetadata } from '../../../seo';
import { dsaMeta } from '../../../seo/dsaMeta';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(dsaMeta('/dsa/', (await params).locale));

export default function Page() {
  return <DsaTree />;
}
