import { Metadata } from 'next';
import React from 'react';

import ComponentMerchandiseDetail from '@/components/apps/inventory/items/merchandise/component-merchandise-detail';

export const metadata: Metadata = {
  title: 'Merchandise Detail',
};
const MerchandiseDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentMerchandiseDetail pkid={params.pkid} />;
};

export default MerchandiseDetailPage;
