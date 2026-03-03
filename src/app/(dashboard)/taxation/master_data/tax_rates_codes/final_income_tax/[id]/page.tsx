import { Metadata } from 'next';

import ComponentPphFinalRatesDetail from '@/components/apps/taxation/master_data/tax_rates_codes/final_income_tax/component-pph-final-rate-detail';

export const metadata: Metadata = {
  title: 'Tax PPh Final Rate Detail',
};

const TaxPpphFinalRateDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentPphFinalRatesDetail id={params.id} />;
};

export default TaxPpphFinalRateDetailPage;
