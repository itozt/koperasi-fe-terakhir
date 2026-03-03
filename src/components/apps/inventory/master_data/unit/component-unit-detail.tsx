'use client';

import { useGetUnitByPkid } from '@/hooks/inventory/master_data/unit/useGetUnitByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import UnitDetailComponent from './_components/detail-page';

interface IPurchaseRequestDetail {
  pkid: number;
}
const ComponentUnitDetail = ({ pkid }: IPurchaseRequestDetail) => {
  const { data: unitDetail, isLoading } = useGetUnitByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <UnitDetailComponent data={unitDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentUnitDetail;
