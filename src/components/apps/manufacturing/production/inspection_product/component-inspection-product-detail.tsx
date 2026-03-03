'use client';

import { useGetInspectionProductByFilter } from '@/hooks/manufacturing/inspection_product/useGetInspectionProductByFilter';
import { useGetProductionOrderByPkid } from '@/hooks/manufacturing/production_order/useGetProductionOrderByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import InspectionProductDetailComponent from './_components/detail-page';

interface ITransferMaterialDetail {
  pkid: number;
}

const ComponentInspectionProductDetail = ({
  pkid,
}: ITransferMaterialDetail) => {
  const {
    data: inspectionProductDetail,
    isLoading,
    refetch,
  } = useGetInspectionProductByFilter('production_order_pkid', pkid);
  const { data: productionOrderDetail, isLoading: isLoadingProductionOrder } =
    useGetProductionOrderByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading || isLoadingProductionOrder ? (
          <LoadingDetailPage />
        ) : (
          <InspectionProductDetailComponent
            data={inspectionProductDetail}
            refetch={refetch}
            data_production_order={productionOrderDetail}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentInspectionProductDetail;
