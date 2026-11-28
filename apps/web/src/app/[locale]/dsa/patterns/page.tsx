import { loadTreeText } from '@fe-grind/dsa/data';
import { DsaPatterns } from '../../../../screens/Dsa/DsaPatterns';
import { toMetadata } from '../../../../seo';
import { dsaMeta } from '../../../../seo/dsaMeta';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(dsaMeta('/dsa/patterns/', (await params).locale));

export default async function Page({ params }: Props) {
  return <DsaPatterns text={await loadTreeText((await params).locale)} />;
}
