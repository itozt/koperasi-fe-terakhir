import { Metadata } from 'next';
import React from 'react';

import ComponentInventoryTransferDetail from '@/components/apps/inventory/inventory_transfers/component-inventory-transfer-detail';

export const metadata: Metadata = {
  title: 'Inventory Transfer',
};
const InventoryTransferDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentInventoryTransferDetail pkid={params.pkid} />;
};

export default InventoryTransferDetailPage;
