import { Metadata } from 'next';

import ComponentTaxOfficeDetail from '@/components/apps/taxation/master_data/tax_references/tax_office/component-tax-office-detail';

export const metadata: Metadata = {
  title: 'Tax Office Detail',
};

const TaxOfficeDetailPage = async (props: {
  params: Promise<{ code: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxOfficeDetail code={params.code} />;
};

export default TaxOfficeDetailPage;
