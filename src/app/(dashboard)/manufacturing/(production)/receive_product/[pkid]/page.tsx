import { Metadata } from 'next';
import React from 'react';

import ComponentReceiveProductDetail from '@/components/apps/manufacturing/production/receive_product/component-receive-product-detail';

export const metadata: Metadata = {
  title: 'Receive Product Detail',
};

const ReceiveProductDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentReceiveProductDetail pkid={params.pkid} />;
};

export default ReceiveProductDetailPage;
