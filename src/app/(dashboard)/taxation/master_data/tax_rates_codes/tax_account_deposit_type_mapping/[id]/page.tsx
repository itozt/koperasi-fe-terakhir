import { Metadata } from 'next';

import ComponentTaxAccountDepositTypeMappingDetail from '@/components/apps/taxation/master_data/tax_rates_codes/tax_account_deposit_type_mapping/component-tax-account-deposit-type-mapping-detail';

export const metadata: Metadata = {
  title: 'Tax Account Deposit Type Mapping Detail',
};

const TaxAccountDepositTypeMappingDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxAccountDepositTypeMappingDetail id={params.id} />;
};

export default TaxAccountDepositTypeMappingDetailPage;
