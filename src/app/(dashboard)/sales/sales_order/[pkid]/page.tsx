import { Metadata } from 'next';
import React from 'react';

import ComponentSalesOrderDetail from '@/components/apps/sales/sales_order/component-sales-order-detail';

export const metadata: Metadata = {
  title: 'Sales Order Detail',
};
const SalesOrderDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentSalesOrderDetail pkid={params.pkid} />;
};

export default SalesOrderDetailPage;
