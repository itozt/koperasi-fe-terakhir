import { Metadata } from 'next';

import ComponentTaxAccountDetail from '@/components/apps/taxation/master_data/tax_rates_codes/tax_account/component-tax-account-detail';

export const metadata: Metadata = {
  title: 'Tax Account Detail',
};

const TaxAccountDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxAccountDetail id={params.id} />;
};

export default TaxAccountDetailPage;
