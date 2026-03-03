import { Metadata } from 'next';

import ComponentTaxSettingDetail from '@/components/apps/taxation/master_data/taxpayer_profile/tax_setting/component-tax-setting-detail';

export const metadata: Metadata = {
  title: 'Tax Setting Detail',
};

const TaxSettingDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxSettingDetail id={params.id} />;
};

export default TaxSettingDetailPage;
