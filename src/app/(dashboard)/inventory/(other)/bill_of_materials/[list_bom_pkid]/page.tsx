import { Metadata } from 'next';
import React from 'react';

import ComponentsBillOfMaterial from '@/components/apps/inventory/other/bill_of_materials/component-bill-of-material';

export const metadata: Metadata = {
  title: 'Bill Of Material',
};

const BillOfMaterialPage = async (props: {
  params: Promise<{ list_bom_pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentsBillOfMaterial pkid={params.list_bom_pkid} />;
};

export default BillOfMaterialPage;
