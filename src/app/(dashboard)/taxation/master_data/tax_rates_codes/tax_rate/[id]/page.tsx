import { Metadata } from 'next';

import ComponentTaxRateDetail from '@/components/apps/taxation/master_data/tax_rates_codes/tax_rate/component-tax-rate-detail';

export const metadata: Metadata = {
  title: 'Tax Rate Detail',
};

const TaxRateDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxRateDetail id={params.id} />;
};

export default TaxRateDetailPage;
