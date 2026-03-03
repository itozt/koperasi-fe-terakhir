import { Metadata } from 'next';
import React from 'react';

import ComponentTransferItems from '@/components/apps/inventory/transfer_items/component-transfer-items';

export const metadata: Metadata = {
  title: 'Inventory Transfers',
};

const InventoryTransfersPage = () => {
  return <ComponentTransferItems />;
};

export default InventoryTransfersPage;
