import { DsaDryRun } from '../../../../screens/Dsa/DsaDryRun';
import { toMetadata } from '../../../../seo';
import { dsaMeta } from '../../../../seo/dsaMeta';

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const generateMetadata = async ({ params }: Props) => toMetadata(dsaMeta('/dsa/dry-run/', (await params).locale));

export default function Page() {
  return <DsaDryRun />;
}
