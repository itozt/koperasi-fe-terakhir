'use client';

import { useGetAssetCategoryByPkid } from '@/hooks/fixed_asset/asset_category/useGetAssetCategoryByPkid';

import AssetCategoryDetailComponent from '@/components/apps/asset/asset_category/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IAssetCategoryDetail {
  pkid: number;
}
const ComponentAssetCategoryDetail = ({ pkid }: IAssetCategoryDetail) => {
  const { data: assetCategoryDetail, isLoading } =
    useGetAssetCategoryByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <AssetCategoryDetailComponent data={assetCategoryDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentAssetCategoryDetail;
