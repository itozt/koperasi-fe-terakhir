import { Metadata } from 'next';

import ComponentTaxObjectCodeDetail from '@/components/apps/taxation/master_data/tax_rates_codes/tax_object_code/component-tax-object-code-detail';

export const metadata: Metadata = {
  title: 'Tax Object Code Detail',
};

const TaxObjectCodeDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxObjectCodeDetail id={params.id} />;
};

export default TaxObjectCodeDetailPage;
