import { Metadata } from 'next';

import ComponentTaxSetting from '@/components/apps/taxation/master_data/taxpayer_profile/tax_setting/component-tax-setting';

export const metadata: Metadata = {
  title: 'Tax Setting',
};

const TaxSettingPage = () => {
  return <ComponentTaxSetting />;
};

export default TaxSettingPage;
