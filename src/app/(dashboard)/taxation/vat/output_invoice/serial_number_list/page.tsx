import { Metadata } from 'next';

import ComponentInvoiceSerialNumbers from '@/components/apps/taxation/vat/output_invoice/serial_number_list/component-vat-serial-number-list';

export const metadata: Metadata = {
  title: 'Tax VAT Invoice Serial Numbers',
};

const TaxVatInvoiceSerialNumbersPage = () => {
  return <ComponentInvoiceSerialNumbers />;
};

export default TaxVatInvoiceSerialNumbersPage;
