import { Metadata } from 'next';

import ComponentDepositTypeCodeDetail from '@/components/apps/taxation/master_data/tax_rates_codes/deposit_type_code/component-deposit-type-code-detail';

export const metadata: Metadata = {
  title: 'Deposit Type Code Detail',
};

const DepositTypeCodeDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentDepositTypeCodeDetail id={params.id} />;
};

export default DepositTypeCodeDetailPage;
