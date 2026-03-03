import { Metadata } from 'next';
import React from 'react';

import ComponentAssetTransferDetail from '@/components/apps/asset/asset_transfer/component-asset-transfer-detail';

export const metadata: Metadata = {
  title: 'Asset Transfer',
};
const AssetTransferDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentAssetTransferDetail pkid={params.pkid} />;
};

export default AssetTransferDetailPage;
