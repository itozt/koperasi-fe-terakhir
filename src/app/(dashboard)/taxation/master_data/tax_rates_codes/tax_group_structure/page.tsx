import { Metadata } from 'next';

import ComponentTaxGroupStructure from '@/components/apps/taxation/master_data/taxpayer_profile/tax_group_structure/component-tax-group-structure';

export const metadata: Metadata = {
  title: 'Tax Group Structure',
};

const TaxGroupStructurePage = () => {
  return <ComponentTaxGroupStructure />;
};

export default TaxGroupStructurePage;
