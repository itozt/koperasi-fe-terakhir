'use client';

import { useGetAssetByPkid } from '@/hooks/fixed_asset/asset_registration/useGetAssetByPkid';

import AssetDetailComponent from '@/components/apps/asset/asset_registration/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IAssetDetail {
  pkid: number;
}
const ComponentAssetRegistrationDetail = ({ pkid }: IAssetDetail) => {
  const { data: assetDetail, isLoading } = useGetAssetByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <AssetDetailComponent data={assetDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentAssetRegistrationDetail;
