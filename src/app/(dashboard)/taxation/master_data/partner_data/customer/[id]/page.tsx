import { Metadata } from 'next';

import ComponentVatRatesDetail from '@/components/apps/taxation/master_data/tax_rates_codes/vat_rates/component-vat-rate-detail';

export const metadata: Metadata = {
  title: 'Tax VAT Rate Detail',
};

const TaxVatRatesDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentVatRatesDetail id={params.id} />;
};

export default TaxVatRatesDetailPage;
