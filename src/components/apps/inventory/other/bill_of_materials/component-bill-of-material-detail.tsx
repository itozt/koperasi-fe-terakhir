'use client';

import { useGetBillOfMaterialByPkid } from '@/hooks/inventory/bill_of_material/useGetBillOfMaterialByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import BillOfMaterialDetailComponent from './_components/detail-page';

interface IInventoryReceiveDetail {
  pkid: number;
}
const BillOfMaterialDetail = ({ pkid }: IInventoryReceiveDetail) => {
  const { data: billOfMaterialDetail, isLoading } =
    useGetBillOfMaterialByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <BillOfMaterialDetailComponent data={billOfMaterialDetail} />
        )}
      </div>
    </div>
  );
};

export default BillOfMaterialDetail;
