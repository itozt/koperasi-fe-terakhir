import { Metadata } from 'next';
import React from 'react';

import WarehouseUnitDetail from '@/components/apps/inventory/master_data/warehouse/component-warehouse-detail';

export const metadata: Metadata = {
  title: 'Unit Detail',
};
const WarehouseDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <WarehouseUnitDetail pkid={params.pkid} />;
};

export default WarehouseDetailPage;
