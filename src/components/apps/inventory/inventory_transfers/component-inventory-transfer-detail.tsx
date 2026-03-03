'use client';

import { useGetInventoryTransferByPkid } from '@/hooks/inventory/inventory_transfer/useGetInventoryTransferByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import InventoryReceiveDetailComponent from './_components/detail-page';

interface IInventoryTransferDetail {
  pkid: number;
}
const ComponentInventoryTransferDetail = ({
  pkid,
}: IInventoryTransferDetail) => {
  const { data: inventoryTransferDetail, isLoading } =
    useGetInventoryTransferByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <InventoryReceiveDetailComponent data={inventoryTransferDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentInventoryTransferDetail;
