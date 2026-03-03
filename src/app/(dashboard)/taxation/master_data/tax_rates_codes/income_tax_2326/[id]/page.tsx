import { Metadata } from 'next';

import ComponentPph2326RatesDetail from '@/components/apps/taxation/master_data/tax_rates_codes/income_tax_2326/component-pph2326-rate-detail';

export const metadata: Metadata = {
  title: 'Tax PPH 2326 Rate Detail',
};

const TaxPph2326RateDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentPph2326RatesDetail id={params.id} />;
};

export default TaxPph2326RateDetailPage;
