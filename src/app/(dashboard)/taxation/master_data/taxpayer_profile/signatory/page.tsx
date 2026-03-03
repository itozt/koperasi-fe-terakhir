import { Metadata } from 'next';

import ComponentsSignatory from '@/components/apps/taxation/master_data/taxpayer_profile/signatory/component-signatory';

export const metadata: Metadata = {
  title: 'Tax Signatory',
};

const SignatoryPage = () => {
  return <ComponentsSignatory />;
};

export default SignatoryPage;
