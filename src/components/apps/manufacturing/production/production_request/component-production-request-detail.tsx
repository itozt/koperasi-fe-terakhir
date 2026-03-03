'use client';

import { useGetProductionRequestByPkid } from '@/hooks/manufacturing/production_request/useGetProductionRequestByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import ProductionRequestDetailComponent from './_components/detail-page';

interface IRoutingDetail {
  pkid: number;
}

const ComponentProductionRequestDetail = ({ pkid }: IRoutingDetail) => {
  const { data: productionRequestDetail, isLoading } =
    useGetProductionRequestByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <ProductionRequestDetailComponent data={productionRequestDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentProductionRequestDetail;
