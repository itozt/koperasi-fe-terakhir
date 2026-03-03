import { Metadata } from 'next';
import React from 'react';

import ComponentOrderRequestDetail from '@/components/apps/purchasing/purchasing_order/component-purchasing-order-detail';

export const metadata: Metadata = {
  title: 'Purchase Order Detail',
};
const PurchaseOrderDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentOrderRequestDetail pkid={params.pkid} />;
};

export default PurchaseOrderDetailPage;
