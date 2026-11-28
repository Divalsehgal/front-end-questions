import { loadTreeText } from '@fe-grind/dsa/data';
import { DsaTree } from '../../../screens/Dsa/DsaTree';
import { toMetadata } from '../../../seo';
import { dsaMeta } from '../../../seo/dsaMeta';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(dsaMeta('/dsa/', (await params).locale));

export default async function Page({ params }: Props) {
  return <DsaTree text={await loadTreeText((await params).locale)} />;
}
