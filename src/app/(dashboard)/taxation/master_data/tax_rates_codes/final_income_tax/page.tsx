import { Metadata } from 'next';

import ComponentPphFinalRates from '@/components/apps/taxation/master_data/tax_rates_codes/final_income_tax/component-pph-final-rate';

export const metadata: Metadata = {
  title: 'Tax PPh Final Rate',
};

const TaxPphFinalRatePage = () => {
  return <ComponentPphFinalRates />;
};

export default TaxPphFinalRatePage;
