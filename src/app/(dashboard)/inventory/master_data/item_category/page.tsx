import { Metadata } from 'next';
import React from 'react';

import ComponentItemCategory from '@/components/apps/inventory/item_category/component-item-category';

export const metadata: Metadata = {
  title: 'Kategori Barang',
};

const ItemCategoryPage = () => {
  return <ComponentItemCategory />;
};

export default ItemCategoryPage;
