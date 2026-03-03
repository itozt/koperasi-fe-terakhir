import { Metadata } from 'next';

import ComponentPph21Rates from '@/components/apps/taxation/master_data/tax_rates_codes/income_tax_21/component-pph21-rate';

export const metadata: Metadata = {
  title: 'Tax Pph21 Rate',
};

const TaxPph21RatePage = () => {
  return <ComponentPph21Rates />;
};

export default TaxPph21RatePage;
