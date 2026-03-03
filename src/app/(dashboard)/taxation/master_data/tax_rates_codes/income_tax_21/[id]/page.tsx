import { Metadata } from 'next';

import ComponentPph21RatesDetail from '@/components/apps/taxation/master_data/tax_rates_codes/income_tax_21/component-pph21-rate-detail';

export const metadata: Metadata = {
  title: 'Tax PPH21 Rate Detail',
};

const TaxPph21RateDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentPph21RatesDetail id={params.id} />;
};

export default TaxPph21RateDetailPage;
