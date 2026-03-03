import { Metadata } from 'next';

import ComponentsCompany from '@/components/apps/taxation/master_data/taxpayer_profile/company/component-company';

export const metadata: Metadata = {
  title: 'Company',
};

const CompanyPage = () => {
  return <ComponentsCompany />;
};

export default CompanyPage;
