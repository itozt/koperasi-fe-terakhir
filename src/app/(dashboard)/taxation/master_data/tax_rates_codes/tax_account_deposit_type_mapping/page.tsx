import { Metadata } from 'next';

import ComponentTaxAccountDepositTypeMapping from '@/components/apps/taxation/master_data/tax_rates_codes/tax_account_deposit_type_mapping/component-tax-account-deposit-type-mapping';

export const metadata: Metadata = {
  title: 'Tax Account Deposit Type Mapping',
};

const TaxAccountDepositTypeMappingPage = () => {
  return <ComponentTaxAccountDepositTypeMapping />;
};

export default TaxAccountDepositTypeMappingPage;
