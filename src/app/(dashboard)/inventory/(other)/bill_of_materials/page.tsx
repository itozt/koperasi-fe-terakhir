import { Metadata } from 'next';
import React from 'react';

import ComponentsEndProductBillOfMaterial from '@/components/apps/inventory/other/bill_of_materials/component-end-product-in-bill-of-material';

export const metadata: Metadata = {
  title: 'Bill Of Material',
};

const EndProductInBillOfMaterialPage = () => {
  return <ComponentsEndProductBillOfMaterial />;
};

export default EndProductInBillOfMaterialPage;
