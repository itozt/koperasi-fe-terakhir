'use client';

import { useGetCustomerByPkid } from '@/hooks/sales/customer/useGetCustomerByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import CustomerDetailComponent from './_components/detail-page';

interface ICustomerDetail {
  pkid: number;
}
const ComponentCustomerDetail = ({ pkid }: ICustomerDetail) => {
  const { data: customerDetail, isLoading } = useGetCustomerByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <CustomerDetailComponent data={customerDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentCustomerDetail;
