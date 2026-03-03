import { Metadata } from 'next';

import ComponentPersonalTaxAllowanceDetail from '@/components/apps/taxation/master_data/tax_rates_codes/personal_tax_allowance/component-personal-tax-allowance-detail';

export const metadata: Metadata = {
  title: 'Personal Tax Allowance Detail',
};

const PersonalTaxAllowanceDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentPersonalTaxAllowanceDetail id={params.id} />;
};

export default PersonalTaxAllowanceDetailPage;
