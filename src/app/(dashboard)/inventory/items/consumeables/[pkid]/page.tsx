import { Metadata } from 'next';
import React from 'react';

import ComponentConsumeablesDetail from '@/components/apps/inventory/items/consumeables/component-consumeables-detail';

export const metadata: Metadata = {
  title: 'Consumebles Detail',
};
const ConsumeablesDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentConsumeablesDetail pkid={params.pkid} />;
};

export default ConsumeablesDetailPage;
