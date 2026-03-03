import { Metadata } from 'next';

import ComponentTaxpayerBranchDetail from '@/components/apps/taxation/master_data/taxpayer_profile/company_branch/component-company-branch-detail';

export const metadata: Metadata = {
  title: 'Branch Detail',
};

const BranchDetailPage = async (props: { params: Promise<{ id: string }> }) => {
  const params = await props.params;
  return <ComponentTaxpayerBranchDetail id={params.id} />;
};

export default BranchDetailPage;
