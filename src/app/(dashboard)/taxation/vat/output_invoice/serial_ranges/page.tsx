import { Metadata } from 'next';

import ComponentInvoiceSerialRanges from '@/components/apps/taxation/vat/output_invoice/serial_ranges/component-vat-serial-ranges';

export const metadata: Metadata = {
  title: 'Tax VAT Invoice Serial Ranges',
};

const TaxVatInvoiceSerialRangesPage = () => {
  return <ComponentInvoiceSerialRanges />;
};

export default TaxVatInvoiceSerialRangesPage;
