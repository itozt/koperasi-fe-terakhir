import { Metadata } from 'next';

import ComponentInvoiceSerialRangeDetail from '@/components/apps/taxation/vat/output_invoice/serial_ranges/component-vat-serial-ranges-detail';

export const metadata: Metadata = {
  title: 'Tax VAT Invoice Serial Range Detail',
};

const TaxVatInvoiceSerialRangeDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentInvoiceSerialRangeDetail id={params.id} />;
};

export default TaxVatInvoiceSerialRangeDetailPage;
