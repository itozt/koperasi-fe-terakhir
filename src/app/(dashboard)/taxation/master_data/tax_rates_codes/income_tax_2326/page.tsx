import { Metadata } from 'next';

import ComponentPph2326Rates from '@/components/apps/taxation/master_data/tax_rates_codes/income_tax_2326/component-pph2326-rate';

export const metadata: Metadata = {
  title: 'Tax PPH 2326',
};

const TaxPph2326RatePage = () => {
  return <ComponentPph2326Rates />;
};

export default TaxPph2326RatePage;
