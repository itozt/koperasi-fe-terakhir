'use client';

import { useGetPurchaseRequestByPkid } from '@/hooks/purchasing/purchase_request/useGetPurchaseRequestByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import PurchaseRequestDetailComponent from './_components/detail-page';

interface IPurchaseRequestDetail {
  pkid: number;
}
const ComponentPurchaseRequestDetail = ({ pkid }: IPurchaseRequestDetail) => {
  const { data: purchaseRequestDetail, isLoading } =
    useGetPurchaseRequestByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <PurchaseRequestDetailComponent data={purchaseRequestDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentPurchaseRequestDetail;
