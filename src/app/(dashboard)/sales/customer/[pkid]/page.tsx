import { Metadata } from 'next';
import React from 'react';

import ComponentCustomerDetail from '@/components/apps/sales/sales_customer/component-customer-detail';

export const metadata: Metadata = {
  title: 'Customer',
};
const CustomerDetailPage = async (props: {
  params: Promise<{ pkid: string }>;
}) => {
  const params = await props.params;
  return <ComponentCustomerDetail pkid={Number(params.pkid)} />;
};

export default CustomerDetailPage;
