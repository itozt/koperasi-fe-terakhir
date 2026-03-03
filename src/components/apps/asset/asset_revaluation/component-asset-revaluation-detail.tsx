'use client';

import { useGetAssetRevaluationByPkid } from '@/hooks/fixed_asset/asset_revaluation/useGetAssetRevaluationByPkid';

import AssetRevaluationDetailComponent from '@/components/apps/asset/asset_revaluation/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IAssetRevaluationDetail {
  pkid: number;
}
const ComponentAssetRevaluationDetail = ({ pkid }: IAssetRevaluationDetail) => {
  const { data: assetRevaluationDetail, isLoading } =
    useGetAssetRevaluationByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <AssetRevaluationDetailComponent data={assetRevaluationDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentAssetRevaluationDetail;
