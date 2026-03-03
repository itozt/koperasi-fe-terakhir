'use client';

import { useGetSalesOrderByPkid } from '@/hooks/sales/sales_order/useGetSalesOrderByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import SalesOrderDetailComponent from './_components/detail-page';

interface IPurchaseRequestDetail {
  pkid: number;
}
const ComponentSalesOrderDetail = ({ pkid }: IPurchaseRequestDetail) => {
  const { data: salesOrderDetail, isLoading } = useGetSalesOrderByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading || !salesOrderDetail ? (
          <LoadingDetailPage />
        ) : (
          <SalesOrderDetailComponent data={salesOrderDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentSalesOrderDetail;
