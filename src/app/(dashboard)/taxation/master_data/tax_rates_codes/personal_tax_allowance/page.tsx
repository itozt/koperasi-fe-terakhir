import { Metadata } from 'next';

import ComponentPersonalTaxAllowance from '@/components/apps/taxation/master_data/tax_rates_codes/personal_tax_allowance/component-personal-tax-allowance';

export const metadata: Metadata = {
  title: 'Personal Tax Allowance',
};

const PersonalTaxAllowancePage = () => {
  return <ComponentPersonalTaxAllowance />;
};

export default PersonalTaxAllowancePage;
