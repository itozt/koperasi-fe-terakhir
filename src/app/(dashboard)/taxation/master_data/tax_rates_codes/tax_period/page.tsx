import { Metadata } from 'next';

import ComponentTaxPeriod from '@/components/apps/taxation/master_data/tax_rates_codes/tax_period/component-tax-period';

export const metadata: Metadata = {
  title: 'Tax Period',
};

const TaxPeriodPage = () => {
  return <ComponentTaxPeriod />;
};

export default TaxPeriodPage;
