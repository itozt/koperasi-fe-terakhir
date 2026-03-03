import { Metadata } from 'next';

import ComponentVatSerialRequest from '@/components/apps/taxation/vat/output_invoice/serial_request/component-vat-serial-request';

export const metadata: Metadata = {
  title: 'Tax VAT Serial Number Requests',
};

export default function VatSerialRequestPage() {
  return <ComponentVatSerialRequest />;
}
