'use client';

import { useGetAssetTransferByPkid } from '@/hooks/fixed_asset/asset_transfer/useGetAssetTransferByPkid';

import AssetTransferDetailComponent from '@/components/apps/asset/asset_transfer/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IAssetTransferDetail {
  pkid: number;
}
const ComponentAssetTransferDetail = ({ pkid }: IAssetTransferDetail) => {
  const { data: assetTransferDetail, isLoading } =
    useGetAssetTransferByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <AssetTransferDetailComponent data={assetTransferDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentAssetTransferDetail;
