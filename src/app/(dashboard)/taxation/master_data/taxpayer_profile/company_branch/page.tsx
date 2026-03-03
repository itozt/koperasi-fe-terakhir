import { Metadata } from 'next';

import ComponentsCompanyBranch from '@/components/apps/taxation/master_data/taxpayer_profile/company_branch/component-company-branch';

export const metadata: Metadata = {
  title: 'Company Branch',
};

const CompanyBranchPage = () => {
  return <ComponentsCompanyBranch />;
};

export default CompanyBranchPage;
