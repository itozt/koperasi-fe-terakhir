import { Metadata } from 'next';

import ComponentVatRates from '@/components/apps/taxation/master_data/tax_rates_codes/vat_rates/component-vat-rate';

export const metadata: Metadata = {
  title: 'Tax VAT Rates',
};

const TaxVatRatesPage = () => {
  return <ComponentVatRates />;
};

export default TaxVatRatesPage;
