import { Metadata } from 'next';

import ComponentOutputTaxInvoiceDraft from '@/components/apps/taxation/vat/output_invoice/draft/component-vat-output-draft';

export const metadata: Metadata = {
  title: 'Tax VAT Output Invoice Draft',
};

const TaxVatOutputInvoiceDraftPage = () => {
  return <ComponentOutputTaxInvoiceDraft />;
};

export default TaxVatOutputInvoiceDraftPage;
