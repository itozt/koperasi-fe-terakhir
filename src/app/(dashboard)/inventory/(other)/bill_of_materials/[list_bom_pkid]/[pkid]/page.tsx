import { Metadata } from 'next';
import React from 'react';

import BillOfMaterialDetail from '@/components/apps/inventory/other/bill_of_materials/component-bill-of-material-detail';

export const metadata: Metadata = {
  title: 'Bill Of Material',
};
const BillOfMaterialDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <BillOfMaterialDetail pkid={params.pkid} />;
};

export default BillOfMaterialDetailPage;
