import { Metadata } from 'next';

import ComponentTaxPeriodDetail from '@/components/apps/taxation/master_data/tax_rates_codes/tax_period/component-tax-period-detail';

export const metadata: Metadata = {
  title: 'Tax Period Detail',
};

const TaxPeriodDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxPeriodDetail id={params.id} />;
};

export default TaxPeriodDetailPage;
