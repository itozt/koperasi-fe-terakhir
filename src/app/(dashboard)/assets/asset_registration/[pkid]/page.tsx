import { Metadata } from 'next';

import ComponentAssetRegistrationDetail from '@/components/apps/asset/asset_registration/component-asset-registration-detail';

export const metadata: Metadata = {
  title: 'Asset Additional',
};
const AssetRegistrationDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentAssetRegistrationDetail pkid={params.pkid} />;
};

export default AssetRegistrationDetailPage;
