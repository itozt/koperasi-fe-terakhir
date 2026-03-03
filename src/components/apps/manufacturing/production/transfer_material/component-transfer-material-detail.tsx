'use client';

import { useGetProductionRequestByPkid } from '@/hooks/manufacturing/production_request/useGetProductionRequestByPkid';
import { useGetTransferMaterialByFilter } from '@/hooks/manufacturing/transfer_material/useGetTransferMaterialByFilter';

import TransferMaterialDetailComponent from '@/components/apps/manufacturing/production/transfer_material/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITransferMaterialDetail {
  pkid: number;
}

const ComponentTransferMaterialDetail = ({ pkid }: ITransferMaterialDetail) => {
  const {
    data: transferMaterialDetail,
    isLoading,
    refetch,
  } = useGetTransferMaterialByFilter('production_request_pkid', pkid);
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
          <TransferMaterialDetailComponent
            data={transferMaterialDetail}
            refetch={refetch}
            data_production_request={productionRequestDetail}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentTransferMaterialDetail;
