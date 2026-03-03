import { Metadata } from 'next';
import React from 'react';

import ComponentPurchaseRequestDetail from '@/components/apps/purchasing/purchasing_request/component-purchasing-request-detail';

export const metadata: Metadata = {
  title: 'Purchase Request Detail',
};
const PurchaseRequestDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentPurchaseRequestDetail pkid={params.pkid} />;
};

export default PurchaseRequestDetailPage;
