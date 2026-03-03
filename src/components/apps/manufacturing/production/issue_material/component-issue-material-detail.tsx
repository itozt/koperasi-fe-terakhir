'use client';

import { useGetIssueMaterialByFilter } from '@/hooks/manufacturing/issue_material/useGetIssueMaterialByFilter';
import { useGetProductionRequestByPkid } from '@/hooks/manufacturing/production_request/useGetProductionRequestByPkid';

import IssueMaterialDetailComponent from '@/components/apps/manufacturing/production/issue_material/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IIssueMaterialDetail {
  pkid: number;
}

const ComponentIssueMaterialDetail = ({ pkid }: IIssueMaterialDetail) => {
  const {
    data: issueMaterialDetail,
    isLoading,
    refetch,
  } = useGetIssueMaterialByFilter('production_request_pkid', pkid);
  const {
    data: productionRequestDetail,
    isLoading: isLoadingProductionRequest,
  } = useGetProductionRequestByPkid(pkid);
  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading || isLoadingProductionRequest ? (
          <LoadingDetailPage />
        ) : (
          <IssueMaterialDetailComponent
            data={issueMaterialDetail}
            data_production_request={productionRequestDetail}
            refetch={refetch}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentIssueMaterialDetail;
