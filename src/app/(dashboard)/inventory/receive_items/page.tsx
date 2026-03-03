import { Metadata } from 'next';
import React from 'react';

import ComponentReceiveItems from '@/components/apps/inventory/receive_items/component-receive-items';

export const metadata: Metadata = {
  title: 'Receive Items',
};

const InventoryReceiveItemsPage = () => {
  return <ComponentReceiveItems />;
};

export default InventoryReceiveItemsPage;
