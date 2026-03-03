import { Metadata } from 'next';
import React from 'react';

import ComponentUnitDetail from '@/components/apps/inventory/master_data/unit/component-unit-detail';

export const metadata: Metadata = {
  title: 'Unit Detail',
};
const UnitDetailPage = async (props: { params: Promise<{ pkid: number }> }) => {
  const params = await props.params;
  return <ComponentUnitDetail pkid={params.pkid} />;
};

export default UnitDetailPage;
