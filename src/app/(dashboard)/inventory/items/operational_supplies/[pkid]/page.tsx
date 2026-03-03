import { Metadata } from 'next';
import React from 'react';

import ComponentOperationalSuppliesDetail from '@/components/apps/inventory/items/operational_supplies/component-operational-supplies-detail';

export const metadata: Metadata = {
  title: 'End Product Detail',
};
const OperationalSuppliesDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentOperationalSuppliesDetail pkid={params.pkid} />;
};

export default OperationalSuppliesDetailPage;
