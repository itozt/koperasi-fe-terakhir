import { Metadata } from 'next';

import ComponentPrint from '@/components/apps/taxation/vat/output_invoice/print/component-print';

export const metadata: Metadata = {
  title: 'Tax VAT Print',
};

const TaxVatPrintPage = () => {
  return <ComponentPrint />;
};

export default TaxVatPrintPage;
