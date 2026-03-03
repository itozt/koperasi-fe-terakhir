'use client';

import { useGetProductionOrderByPkid } from '@/hooks/manufacturing/production_order/useGetProductionOrderByPkid';
import { useGetReceiveProductByFilter } from '@/hooks/manufacturing/receive_product/useGetReceiveProductByFilter';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import ReceiveProductDetailComponent from './_components/detail-page';

interface ITransferMaterialDetail {
  pkid: number;
}

const ComponentReceiveProductDetail = ({ pkid }: ITransferMaterialDetail) => {
  const {
    data: InspectionProductDetail,
    isLoading,
    refetch,
  } = useGetReceiveProductByFilter('production_order_pkid', pkid);
  const { data: productionOrderDetail, isLoading: isLoadingProductionOrder } =
    useGetProductionOrderByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading || isLoadingProductionOrder ? (
          <LoadingDetailPage />
        ) : (
          <ReceiveProductDetailComponent
            data={InspectionProductDetail}
            refetch={refetch}
            data_production_order={productionOrderDetail}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentReceiveProductDetail;
