import { toMetadata } from '../../../../seo';
import { dsaMeta } from '../../../../seo/dsaMeta';
import { DsaDrill } from '../../ClientPages';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(dsaMeta('/dsa/drill/', (await params).locale));

export default function Page() {
  return <DsaDrill />;
}
