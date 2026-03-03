import { Metadata } from 'next';
import React from 'react';

import ComponentAssetStockTakeDetail from '@/components/apps/asset/asset_stock_take/component-stock-take-detail';

export const metadata: Metadata = {
  title: 'Asset Stock Take',
};
const AssetStockTakeDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentAssetStockTakeDetail pkid={params.pkid} />;
};

export default AssetStockTakeDetailPage;
