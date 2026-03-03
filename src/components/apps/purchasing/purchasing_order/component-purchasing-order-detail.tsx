'use client';

import { useGetPurchaseOrderByPkid } from '@/hooks/purchasing/purchase_order/useGetPurchaseOrderByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import PurchaseOrderDetailComponent from './_components/detail-page';

interface IPurchaseOrderDetail {
  pkid: number;
}
const ComponentOrderRequestDetail = ({ pkid }: IPurchaseOrderDetail) => {
  const { data: purchaseOrderDetail, isLoading } =
    useGetPurchaseOrderByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <PurchaseOrderDetailComponent data={purchaseOrderDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentOrderRequestDetail;
