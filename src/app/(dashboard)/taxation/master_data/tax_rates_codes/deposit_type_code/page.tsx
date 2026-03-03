import { Metadata } from 'next';

import ComponentDepositTypeCode from '@/components/apps/taxation/master_data/tax_rates_codes/deposit_type_code/component-deposit-type-code';

export const metadata: Metadata = {
  title: 'Deposit Type Code',
};

const DepositTypeCodePage = () => {
  return <ComponentDepositTypeCode />;
};

export default DepositTypeCodePage;
