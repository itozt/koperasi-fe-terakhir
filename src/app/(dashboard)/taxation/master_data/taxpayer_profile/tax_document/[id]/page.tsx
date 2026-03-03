import { Metadata } from 'next';

import ComponentTaxDocumentDetail from '@/components/apps/taxation/master_data/taxpayer_profile/tax_document/component-tax-document-detail';

export const metadata: Metadata = {
  title: 'Tax Document Detail',
};

const TaxDocumentDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxDocumentDetail id={params.id} />;
};

export default TaxDocumentDetailPage;
