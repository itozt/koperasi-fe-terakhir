import { Metadata } from 'next';

import ComponentTaxTypeDetail from '@/components/apps/taxation/master_data/tax_rates_codes/tax_type/component-tax-type-detail';

export const metadata: Metadata = {
  title: 'Tax Type Detail',
};

const TaxTypeDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxTypeDetail id={params.id} />;
};

export default TaxTypeDetailPage;
