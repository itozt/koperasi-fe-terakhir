import { Metadata } from 'next';

import ComponentTaxPayerDetail from '@/components/apps/taxation/master_data/taxpayer_profile/company/component-company-detail';

export const metadata: Metadata = {
  title: 'Tax Office Detail',
};

const TaxPayerDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxPayerDetail id={params.id} />;
};

export default TaxPayerDetailPage;
