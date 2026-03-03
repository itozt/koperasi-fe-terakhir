import { Metadata } from 'next';

import ComponentsTaxOffice from '@/components/apps/taxation/master_data/tax_references/tax_office/component-tax-office';

export const metadata: Metadata = {
  title: 'Tax Office',
};

const TaxOfficePage = () => {
  return <ComponentsTaxOffice />;
};

export default TaxOfficePage;
