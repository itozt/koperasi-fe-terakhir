import { Metadata } from 'next';

import ComponentOutputTaxInvoiceDetail from '@/components/apps/taxation/vat/output_invoice/draft/component-vat-output-draft-detail';

export const metadata: Metadata = {
  title: 'Tax VAT Output Invoice Draft Detail',
};

const TaxVatOutputInvoiceDraftDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentOutputTaxInvoiceDetail id={params.id} />;
};

export default TaxVatOutputInvoiceDraftDetailPage;
