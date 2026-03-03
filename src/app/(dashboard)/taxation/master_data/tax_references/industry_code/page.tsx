import { Metadata } from 'next';

import ComponentsIndustryCode from '@/components/apps/taxation/master_data/tax_references/industry_code/component-industry-code';

export const metadata: Metadata = {
  title: 'Company',
};

const CompanyPage = () => {
  return <ComponentsIndustryCode />;
};

export default CompanyPage;
