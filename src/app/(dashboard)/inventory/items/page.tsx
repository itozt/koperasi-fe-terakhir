import { Metadata } from 'next';

import ComponentsInventoryItems from '@/components/apps/inventory/inventory_items/component-inventory-items';

export const metadata: Metadata = {
  title: 'Barang',
};

const AllItemsPage = () => {
  return <ComponentsInventoryItems />;
};

export default AllItemsPage;
