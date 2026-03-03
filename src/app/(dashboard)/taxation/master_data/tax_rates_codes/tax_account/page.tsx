import { Metadata } from 'next';

import ComponentTaxAccount from '@/components/apps/taxation/master_data/tax_rates_codes/tax_account/component-tax-account';

export const metadata: Metadata = {
  title: 'Tax Account',
};

const TaxAccountPage = () => {
  return <ComponentTaxAccount />;
};

export default TaxAccountPage;
