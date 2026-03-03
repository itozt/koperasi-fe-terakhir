'use client';

import { useGetProductionOrderByPkid } from '@/hooks/manufacturing/production_order/useGetProductionOrderByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import ProductionOrderDetailComponent from './_components/detail-page';

interface IRoutingDetail {
  pkid: number;
}

const ComponentProductionOrderDetail = ({ pkid }: IRoutingDetail) => {
  const { data: productionOrderDetail, isLoading } =
    useGetProductionOrderByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <ProductionOrderDetailComponent data={productionOrderDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentProductionOrderDetail;
