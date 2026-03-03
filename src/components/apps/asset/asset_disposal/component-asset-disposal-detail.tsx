'use client';

import { useGetAssetDisposalByPkid } from '@/hooks/fixed_asset/asset_disposal/useGetAssetDisposalByPkid';

import AssetDisposalDetailComponent from '@/components/apps/asset/asset_disposal/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IAssetDisposalDetail {
  pkid: number;
}
const ComponentAssetDisposalDetail = ({ pkid }: IAssetDisposalDetail) => {
  const { data: assetDisposalDetail, isLoading } =
    useGetAssetDisposalByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <AssetDisposalDetailComponent data={assetDisposalDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentAssetDisposalDetail;
