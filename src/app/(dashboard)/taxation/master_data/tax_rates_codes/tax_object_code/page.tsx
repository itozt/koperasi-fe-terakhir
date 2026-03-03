import { Metadata } from 'next';

import ComponentTaxObjectCode from '@/components/apps/taxation/master_data/tax_rates_codes/tax_object_code/component-tax-object-code';

export const metadata: Metadata = {
  title: 'Tax Object Code',
};

const TaxObjectCodePage = () => {
  return <ComponentTaxObjectCode />;
};

export default TaxObjectCodePage;
