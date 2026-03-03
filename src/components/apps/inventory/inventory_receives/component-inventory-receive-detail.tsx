'use client';

import { useGetInventoryReceiveByPkid } from '@/hooks/inventory/inventory_receive/useGetInventoryReceiveByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import InventoryReceiveDetailComponent from './_components/detail-page';

interface IInventoryReceiveDetail {
  pkid: number;
}
const ComponentInventoryReceiveDetail = ({ pkid }: IInventoryReceiveDetail) => {
  const { data: inventoryReceiveDetail, isLoading } =
    useGetInventoryReceiveByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <InventoryReceiveDetailComponent data={inventoryReceiveDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentInventoryReceiveDetail;
