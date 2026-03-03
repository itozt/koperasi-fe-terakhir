import { Metadata } from 'next';
import React from 'react';

import ComponentAssetRevaluationDetail from '@/components/apps/asset/asset_revaluation/component-asset-revaluation-detail';

export const metadata: Metadata = {
  title: 'Asset Revaluation',
};
const AssetRevaluationDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentAssetRevaluationDetail pkid={params.pkid} />;
};

export default AssetRevaluationDetailPage;
