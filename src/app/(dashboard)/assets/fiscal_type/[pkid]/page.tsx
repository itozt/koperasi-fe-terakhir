import { Metadata } from 'next';
import React from 'react';

import ComponentFiscalTypeDetail from '@/components/apps/asset/fiscal_type/component-fiscal-type-detail';

export const metadata: Metadata = {
  title: 'Asset Disposal',
};
const AssetFiscalTypeDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentFiscalTypeDetail pkid={params.pkid} />;
};

export default AssetFiscalTypeDetailPage;
