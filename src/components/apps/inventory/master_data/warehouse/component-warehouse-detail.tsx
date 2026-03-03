'use client';

import { useGetWarehouseByPkid } from '@/hooks/inventory/master_data/warehouse/useGetWarehouseByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import WarehouseDetailComponent from './_components/detail-page';

interface IPurchaseRequestDetail {
  pkid: number;
}
const WarehouseUnitDetail = ({ pkid }: IPurchaseRequestDetail) => {
  const { data: unitDetail, isLoading } = useGetWarehouseByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <WarehouseDetailComponent data={unitDetail} />
        )}
      </div>
    </div>
  );
};

export default WarehouseUnitDetail;
