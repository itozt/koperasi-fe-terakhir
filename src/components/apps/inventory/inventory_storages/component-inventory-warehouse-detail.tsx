'use client';

import { useGetInventoryWarehouseByPkid } from '@/hooks/inventory/inventory_warehouse/useGetInventoryWarehouseByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import InventoryWarehouseDetailComponent from './_components/detail-page';

interface IInventoryWarehouseDetail {
  pkid: number;
}
const ComponentInventoryWarehouseDetail = ({
  pkid,
}: IInventoryWarehouseDetail) => {
  const { data: inventoryWarehouseDetail, isLoading } =
    useGetInventoryWarehouseByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <InventoryWarehouseDetailComponent data={inventoryWarehouseDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentInventoryWarehouseDetail;
