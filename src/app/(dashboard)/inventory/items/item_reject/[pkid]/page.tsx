import { Metadata } from 'next';
import React from 'react';

import ComponentEndProductDetail from '@/components/apps/inventory/items/end_product/component-end-product-detail';

export const metadata: Metadata = {
  title: 'Item Reject Detail',
};
const ItemRejectDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentEndProductDetail pkid={params.pkid} />;
};

export default ItemRejectDetailPage;
