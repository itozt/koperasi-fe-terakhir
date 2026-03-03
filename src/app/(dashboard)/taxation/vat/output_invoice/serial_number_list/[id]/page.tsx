import { Metadata } from 'next';

import ComponentInvoiceSerialNumberDetail from '@/components/apps/taxation/vat/output_invoice/serial_number_list/component-vat-serial-number-list-detail';

export const metadata: Metadata = {
  title: 'Tax VAT Invoice Serial Number Detail',
};

const TaxVatInvoiceSerialNumberDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentInvoiceSerialNumberDetail id={params.id} />;
};

export default TaxVatInvoiceSerialNumberDetailPage;
