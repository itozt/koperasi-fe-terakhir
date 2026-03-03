import { Metadata } from 'next';

import ComponentTaxEffectiveRate from '@/components/apps/taxation/master_data/tax_rates_codes/tax_effective_rate/component-tax-effective-rate';

export const metadata: Metadata = {
  title: 'Tax Effective Rate',
};

const TaxEffectiveRatePage = () => {
  return <ComponentTaxEffectiveRate />;
};

export default TaxEffectiveRatePage;
