'use client';

import { useGetSupplierByPkid } from '@/hooks/purchasing/supplier/useGetSupplierByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import SupplierDetailComponent from './_components/detail-page';

interface IPurchaseRequestDetail {
  pkid: number;
}
const ComponentSupplierDetail = ({ pkid }: IPurchaseRequestDetail) => {
  const { data: supplierDetail, isLoading } = useGetSupplierByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <SupplierDetailComponent data={supplierDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentSupplierDetail;
