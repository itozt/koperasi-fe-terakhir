'use client';

import { useGetAssetStockTakeByPkid } from '@/hooks/fixed_asset/asset_stock_take/useGetAssetStockTakeByPkid';

import AssetStockTakeDetailComponent from '@/components/apps/asset/asset_stock_take/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IAssetStockTakeDetail {
  pkid: number;
}
const ComponentAssetStockTakeDetail = ({ pkid }: IAssetStockTakeDetail) => {
  const { data: assetStockTakeDetail, isLoading } =
    useGetAssetStockTakeByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <AssetStockTakeDetailComponent data={assetStockTakeDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentAssetStockTakeDetail;
