import { Metadata } from 'next';

import ComponentTaxType from '@/components/apps/taxation/master_data/tax_rates_codes/tax_type/component-tax-type';

export const metadata: Metadata = {
  title: 'Tax Type',
};

const TaxTypePage = () => {
  return <ComponentTaxType />;
};

export default TaxTypePage;
