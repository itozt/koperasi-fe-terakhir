import { Metadata } from 'next';
import React from 'react';

import ComponentInventoryWarehouseDetail from '@/components/apps/inventory/inventory_storages/component-inventory-warehouse-detail';

export const metadata: Metadata = {
  title: 'Inventory Warehouse Detail',
};
const InventoryWarehouseDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentInventoryWarehouseDetail pkid={params.pkid} />;
};

export default InventoryWarehouseDetailPage;
