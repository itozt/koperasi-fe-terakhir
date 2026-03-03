import { Metadata } from 'next';

import ComponentTaxDocument from '@/components/apps/taxation/master_data/taxpayer_profile/tax_document/component-tax-document';

export const metadata: Metadata = {
  title: 'Tax Document',
};

const TaxDocumentPage = () => {
  return <ComponentTaxDocument />;
};

export default TaxDocumentPage;
