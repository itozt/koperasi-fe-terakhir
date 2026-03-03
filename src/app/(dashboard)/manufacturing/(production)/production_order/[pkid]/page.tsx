import { Metadata } from 'next';
import React from 'react';

import ComponentProductionOrderDetail from '@/components/apps/manufacturing/production/production_order/component-production-order-detail';

export const metadata: Metadata = {
  title: 'Production Order Detail',
};

const ProductionOrderDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentProductionOrderDetail pkid={params.pkid} />;
};

export default ProductionOrderDetailPage;
