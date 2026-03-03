import { Metadata } from 'next';

import ComponentTaxRate from '@/components/apps/taxation/master_data/tax_rates_codes/tax_rate/component-tax-rate';

export const metadata: Metadata = {
  title: 'Tax Period',
};

const TaxRatePage = () => {
  return <ComponentTaxRate />;
};

export default TaxRatePage;
