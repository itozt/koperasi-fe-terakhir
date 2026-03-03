import { Metadata } from 'next';

import ComponentTaxGroupStructureDetail from '@/components/apps/taxation/master_data/taxpayer_profile/tax_group_structure/component-tax-group-structure-detail';

export const metadata: Metadata = {
  title: 'Tax Group Structure Detail',
};

const TaxGroupStructureDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentTaxGroupStructureDetail id={params.id} />;
};

export default TaxGroupStructureDetailPage;
