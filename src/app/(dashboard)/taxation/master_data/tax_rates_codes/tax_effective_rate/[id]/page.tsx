import { Metadata } from 'next';

import ComponentTaxEffectiveRateDetail from '@/components/apps/taxation/master_data/tax_rates_codes/tax_effective_rate/component-tax-effective-rate-detail';

export const metadata: Metadata = {
  title: 'Tax Effective Rate Detail',
};

const TaxEffectiveRateDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxEffectiveRateDetail id={params.id} />;
};

export default TaxEffectiveRateDetailPage;
