import { Metadata } from 'next';
import React from 'react';

import ComponentsAssetDepreciation from '@/components/apps/asset/asset_depreciation/component-asset-depreciation';

export const metadata: Metadata = {
  title: 'Asset Depreciation',
};

const AssetDepreciationPage = () => {
  return <ComponentsAssetDepreciation />;
};

export default AssetDepreciationPage;
